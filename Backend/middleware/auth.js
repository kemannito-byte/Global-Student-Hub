const jwt = require('jsonwebtoken')
const User = require('../models/User')

const auth = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '')
    if (!token) return res.status(401).json({ message: 'Authentication required' })

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret')
    const user = await User.findById(decoded.id).select('-password -emailVerifyToken -passwordResetToken')

    if (!user) return res.status(401).json({ message: 'User not found' })
    if (user.isBanned) return res.status(403).json({ message: 'Account suspended' })

    user.lastSeen = new Date()
    await user.save({ validateBeforeSave: false })

    req.user = user
    next()
  } catch (err) {
    if (err.name === 'JsonWebTokenError') return res.status(401).json({ message: 'Invalid token' })
    if (err.name === 'TokenExpiredError') return res.status(401).json({ message: 'Token expired' })
    next(err)
  }
}

const optionalAuth = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '')
    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret')
      const user = await User.findById(decoded.id).select('-password')
      if (user && !user.isBanned) req.user = user
    }
    next()
  } catch {
    next()
  }
}

const requireRole = (...roles) => (req, res, next) => {
  if (!req.user) return res.status(401).json({ message: 'Authentication required' })
  if (!roles.includes(req.user.role)) return res.status(403).json({ message: 'Insufficient permissions' })
  next()
}

const requireMod = requireRole('moderator', 'admin', 'professional')
const requireAdmin = requireRole('admin')

module.exports = { auth, optionalAuth, requireRole, requireMod, requireAdmin }
