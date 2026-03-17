const express = require('express')
const router = express.Router()
const { Reply } = require('../models/models')
const { auth, requireMod } = require('../middleware/auth')

// POST /api/replies/:id/vote
router.post('/:id/vote', auth, async (req, res) => {
  try {
    const reply = await Reply.findById(req.params.id)
    if (!reply) return res.status(404).json({ message: 'Reply not found' })

    const alreadyVoted = reply.voters?.includes(req.user._id.toString())
    if (alreadyVoted) {
      reply.voters = reply.voters.filter(v => v.toString() !== req.user._id.toString())
      reply.upvotes = Math.max(0, reply.upvotes - 1)
    } else {
      reply.voters = reply.voters || []
      reply.voters.push(req.user._id)
      reply.upvotes++
    }
    await reply.save()
    res.json({ upvotes: reply.upvotes })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// PATCH /api/replies/:id/best-answer
router.patch('/:id/best-answer', auth, async (req, res) => {
  try {
    const reply = await Reply.findById(req.params.id).populate('thread')
    if (!reply) return res.status(404).json({ message: 'Reply not found' })

    const Thread = require('../models/Thread')
    const thread = await Thread.findById(reply.thread)
    if (thread.author.toString() !== req.user._id.toString() && !['moderator','admin'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Not authorized' })
    }

    // Unmark previous best answer
    await Reply.updateMany({ thread: reply.thread }, { isBestAnswer: false })
    reply.isBestAnswer = true
    await reply.save()

    await Thread.findByIdAndUpdate(reply.thread, { isSolved: true })
    res.json(reply)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// DELETE /api/replies/:id
router.delete('/:id', auth, async (req, res) => {
  try {
    const reply = await Reply.findById(req.params.id)
    if (!reply) return res.status(404).json({ message: 'Reply not found' })
    if (reply.author.toString() !== req.user._id.toString() && !['moderator','admin'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Not authorized' })
    }
    reply.isDeleted = true
    await reply.save()
    res.json({ message: 'Reply deleted' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

module.exports = router
