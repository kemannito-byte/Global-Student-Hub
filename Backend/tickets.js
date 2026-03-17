const express = require('express')
const router = express.Router()
const { Ticket, TicketMessage } = require('../models/models')
const { auth, requireMod } = require('../middleware/auth')

// GET /api/tickets
router.get('/', auth, async (req, res) => {
  try {
    const { status, category, page = 1, limit = 20 } = req.query
    const query = {}

    // Regular users see only their own tickets; mods see all
    if (!['moderator', 'admin', 'professional'].includes(req.user.role)) {
      query.author = req.user._id
    }
    if (status) query.status = status
    if (category) query.category = category

    const [tickets, total] = await Promise.all([
      Ticket.find(query)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(Number(limit))
        .populate('author', 'username verificationLevel')
        .populate('assignedTo', 'username role'),
      Ticket.countDocuments(query)
    ])

    res.json({ tickets, total })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// POST /api/tickets
router.post('/', auth, async (req, res) => {
  try {
    const { title, description, category, priority, isAnonymous } = req.body
    if (!title || !description || !category) return res.status(400).json({ message: 'Title, description and category required' })

    const ticket = await Ticket.create({
      title, description, category,
      priority: priority || 'medium',
      isAnonymous: isAnonymous || false,
      author: req.user._id,
      status: 'open'
    })

    await ticket.populate('author', 'username verificationLevel')

    // Notify mods via socket
    const io = req.app.get('io')
    if (io) io.to('moderators').emit('new_ticket', { ticketId: ticket._id, category, priority })

    res.status(201).json(ticket)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// GET /api/tickets/:id
router.get('/:id', auth, async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id)
      .populate('author', 'username verificationLevel university')
      .populate('assignedTo', 'username role')

    if (!ticket) return res.status(404).json({ message: 'Ticket not found' })

    // Users can only view their own tickets unless mod
    if (ticket.author._id.toString() !== req.user._id.toString() && !['moderator','admin','professional'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Access denied' })
    }

    res.json(ticket)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// GET /api/tickets/:id/messages
router.get('/:id/messages', auth, async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id)
    if (!ticket) return res.status(404).json({ message: 'Ticket not found' })

    if (ticket.author.toString() !== req.user._id.toString() && !['moderator','admin','professional'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Access denied' })
    }

    const messages = await TicketMessage.find({ ticket: req.params.id })
      .sort({ createdAt: 1 })
      .populate('sender', 'username role verificationLevel')

    res.json({ messages })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// POST /api/tickets/:id/messages
router.post('/:id/messages', auth, async (req, res) => {
  try {
    const { content } = req.body
    if (!content?.trim()) return res.status(400).json({ message: 'Message content required' })

    const ticket = await Ticket.findById(req.params.id)
    if (!ticket) return res.status(404).json({ message: 'Ticket not found' })
    if (ticket.status === 'closed') return res.status(400).json({ message: 'Ticket is closed' })

    if (ticket.author.toString() !== req.user._id.toString() && !['moderator','admin','professional'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Access denied' })
    }

    const message = await TicketMessage.create({
      ticket: req.params.id,
      sender: req.user._id,
      content
    })

    await message.populate('sender', 'username role verificationLevel')

    // Update ticket message count and status if helper replies
    const updates = { $inc: { messageCount: 1 } }
    if (['moderator','admin','professional'].includes(req.user.role) && ticket.status === 'open') {
      updates.status = 'in-progress'
      updates.assignedTo = req.user._id
    }
    await Ticket.findByIdAndUpdate(req.params.id, updates)

    // Real-time notification
    const io = req.app.get('io')
    if (io) {
      io.to(`ticket:${req.params.id}`).emit('ticket_message', message)
      // Notify the ticket author
      const recipientId = ['moderator','admin','professional'].includes(req.user.role)
        ? ticket.author.toString()
        : ticket.assignedTo?.toString()
      if (recipientId) io.to(`user:${recipientId}`).emit('notification', { type: 'ticket_reply', ticketId: req.params.id })
    }

    res.status(201).json(message)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// PATCH /api/tickets/:id/status
router.patch('/:id/status', auth, async (req, res) => {
  try {
    const { status } = req.body
    const validStatuses = ['open', 'in-progress', 'resolved', 'closed']
    if (!validStatuses.includes(status)) return res.status(400).json({ message: 'Invalid status' })

    const ticket = await Ticket.findById(req.params.id)
    if (!ticket) return res.status(404).json({ message: 'Ticket not found' })

    // Owner can close/reopen; mods can do anything
    const isOwner = ticket.author.toString() === req.user._id.toString()
    const isMod = ['moderator','admin','professional'].includes(req.user.role)
    if (!isOwner && !isMod) return res.status(403).json({ message: 'Not authorized' })

    const updates = { status }
    if (status === 'resolved') updates.resolvedAt = new Date()
    if (status === 'closed') updates.closedAt = new Date()

    await Ticket.findByIdAndUpdate(req.params.id, updates)
    res.json({ message: `Ticket marked as ${status}` })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// POST /api/tickets/:id/claim
router.post('/:id/claim', auth, requireMod, async (req, res) => {
  try {
    const ticket = await Ticket.findByIdAndUpdate(req.params.id,
      { assignedTo: req.user._id, status: 'in-progress' },
      { new: true }
    ).populate('assignedTo', 'username role')
    if (!ticket) return res.status(404).json({ message: 'Ticket not found' })
    res.json(ticket)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// POST /api/tickets/:id/rate
router.post('/:id/rate', auth, async (req, res) => {
  try {
    const { rating } = req.body
    if (!rating || rating < 1 || rating > 5) return res.status(400).json({ message: 'Rating must be 1-5' })

    const ticket = await Ticket.findById(req.params.id)
    if (!ticket) return res.status(404).json({ message: 'Ticket not found' })
    if (ticket.author.toString() !== req.user._id.toString()) return res.status(403).json({ message: 'Only ticket author can rate' })
    if (ticket.rated) return res.status(400).json({ message: 'Already rated' })

    ticket.rating = rating
    ticket.rated = true
    await ticket.save()
    res.json({ message: 'Rating submitted' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

module.exports = router
