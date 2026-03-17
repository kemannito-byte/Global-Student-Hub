const mongoose = require('mongoose')

// Reply model
const replySchema = new mongoose.Schema({
  thread: { type: mongoose.Schema.Types.ObjectId, ref: 'Thread', required: true },
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  content: { type: String, required: true, minlength: 1 },
  isAnonymous: { type: Boolean, default: false },
  upvotes: { type: Number, default: 0 },
  voters: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  isBestAnswer: { type: Boolean, default: false },
  isDeleted: { type: Boolean, default: false },
  parentReply: { type: mongoose.Schema.Types.ObjectId, ref: 'Reply' },
}, { timestamps: true })

replySchema.index({ thread: 1, createdAt: 1 })

const Reply = mongoose.model('Reply', replySchema)

// Ticket model
const ticketSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, minlength: 10, maxlength: 150 },
  description: { type: String, required: true, minlength: 30 },
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  category: { type: String, required: true, enum: ['Academic Support','Career Advice','Mental Wellness','Technical Issues','Visa & Immigration','Administrative'] },
  priority: { type: String, enum: ['low','medium','high','urgent'], default: 'medium' },
  status: { type: String, enum: ['open','in-progress','resolved','closed'], default: 'open' },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  isAnonymous: { type: Boolean, default: false },
  messageCount: { type: Number, default: 0 },
  rating: { type: Number, min: 1, max: 5 },
  rated: { type: Boolean, default: false },
  resolvedAt: Date,
  closedAt: Date,
}, { timestamps: true })

ticketSchema.index({ author: 1, createdAt: -1 })
ticketSchema.index({ status: 1, priority: -1 })
ticketSchema.index({ assignedTo: 1 })

const Ticket = mongoose.model('Ticket', ticketSchema)

// Ticket Message model
const ticketMessageSchema = new mongoose.Schema({
  ticket: { type: mongoose.Schema.Types.ObjectId, ref: 'Ticket', required: true },
  sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  content: { type: String, required: true },
  isSystemMessage: { type: Boolean, default: false },
}, { timestamps: true })

ticketMessageSchema.index({ ticket: 1, createdAt: 1 })

const TicketMessage = mongoose.model('TicketMessage', ticketMessageSchema)

// Direct Message model
const directMessageSchema = new mongoose.Schema({
  sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  receiver: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  content: { type: String, required: true },
  isRead: { type: Boolean, default: false },
  readAt: Date,
}, { timestamps: true })

directMessageSchema.index({ sender: 1, receiver: 1, createdAt: 1 })

const DirectMessage = mongoose.model('DirectMessage', directMessageSchema)

// Community model
const communitySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true, lowercase: true },
  description: String,
  country: String,
  flag: String,
  type: { type: String, default: 'University' },
  website: String,
  banner: String,
  logo: String,
  memberCount: { type: Number, default: 0 },
  threadCount: { type: Number, default: 0 },
  members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  moderators: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  isVerified: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  rules: [String],
  announcements: [{
    title: String, content: String,
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    createdAt: { type: Date, default: Date.now }
  }]
}, { timestamps: true })

communitySchema.index({ name: 'text', country: 'text' })
communitySchema.index({ memberCount: -1 })

const Community = mongoose.model('Community', communitySchema)

// Report model
const reportSchema = new mongoose.Schema({
  reporter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  targetType: { type: String, enum: ['thread', 'reply', 'user', 'message'], required: true },
  targetId: { type: mongoose.Schema.Types.ObjectId, required: true },
  reason: { type: String, required: true, enum: ['spam', 'harassment', 'inappropriate', 'misinformation', 'other'] },
  description: String,
  status: { type: String, enum: ['pending', 'reviewed', 'actioned', 'dismissed'], default: 'pending' },
  reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true })

const Report = mongoose.model('Report', reportSchema)

module.exports = { Reply, Ticket, TicketMessage, DirectMessage, Community, Report }
