const Application = require('../models/Application');
const Ledger = require('../models/Ledger');
const Profile = require('../models/Profile');

// GET /api/student/dashboard
const getDashboard = async (req, res) => {
  try {
    const student = req.user;
    const recentApps = await Application.find({ studentId: student._id })
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();
    const recentLedger = await Ledger.find({ studentId: student._id })
      .sort({ creditedAt: -1 })
      .limit(5)
      .lean();
    res.json({
      success: true,
      data: {
        totalHours: student.totalHours,
        totalPoints: student.totalPoints,
        recentApplications: recentApps,
        recentLedger,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/student/ledger
const getLedger = async (req, res) => {
  try {
    const entries = await Ledger.find({ studentId: req.user._id })
      .sort({ creditedAt: -1 })
      .lean();
    res.json({ success: true, data: entries });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/student/appeal
const submitApplication = async (req, res) => {
  try {
    const { eventName, eventDescription, eventDate, venue, hoursClaimed } = req.body;
    if (!eventName || !eventDate || !hoursClaimed) {
      return res.status(400).json({ success: false, message: 'Event name, date, and hours are required.' });
    }
    const appData = {
      studentId: req.user._id,
      eventName,
      eventDescription: eventDescription || '',
      eventDate: new Date(eventDate),
      venue: venue || '',
      hoursClaimed: Number(hoursClaimed),
    };
    if (req.file) {
      appData.proofUrl = req.file.path;
      appData.proofPublicId = req.file.filename;
    }
    const application = await Application.create(appData);
    res.status(201).json({ success: true, data: application });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/student/applications
const getMyApplications = async (req, res) => {
  try {
    const apps = await Application.find({ studentId: req.user._id })
      .sort({ createdAt: -1 })
      .lean();
    res.json({ success: true, data: apps });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/student/applications/:id
const getApplicationById = async (req, res) => {
  try {
    const app = await Application.findOne({
      _id: req.params.id,
      studentId: req.user._id,
    }).lean();
    if (!app) return res.status(404).json({ success: false, message: 'Application not found.' });
    res.json({ success: true, data: app });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getDashboard, getLedger, submitApplication, getMyApplications, getApplicationById };
