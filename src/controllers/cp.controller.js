const Application = require('../models/Application');
const Event = require('../models/Event');
const Profile = require('../models/Profile');

// GET /api/cp/queue
const getQueue = async (req, res) => {
  try {
    const cp = req.user;
    // CP sees applications from students in their department
    const students = await Profile.find({ department: cp.department, role: 'student' }).select('_id');
    const studentIds = students.map((s) => s._id);
    const queue = await Application.find({
      studentId: { $in: studentIds },
      status: 'submitted',
    })
      .populate('studentId', 'name email rollNumber year')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ success: true, data: queue });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/cp/stats
const getCpStats = async (req, res) => {
  try {
    const cp = req.user;
    const students = await Profile.find({ department: cp.department, role: 'student' }).select('_id');
    const studentIds = students.map((s) => s._id);
    const pending = await Application.countDocuments({ studentId: { $in: studentIds }, status: 'submitted' });
    const approved = await Application.countDocuments({ studentId: { $in: studentIds }, status: { $in: ['cp_approved', 'hod_approved', 'credited'] } });
    const rejected = await Application.countDocuments({ studentId: { $in: studentIds }, status: 'cp_rejected' });
    res.json({ success: true, data: { pending, approved, rejected, totalStudents: students.length } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/cp/approve/:id
const approveApplication = async (req, res) => {
  try {
    const { remark } = req.body;
    const app = await Application.findById(req.params.id);
    if (!app) return res.status(404).json({ success: false, message: 'Application not found.' });
    if (app.status !== 'submitted') {
      return res.status(400).json({ success: false, message: 'Application is not in submitted state.' });
    }
    app.status = 'cp_approved';
    app.cpId = req.user._id;
    app.cpRemark = remark || 'Approved by CP';
    app.cpActionAt = new Date();
    await app.save();
    res.json({ success: true, data: app });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/cp/reject/:id
const rejectApplication = async (req, res) => {
  try {
    const { remark } = req.body;
    const app = await Application.findById(req.params.id);
    if (!app) return res.status(404).json({ success: false, message: 'Application not found.' });
    app.status = 'cp_rejected';
    app.cpId = req.user._id;
    app.cpRemark = remark || 'Rejected by CP';
    app.cpActionAt = new Date();
    await app.save();
    res.json({ success: true, data: app });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/cp/events
const getClubEvents = async (req, res) => {
  try {
    const events = await Event.find({ club: req.user.club, isActive: true })
      .sort({ eventDate: -1 })
      .lean();
    res.json({ success: true, data: events });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/cp/events
const createClubEvent = async (req, res) => {
  try {
    const { title, description, eventDate, endDate, venue, hoursOffered, registrationLink } = req.body;
    if (!title || !eventDate || !hoursOffered) {
      return res.status(400).json({ success: false, message: 'Title, date, and hours are required.' });
    }
    const event = await Event.create({
      title,
      description: description || '',
      organizer: req.user.name,
      club: req.user.club,
      department: req.user.department,
      eventType: 'club',
      eventDate: new Date(eventDate),
      endDate: endDate ? new Date(endDate) : null,
      venue: venue || '',
      hoursOffered: Number(hoursOffered),
      pointsOffered: Math.floor(Number(hoursOffered) / 4),
      registrationLink: registrationLink || '',
      posterUrl: req.file ? req.file.path : '',
      createdBy: req.user._id,
    });
    res.status(201).json({ success: true, data: event });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getQueue, getCpStats, approveApplication, rejectApplication, getClubEvents, createClubEvent };
