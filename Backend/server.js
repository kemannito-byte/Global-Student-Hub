require('dotenv').config()
const express = require('express')
const http = require('http')
const { Server } = require('socket.io')
const mongoose = require('mongoose')
const cors = require('cors')
const helmet = require('helmet')
const rateLimit = require('express-rate-limit')
const path = require('path')

const app = express()
const server = http.createServer(app)
const io = new Server(server, {
  cors: { origin: process.env.CLIENT_URL || 'http://localhost:5173', methods: ['GET', 'POST'] }
})

// Security middleware
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }))
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }))
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

// Rate limiting
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 200, message: { message: 'Too many requests, please try again later.' } })
app.use('/api/', limiter)

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20 })
app.use('/api/auth/login', authLimiter)
app.use('/api/auth/register', authLimiter)

// Static file serving
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

// Routes
app.use('/api/auth', require('./routes/auth'))
app.use('/api/threads', require('./routes/threads'))
app.use('/api/replies', require('./routes/replies'))
app.use('/api/tickets', require('./routes/tickets'))
app.use('/api/messages', require('./routes/messages'))
app.use('/api/communities', require('./routes/communities'))
app.use('/api/users', require('./routes/users'))
app.use('/api/search', require('./routes/search'))
app.use('/api/mod', require('./routes/mod'))

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok', timestamp: new Date() }))

// Socket.io for real-time features
const connectedUsers = new Map()

io.on('connection', (socket) => {
  socket.on('authenticate', (userId) => {
    if (userId) {
      connectedUsers.set(userId, socket.id)
      socket.userId = userId
      socket.join(`user:${userId}`)
    }
  })

  socket.on('join_ticket', (ticketId) => socket.join(`ticket:${ticketId}`))
  socket.on('leave_ticket', (ticketId) => socket.leave(`ticket:${ticketId}`))

  socket.on('typing', ({ roomId, username }) => {
    socket.to(roomId).emit('user_typing', { username })
  })

  socket.on('disconnect', () => {
    if (socket.userId) connectedUsers.delete(socket.userId)
  })
})

// Make io available to routes
app.set('io', io)
app.set('connectedUsers', connectedUsers)

// DB connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/globalstudent')
  .then(() => {
    console.log('✅ MongoDB connected')
    const PORT = process.env.PORT || 5000
    server.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`))
  })
  .catch(err => {
    console.error('❌ MongoDB connection error:', err.message)
    process.exit(1)
  })
