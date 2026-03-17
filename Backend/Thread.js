const mongoose = require('mongoose')

const threadSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, minlength: 10, maxlength: 200 },
  content: { type: String, required: true, minlength: 20 },
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  category: { type: String, required: true, enum: ['Academic Support','Career Advice','Mental Wellness','Technical Issues','Visa & Immigration','Campus Life','Study Tips','Scholarships','General'] },
  tags: [{ type: String, maxlength: 30 }],
  community: { type: mongoose.Schema.Types.ObjectId, ref: 'Community' },
  isAnonymous: { type: Boolean, default: false },
  isPinned: { type: Boolean, default: false },
  isLocked: { type: Boolean, default: false },
  isSolved: { type: Boolean, default: false },
  isDeleted: { type: Boolean, default: false },
  upvotes: { type: Number, default: 0 },
  downvotes: { type: Number, default: 0 },
  voters: [{ user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, vote: Number }],
  replyCount: { type: Number, default: 0 },
  views: { type: Number, default: 0 },
  lastReplyAt: { type: Date },
  hotScore: { type: Number, default: 0 },
}, { timestamps: true })

threadSchema.index({ category: 1, createdAt: -1 })
threadSchema.index({ community: 1, createdAt: -1 })
threadSchema.index({ hotScore: -1 })
threadSchema.index({ title: 'text', content: 'text', tags: 'text' })

module.exports = mongoose.model('Thread', threadSchema)
