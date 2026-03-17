const express = require('express')
const router = express.Router()
const User = require('../models/User')
const Thread = require('../models/Thread')
const { Reply } = require('../models/models')
const { auth, optionalAuth, requireMod, requireAdmin } = require('../middleware/auth')

// GET /api/users/:id
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password -emailVerifyToken -passwordResetToken -studentIdUrl')

    if (!user || !user.isActive) return res.status(404).json({ message: 'User not found' })

    // Don't expose email unless own profile or admin
    const obj = user.toObject()
    if (!req.user || (req.user._id.toString() !== req.params.id && req.user.role !== 'admin')) {
      delete obj.email
      delete obj.isBanned
      delete obj.verificationStatus
    }

    res.json(obj)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// GET /api/users/:id/threads
router.get('/:id/threads', async (req, res) => {
  try {
    const threads = await Thread.find({
      author: req.params.id,
      isDeleted: false,
      isAnonymous: false
    })
      .sort({ createdAt: -1 })
      .limit(20)
      .select('title category upvotes replyCount createdAt tags')

    res.json({ threads })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// GET /api/users/:id/replies
router.get('/:id/replies', async (req, res) => {
  try {
    const replies = await Reply.find({
      author: req.params.id,
      isDeleted: false,
      isAnonymous: false
    })
      .sort({ createdAt: -1 })
      .limit(20)
      .populate('thread', 'title')

    res.json({ replies })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// PATCH /api/users/:id/ban (admin only)
router.patch('/:id/ban', auth, requireAdmin, async (req, res) => {
  try {
    const { isBanned, banReason } = req.body
    const user = await User.findByIdAndUpdate(req.params.id,
      { isBanned, banReason: isBanned ? banReason : undefined },
      { new: true }
    ).select('-password')
    if (!user) return res.status(404).json({ message: 'User not found' })
    res.json({ message: `User ${isBanned ? 'banned' : 'unbanned'}`, user })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// PATCH /api/users/:id/role (admin only)
router.patch('/:id/role', auth, requireAdmin, async (req, res) => {
  try {
    const { role } = req.body
    const validRoles = ['user', 'moderator', 'professional', 'admin']
    if (!validRoles.includes(role)) return res.status(400).json({ message: 'Invalid role' })

    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true }).select('-password')
    if (!user) return res.status(404).json({ message: 'User not found' })
    res.json({ message: 'Role updated', user })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// PATCH /api/users/:id/verify (mod only)
router.patch('/:id/verify', auth, requireMod, async (req, res) => {
  try {
    const { approved } = req.body
    const updates = {
      verificationStatus: approved ? 'approved' : 'rejected',
      verificationLevel: approved ? 2 : 1
    }
    const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true }).select('-password')
    if (!user) return res.status(404).json({ message: 'User not found' })
    res.json({ message: `Verification ${approved ? 'approved' : 'rejected'}`, user })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

module.exports = router
