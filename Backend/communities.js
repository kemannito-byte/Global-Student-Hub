const express = require('express')
const router = express.Router()
const { Community } = require('../models/models')
const Thread = require('../models/Thread')
const { auth, optionalAuth, requireMod } = require('../middleware/auth')

// Seed default communities if none exist
const seedCommunities = async () => {
  const count = await Community.countDocuments()
  if (count > 0) return

  const defaults = [
    { name: 'MIT', slug: 'mit', flag: '🇺🇸', country: 'USA', memberCount: 3420, threadCount: 892 },
    { name: 'University of Oxford', slug: 'oxford', flag: '🇬🇧', country: 'UK', memberCount: 2870, threadCount: 654 },
    { name: 'University of Toronto', slug: 'toronto', flag: '🇨🇦', country: 'Canada', memberCount: 1940, threadCount: 432 },
    { name: 'NUS Singapore', slug: 'nus', flag: '🇸🇬', country: 'Singapore', memberCount: 1560, threadCount: 378 },
    { name: 'TU Munich', slug: 'tum', flag: '🇩🇪', country: 'Germany', memberCount: 1230, threadCount: 291 },
    { name: 'University of Melbourne', slug: 'melbourne', flag: '🇦🇺', country: 'Australia', memberCount: 1080, threadCount: 245 },
    { name: 'ETH Zürich', slug: 'eth', flag: '🇨🇭', country: 'Switzerland', memberCount: 980, threadCount: 213 },
    { name: 'IIT Delhi', slug: 'iit-delhi', flag: '🇮🇳', country: 'India', memberCount: 2100, threadCount: 567 },
    { name: 'Peking University', slug: 'pku', flag: '🇨🇳', country: 'China', memberCount: 1700, threadCount: 389 },
    { name: 'University of Cape Town', slug: 'uct', flag: '🇿🇦', country: 'South Africa', memberCount: 890, threadCount: 201 },
    { name: 'McGill University', slug: 'mcgill', flag: '🇨🇦', country: 'Canada', memberCount: 1350, threadCount: 312 },
    { name: 'Waseda University', slug: 'waseda', flag: '🇯🇵', country: 'Japan', memberCount: 760, threadCount: 178 },
  ]
  await Community.insertMany(defaults)
}

// GET /api/communities
router.get('/', optionalAuth, async (req, res) => {
  try {
    await seedCommunities()
    const { q, limit = 50, page = 1 } = req.query
    const query = { isActive: true }
    if (q) query.$text = { $search: q }

    const communities = await Community.find(query)
      .sort({ memberCount: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .select('-members')

    res.json({ communities, total: communities.length })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// GET /api/communities/:slug
router.get('/:slug', optionalAuth, async (req, res) => {
  try {
    await seedCommunities()
    const community = await Community.findOne({ slug: req.params.slug })
      .populate('moderators', 'username role verificationLevel')

    if (!community) return res.status(404).json({ message: 'Community not found' })

    const obj = community.toObject()
    if (req.user) {
      obj.isMember = community.members?.some(m => m.toString() === req.user._id.toString()) || false
    }

    // Get recent members sample
    const User = require('../models/User')
    obj.recentMembers = await User.find({ _id: { $in: community.members?.slice(-10) || [] } })
      .select('username verificationLevel fieldOfStudy')
      .limit(10)

    res.json(obj)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// GET /api/communities/:slug/threads
router.get('/:slug/threads', optionalAuth, async (req, res) => {
  try {
    const community = await Community.findOne({ slug: req.params.slug })
    if (!community) return res.status(404).json({ message: 'Community not found' })

    const threads = await Thread.find({ community: community._id, isDeleted: false })
      .sort({ createdAt: -1 })
      .limit(30)
      .populate('author', 'username verificationLevel role')

    res.json({ threads })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// POST /api/communities/:slug/join
router.post('/:slug/join', auth, async (req, res) => {
  try {
    const community = await Community.findOne({ slug: req.params.slug })
    if (!community) return res.status(404).json({ message: 'Community not found' })

    const isMember = community.members?.some(m => m.toString() === req.user._id.toString())

    if (isMember) {
      community.members = community.members.filter(m => m.toString() !== req.user._id.toString())
      community.memberCount = Math.max(0, (community.memberCount || 0) - 1)

      // Remove from user's communities
      req.user.communities = (req.user.communities || []).filter(c => c.toString() !== community._id.toString())
    } else {
      community.members = community.members || []
      community.members.push(req.user._id)
      community.memberCount = (community.memberCount || 0) + 1

      req.user.communities = req.user.communities || []
      req.user.communities.push(community._id)
    }

    await Promise.all([
      community.save(),
      req.user.save({ validateBeforeSave: false })
    ])

    res.json({ isMember: !isMember, memberCount: community.memberCount })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// POST /api/communities (create)
router.post('/', auth, requireMod, async (req, res) => {
  try {
    const { name, slug, description, country, flag, website } = req.body
    if (!name || !slug) return res.status(400).json({ message: 'Name and slug required' })

    const existing = await Community.findOne({ slug: slug.toLowerCase() })
    if (existing) return res.status(409).json({ message: 'Community slug already exists' })

    const community = await Community.create({
      name, slug: slug.toLowerCase(),
      description, country, flag, website,
      moderators: [req.user._id]
    })

    res.status(201).json(community)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

module.exports = router
