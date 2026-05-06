const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const profileSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true, select: false },
    role: {
      type: String,
      enum: ['student', 'cp', 'hod'],
      default: 'student',
    },
    rollNumber: { type: String, trim: true, default: '' },
    department: { type: String, required: true },
    club: { type: String, default: '' },
    year: { type: String, enum: ['FE', 'SE', 'TE', 'BE'], default: 'FE' },
    // AICTE Tracking
    totalHours: { type: Number, default: 0 },
    totalPoints: { type: Number, default: 0 },
    // Avatar
    avatarUrl: { type: String, default: '' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

profileSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 12);
});

profileSchema.methods.correctPassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('Profile', profileSchema);
