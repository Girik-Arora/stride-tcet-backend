const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Profile',
      required: true,
    },
    // Optional: linked to an existing event in the system
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      default: null,
    },
    // Manual appeal fields (if no existing event)
    eventName: { type: String, required: true, trim: true },
    eventDescription: { type: String, default: '' },
    eventDate: { type: Date, required: true },
    venue: { type: String, default: '' },
    hoursClaimed: { type: Number, required: true, min: 1 },
    pointsClaimed: { type: Number, default: 0 },
    // Proof
    proofUrl: { type: String, default: '' },
    proofPublicId: { type: String, default: '' },
    // Workflow status
    status: {
      type: String,
      enum: [
        'submitted',
        'cp_approved',
        'cp_rejected',
        'hod_approved',
        'hod_rejected',
        'credited',
      ],
      default: 'submitted',
    },
    // CP Action
    cpId: { type: mongoose.Schema.Types.ObjectId, ref: 'Profile', default: null },
    cpRemark: { type: String, default: '' },
    cpActionAt: { type: Date, default: null },
    // HoD Action
    hodId: { type: mongoose.Schema.Types.ObjectId, ref: 'Profile', default: null },
    hodRemark: { type: String, default: '' },
    hodActionAt: { type: Date, default: null },
    // Final credited points
    pointsCredited: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Auto-calculate points before save
applicationSchema.pre('save', function (next) {
  this.pointsClaimed = Math.floor(this.hoursClaimed / 4);
  next();
});

module.exports = mongoose.model('Application', applicationSchema);
