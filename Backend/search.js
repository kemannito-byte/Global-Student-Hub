const express = require('express')
const router = express.Router()
const Thread = require('../models/Thread')
const User = require('../models/User')
const { Community } = require('../models/models')
const { optionalAuth } = require('../middleware/auth')

// GET /api/search?q=...
router.get('/', optionalAuth, async (req, res) => {
  try {
    const { q, limit = 10 } = req.query
    if (!q || q.trim().length < 2) return res.status(400).json({ message: 'Query must be at least 2 characters' })

    const searchQuery = q.trim()
    const regex = new RegExp(searchQuery, 'i')

    const [threads, users, communities] = await Promise.all([
      Thread.find({
        isDeleted: false,
        $or: [{ title: regex }, { content: regex }, { tags: regex }]
      })
        .sort({ upvotes: -1, createdAt: -1 })
        .limit(Number(limit))
        .populate('author', 'username verificationLevel')
        .select('title content category upvotes replyCount createdAt tags isAnonymous author'),

      User.find({
        isActive: true,
        isBanned: false,
        $or: [{ username: regex }, { university: regex }, { fieldOfStudy: regex }, { country: regex }]
      })
        .limit(Number(limit))
        .select('username university fieldOfStudy country verificationLevel role'),

      Community.find({
        isActive: true,
        $or: [{ name: regex }, { country: regex }]
      })
        .limit(Number(limit))
        .select('name slug country flag memberCount threadCount')
    ])

    res.json({
      threads: threads.filter(t => !t.isAnonymous || !t.title.includes('[Anonymous]')),
      users,
      communities,
      query: searchQuery
    })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

module.exports = router
