const express = require('express')
const router = express.Router()
const Thread = require('../models/Thread')
const { Reply } = require('../models/models')
const { auth, optionalAuth, requireMod } = require('../middleware/auth')

// GET /api/threads
router.get('/', optionalAuth, async (req, res) => {
  try {
    const { category, sort = 'hot', limit = 20, page = 1, tag, community, q } = req.query
    const query = { isDeleted: false }
    if (category) query.category = category
    if (tag) query.tags = tag
    if (community) query.community = community
    if (q) query.$text = { $search: q }

    const sortMap = { hot: { hotScore: -1, createdAt: -1 }, new: { createdAt: -1 }, top: { upvotes: -1 } }
    const sortBy = sortMap[sort] || sortMap.hot

    const [threads, total] = await Promise.all([
      Thread.find(query).sort(sortBy).skip((page - 1) * limit).limit(Number(limit))
        .populate('author', 'username verificationLevel role university'),
      Thread.countDocuments(query)
    ])

    res.json({ threads, total, page: Number(page) })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// POST /api/threads
router.post('/', auth, async (req, res) => {
  try {
    const { title, content, category, tags, isAnonymous, community } = req.body
    if (!title || !content || !category) return res.status(400).json({ message: 'Title, content and category required' })

    const thread = await Thread.create({
      title, content, category, tags: tags?.slice(0, 5) || [],
      isAnonymous: isAnonymous || false,
      community: community || undefined,
      author: req.user._id,
      hotScore: Date.now() / 1000
    })

    await thread.populate('author', 'username verificationLevel role')
    req.user.postCount = (req.user.postCount || 0) + 1
    await req.user.save({ validateBeforeSave: false })

    res.status(201).json(thread)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// GET /api/threads/:id
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const thread = await Thread.findById(req.params.id).populate('author', 'username verificationLevel role university bio')
    if (!thread || thread.isDeleted) return res.status(404).json({ message: 'Thread not found' })

    // Increment views (debounced in production)
    await Thread.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } })

    // Add user vote info
    const obj = thread.toObject()
    if (req.user) {
      const vote = thread.voters?.find(v => v.user?.toString() === req.user._id.toString())
      obj.userVote = vote?.vote || 0
    }
    obj.views = (thread.views || 0) + 1
    res.json(obj)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// POST /api/threads/:id/vote
router.post('/:id/vote', auth, async (req, res) => {
  try {
    const { type } = req.body
    const vote = Number(type)
    if (![1, -1].includes(vote)) return res.status(400).json({ message: 'Invalid vote type' })

    const thread = await Thread.findById(req.params.id)
    if (!thread) return res.status(404).json({ message: 'Thread not found' })

    const existingVote = thread.voters?.find(v => v.user?.toString() === req.user._id.toString())

    if (existingVote) {
      if (existingVote.vote === vote) {
        // Remove vote
        thread.voters = thread.voters.filter(v => v.user?.toString() !== req.user._id.toString())
        if (vote === 1) thread.upvotes = Math.max(0, thread.upvotes - 1)
        else thread.downvotes = Math.max(0, thread.downvotes - 1)
      } else {
        // Change vote
        existingVote.vote = vote
        if (vote === 1) { thread.upvotes++; thread.downvotes = Math.max(0, thread.downvotes - 1) }
        else { thread.downvotes++; thread.upvotes = Math.max(0, thread.upvotes - 1) }
      }
    } else {
      thread.voters = thread.voters || []
      thread.voters.push({ user: req.user._id, vote })
      if (vote === 1) thread.upvotes++
      else thread.downvotes++
    }

    // Recalculate hot score
    const ageHours = (Date.now() - thread.createdAt) / 3600000
    thread.hotScore = (thread.upvotes - thread.downvotes) / Math.pow(ageHours + 2, 1.5)

    await thread.save()
    res.json({ upvotes: thread.upvotes, downvotes: thread.downvotes })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// GET /api/threads/:id/replies
router.get('/:id/replies', async (req, res) => {
  try {
    const replies = await Reply.find({ thread: req.params.id, isDeleted: false })
      .sort({ isBestAnswer: -1, upvotes: -1, createdAt: 1 })
      .populate('author', 'username verificationLevel role university')
    res.json({ replies })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// POST /api/threads/:id/replies
router.post('/:id/replies', auth, async (req, res) => {
  try {
    const thread = await Thread.findById(req.params.id)
    if (!thread || thread.isDeleted) return res.status(404).json({ message: 'Thread not found' })
    if (thread.isLocked) return res.status(403).json({ message: 'Thread is locked' })

    const reply = await Reply.create({
      thread: req.params.id,
      author: req.user._id,
      content: req.body.content,
      isAnonymous: req.body.isAnonymous || false
    })

    await Promise.all([
      Thread.findByIdAndUpdate(req.params.id, { $inc: { replyCount: 1 }, lastReplyAt: new Date() }),
      reply.populate('author', 'username verificationLevel role university')
    ])

    req.user.replyCount = (req.user.replyCount || 0) + 1
    await req.user.save({ validateBeforeSave: false })

    res.status(201).json(reply)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// DELETE /api/threads/:id
router.delete('/:id', auth, async (req, res) => {
  try {
    const thread = await Thread.findById(req.params.id)
    if (!thread) return res.status(404).json({ message: 'Thread not found' })
    if (thread.author.toString() !== req.user._id.toString() && !['moderator','admin'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Not authorized' })
    }
    thread.isDeleted = true
    await thread.save()
    res.json({ message: 'Thread deleted' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// PATCH /api/threads/:id/pin (mod only)
router.patch('/:id/pin', auth, requireMod, async (req, res) => {
  try {
    const thread = await Thread.findByIdAndUpdate(req.params.id, { isPinned: req.body.isPinned }, { new: true })
    res.json(thread)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

module.exports = router
