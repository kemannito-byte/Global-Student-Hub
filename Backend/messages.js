const express = require('express')
const router = express.Router()
const { DirectMessage } = require('../models/models')
const { auth } = require('../middleware/auth')
const mongoose = require('mongoose')

// GET /api/messages/conversations
router.get('/conversations', auth, async (req, res) => {
  try {
    const userId = req.user._id

    // Aggregate conversations: find all unique conversation partners
    const convos = await DirectMessage.aggregate([
      {
        $match: {
          $or: [{ sender: new mongoose.Types.ObjectId(userId) }, { receiver: new mongoose.Types.ObjectId(userId) }]
        }
      },
      { $sort: { createdAt: -1 } },
      {
        $group: {
          _id: {
            $cond: [
              { $eq: ['$sender', new mongoose.Types.ObjectId(userId)] },
              '$receiver',
              '$sender'
            ]
          },
          lastMessage: { $first: '$$ROOT' },
          unreadCount: {
            $sum: {
              $cond: [
                { $and: [{ $eq: ['$receiver', new mongoose.Types.ObjectId(userId)] }, { $eq: ['$isRead', false] }] },
                1, 0
              ]
            }
          }
        }
      },
      { $sort: { 'lastMessage.createdAt': -1 } },
      { $limit: 50 }
    ])

    // Populate other user info
    const User = require('../models/User')
    const populated = await Promise.all(convos.map(async c => {
      const otherUser = await User.findById(c._id).select('username role verificationLevel lastSeen')
      return {
        _id: c._id,
        otherUser,
        lastMessage: c.lastMessage,
        unreadCount: c.unreadCount
      }
    }))

    res.json({ conversations: populated.filter(c => c.otherUser) })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// GET /api/messages/:userId
router.get('/:userId', auth, async (req, res) => {
  try {
    const { page = 1, limit = 50 } = req.query
    const messages = await DirectMessage.find({
      $or: [
        { sender: req.user._id, receiver: req.params.userId },
        { sender: req.params.userId, receiver: req.user._id }
      ]
    })
      .sort({ createdAt: 1 })
      .skip((page - 1) * limit)
      .limit(Number(limit))

    // Mark messages as read
    await DirectMessage.updateMany(
      { sender: req.params.userId, receiver: req.user._id, isRead: false },
      { isRead: true, readAt: new Date() }
    )

    res.json({ messages })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// POST /api/messages/:userId
router.post('/:userId', auth, async (req, res) => {
  try {
    const { content } = req.body
    if (!content?.trim()) return res.status(400).json({ message: 'Content required' })
    if (req.params.userId === req.user._id.toString()) return res.status(400).json({ message: 'Cannot message yourself' })

    const User = require('../models/User')
    const receiver = await User.findById(req.params.userId)
    if (!receiver) return res.status(404).json({ message: 'User not found' })

    const message = await DirectMessage.create({
      sender: req.user._id,
      receiver: req.params.userId,
      content
    })

    // Real-time notification
    const io = req.app.get('io')
    if (io) {
      io.to(`user:${req.params.userId}`).emit('direct_message', {
        message,
        sender: { _id: req.user._id, username: req.user.username }
      })
    }

    res.status(201).json(message)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

module.exports = router
