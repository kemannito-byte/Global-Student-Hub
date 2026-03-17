const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true, trim: true, minlength: 3, maxlength: 30, match: /^[a-zA-Z0-9_]+$/ },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 8 },
  role: { type: String, enum: ['user', 'moderator', 'professional', 'admin'], default: 'user' },
  verificationLevel: { type: Number, default: 0 }, // 0=none, 1=email, 2=student
  verificationStatus: { type: String, enum: ['none', 'pending', 'approved', 'rejected'], default: 'none' },
  emailVerified: { type: Boolean, default: false },
  emailVerifyToken: String,
  emailVerifyExpires: Date,
  // Profile
  university: { type: String, trim: true },
  fieldOfStudy: String,
  country: String,
  bio: { type: String, maxlength: 300 },
  avatar: String,
  expertise: [String],
  // Student verification
  studentIdUrl: String,
  studentIdSubmittedAt: Date,
  // Stats
  postCount: { type: Number, default: 0 },
  replyCount: { type: Number, default: 0 },
  helpfulCount: { type: Number, default: 0 },
  // Communities
  communities: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Community' }],
  // Meta
  lastSeen: { type: Date, default: Date.now },
  isActive: { type: Boolean, default: true },
  isBanned: { type: Boolean, default: false },
  banReason: String,
  passwordResetToken: String,
  passwordResetExpires: Date,
}, { timestamps: true })

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next()
  this.password = await bcrypt.hash(this.password, 12)
  next()
})

userSchema.methods.comparePassword = function(candidate) {
  return bcrypt.compare(candidate, this.password)
}

userSchema.methods.toSafeObject = function() {
  const obj = this.toObject()
  delete obj.password
  delete obj.emailVerifyToken
  delete obj.passwordResetToken
  return obj
}

module.exports = mongoose.model('User', userSchema)
