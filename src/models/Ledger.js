const mongoose = require('mongoose');

const ledgerSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Profile',
      required: true,
    },
    applicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Application',
      required: true,
    },
    eventName: { type: String, required: true },
    eventDate: { type: Date },
    hoursAwarded: { type: Number, required: true },
    pointsAwarded: { type: Number, required: true },
    approvedByHod: { type: mongoose.Schema.Types.ObjectId, ref: 'Profile' },
    creditedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Ledger', ledgerSchema);
