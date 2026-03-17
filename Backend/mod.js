const express = require('express')
const router = express.Router()
const { Ticket, Report } = require('../models/models')
const Thread = require('../models/Thread')
const User = require('../models/User')
const { auth, requireMod, requireAdmin } = require('../middleware/auth')

// All mod routes require authentication + mod role
router.use(auth, requireMod)

// GET /api/mod/stats
router.get('/stats', async (req, res) => {
  try {
    const [openTickets, pendingVerification, totalUsers, resolvedToday] = await Promise.all([
      Ticket.countDocuments({ status: 'open' }),
      User.countDocuments({ verificationStatus: 'pending' }),
      User.countDocuments({ isActive: true }),
      Ticket.countDocuments({
        status: 'resolved',
        resolvedAt: { $gte: new Date(new Date().setHours(0,0,0,0)) }
      })
    ])

    res.json({ openTickets, pendingVerification, totalUsers, resolvedToday })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// GET /api/mod/tickets - Unassigned/open tickets for mods
router.get('/tickets', async (req, res) => {
  try {
    const { status = 'open', category, priority } = req.query
    const query = {}
    if (status) query.status = status
    if (category) query.category = category
    if (priority) query.priority = priority

    const tickets = await Ticket.find(query)
      .sort({ priority: -1, createdAt: 1 })
      .limit(50)
      .populate('author', 'username verificationLevel university')
      .populate('assignedTo', 'username')

    // Sort by priority severity
    const priorityOrder = { urgent: 4, high: 3, medium: 2, low: 1 }
    tickets.sort((a, b) => (priorityOrder[b.priority] || 0) - (priorityOrder[a.priority] || 0))

    res.json({ tickets })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// GET /api/mod/pending-verifications
router.get('/pending-verifications', async (req, res) => {
  try {
    const users = await User.find({ verificationStatus: 'pending' })
      .sort({ studentIdSubmittedAt: 1 })
      .select('username email university country studentIdUrl studentIdSubmittedAt')
    res.json({ users })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// GET /api/mod/reports
router.get('/reports', async (req, res) => {
  try {
    const reports = await Report.find({ status: 'pending' })
      .sort({ createdAt: -1 })
      .populate('reporter', 'username')
      .limit(50)
    res.json({ reports })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// POST /api/mod/reports/:id/action
router.post('/reports/:id/action', async (req, res) => {
  try {
    const { action } = req.body // 'actioned' | 'dismissed'
    const report = await Report.findByIdAndUpdate(req.params.id,
      { status: action, reviewedBy: req.user._id },
      { new: true }
    )
    if (!report) return res.status(404).json({ message: 'Report not found' })
    res.json(report)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// GET /api/mod/users - List all users (admin only)
router.get('/users', requireAdmin, async (req, res) => {
  try {
    const { page = 1, limit = 30, role, q } = req.query
    const query = {}
    if (role) query.role = role
    if (q) query.$or = [{ username: new RegExp(q, 'i') }, { email: new RegExp(q, 'i') }]

    const [users, total] = await Promise.all([
      User.find(query)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(Number(limit))
        .select('-password -emailVerifyToken -passwordResetToken'),
      User.countDocuments(query)
    ])

    res.json({ users, total })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// DELETE /api/mod/threads/:id (hard delete for mod)
router.delete('/threads/:id', async (req, res) => {
  try {
    await Thread.findByIdAndUpdate(req.params.id, { isDeleted: true })
    res.json({ message: 'Thread removed' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

module.exports = router
