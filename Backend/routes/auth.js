const express = require('express')
const router = express.Router()
const jwt = require('jsonwebtoken')
const crypto = require('crypto')
const multer = require('multer')
const path = require('path')
const fs = require('fs')
const User = require('../models/User')
const { auth } = require('../middleware/auth')

// Setup multer for student ID uploads
const uploadDir = path.join(__dirname, '../uploads/student-ids')
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true })

const storage = multer.diskStorage({
  destination: uploadDir,
  filename: (req, file, cb) => cb(null, `${Date.now()}-${Math.random().toString(36).slice(2)}${path.extname(file.originalname)}`)
})
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 }, fileFilter: (req, file, cb) => {
  const allowed = /jpeg|jpg|png|pdf/
  const valid = allowed.test(file.mimetype) && allowed.test(path.extname(file.originalname).toLowerCase())
  cb(valid ? null : new Error('Invalid file type'), valid)
}})

const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET || 'fallback_secret', { expiresIn: process.env.JWT_EXPIRE || '7d' })

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { username, email, password, university, fieldOfStudy, country } = req.body
    if (!username || !email || !password) return res.status(400).json({ message: 'Username, email and password are required' })

    const exists = await User.findOne({ $or: [{ email: email.toLowerCase() }, { username }] })
    if (exists) {
      return res.status(409).json({ message: exists.email === email.toLowerCase() ? 'Email already registered' : 'Username already taken' })
    }

    const verifyToken = crypto.randomBytes(32).toString('hex')
    const user = await User.create({
      username, email, password,
      university, fieldOfStudy, country,
      emailVerifyToken: verifyToken,
      emailVerifyExpires: new Date(Date.now() + 24 * 60 * 60 * 1000),
      verificationLevel: 0
    })

    // Auto-verify .edu emails
    if (email.endsWith('.edu')) {
      user.verificationLevel = 1
      user.emailVerified = true
      await user.save({ validateBeforeSave: false })
    }

    const token = signToken(user._id)
    res.status(201).json({ token, user: user.toSafeObject() })
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: 'Username or email already exists' })
    res.status(500).json({ message: err.message })
  }
})

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body
    if (!email || !password) return res.status(400).json({ message: 'Email and password required' })

    const user = await User.findOne({ email: email.toLowerCase() })
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' })
    }
    if (user.isBanned) return res.status(403).json({ message: 'Account suspended. Contact support.' })

    const token = signToken(user._id)
    res.json({ token, user: user.toSafeObject() })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// GET /api/auth/me
router.get('/me', auth, (req, res) => {
  res.json(req.user.toSafeObject())
})

// PATCH /api/auth/me
router.patch('/me', auth, async (req, res) => {
  try {
    const allowed = ['username', 'bio', 'university', 'fieldOfStudy', 'country', 'expertise']
    const updates = {}
    allowed.forEach(f => { if (req.body[f] !== undefined) updates[f] = req.body[f] })

    if (updates.username && updates.username !== req.user.username) {
      const taken = await User.findOne({ username: updates.username })
      if (taken) return res.status(409).json({ message: 'Username already taken' })
    }

    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true }).select('-password')
    res.json(user.toSafeObject())
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// POST /api/auth/change-password
router.post('/change-password', auth, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body
    if (!currentPassword || !newPassword) return res.status(400).json({ message: 'All fields required' })
    if (newPassword.length < 8) return res.status(400).json({ message: 'Password must be at least 8 characters' })

    const user = await User.findById(req.user._id)
    if (!(await user.comparePassword(currentPassword))) return res.status(401).json({ message: 'Current password is incorrect' })

    user.password = newPassword
    await user.save()
    res.json({ message: 'Password changed successfully' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// POST /api/auth/verify-email
router.post('/verify-email', async (req, res) => {
  try {
    const { token } = req.body
    const user = await User.findOne({ emailVerifyToken: token, emailVerifyExpires: { $gt: new Date() } })
    if (!user) return res.status(400).json({ message: 'Invalid or expired token' })

    user.emailVerified = true
    user.verificationLevel = Math.max(user.verificationLevel, 1)
    user.emailVerifyToken = undefined
    user.emailVerifyExpires = undefined
    await user.save({ validateBeforeSave: false })
    res.json({ message: 'Email verified successfully' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// POST /api/auth/verify-student
router.post('/verify-student', auth, upload.single('studentId'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'Please upload your student ID' })

    await User.findByIdAndUpdate(req.user._id, {
      studentIdUrl: `/uploads/student-ids/${req.file.filename}`,
      studentIdSubmittedAt: new Date(),
      verificationStatus: 'pending'
    })
    res.json({ message: 'Student ID submitted for review' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

module.exports = router
