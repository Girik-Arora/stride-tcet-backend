const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    organizer: { type: String, required: true },
    club: { type: String, default: '' },
    department: { type: String, default: '' },
    eventType: {
      type: String,
      enum: ['club', 'university', 'external', 'department'],
      default: 'club',
    },
    eventDate: { type: Date, required: true },
    endDate: { type: Date },
    venue: { type: String, default: '' },
    hoursOffered: { type: Number, required: true, min: 1 },
    pointsOffered: {
      type: Number,
      default: function () {
        return Math.floor(this.hoursOffered / 4);
      },
    },
    registrationLink: { type: String, default: '' },
    posterUrl: { type: String, default: '' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Profile' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Event', eventSchema);
