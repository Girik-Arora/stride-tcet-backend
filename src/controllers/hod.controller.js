const Application = require('../models/Application');
const Ledger = require('../models/Ledger');
const Profile = require('../models/Profile');
const Event = require('../models/Event');

// GET /api/hod/queue
const getHodQueue = async (req, res) => {
  try {
    const hod = req.user;
    const students = await Profile.find({ department: hod.department, role: 'student' }).select('_id');
    const studentIds = students.map((s) => s._id);
    const queue = await Application.find({
      studentId: { $in: studentIds },
      status: 'cp_approved',
    })
      .populate('studentId', 'name email rollNumber year department club')
      .populate('cpId', 'name club')
      .sort({ cpActionAt: -1 })
      .lean();
    res.json({ success: true, data: queue });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/hod/stats
const getHodStats = async (req, res) => {
  try {
    const hod = req.user;
    const students = await Profile.find({ department: hod.department, role: 'student' }).select('_id totalHours totalPoints');
    const studentIds = students.map((s) => s._id);
    const pendingHod = await Application.countDocuments({ studentId: { $in: studentIds }, status: 'cp_approved' });
    const credited = await Application.countDocuments({ studentId: { $in: studentIds }, status: 'credited' });
    const totalHoursAwarded = students.reduce((sum, s) => sum + (s.totalHours || 0), 0);
    res.json({
      success: true,
      data: {
        totalStudents: students.length,
        pendingHod,
        credited,
        totalHoursAwarded,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/hod/finalize/:id
const finalizeApplication = async (req, res) => {
  try {
    const { remark } = req.body;
    const app = await Application.findById(req.params.id);
    if (!app) return res.status(404).json({ success: false, message: 'Application not found.' });
    if (app.status !== 'cp_approved') {
      return res.status(400).json({ success: false, message: 'Application must be CP-approved first.' });
    }
    const hoursToCredit = app.hoursClaimed;
    const pointsToCredit = Math.floor(hoursToCredit / 4);

    app.status = 'credited';
    app.hodId = req.user._id;
    app.hodRemark = remark || 'Approved and credited by HoD';
    app.hodActionAt = new Date();
    app.pointsCredited = pointsToCredit;
    await app.save();

    // Create immutable ledger entry
    await Ledger.create({
      studentId: app.studentId,
      applicationId: app._id,
      eventName: app.eventName,
      eventDate: app.eventDate,
      hoursAwarded: hoursToCredit,
      pointsAwarded: pointsToCredit,
      approvedByHod: req.user._id,
    });

    // Update student totals
    await Profile.findByIdAndUpdate(app.studentId, {
      $inc: { totalHours: hoursToCredit, totalPoints: pointsToCredit },
    });

    res.json({ success: true, data: app, pointsCredited: pointsToCredit });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/hod/reject/:id
const hodRejectApplication = async (req, res) => {
  try {
    const { remark } = req.body;
    const app = await Application.findById(req.params.id);
    if (!app) return res.status(404).json({ success: false, message: 'Application not found.' });
    app.status = 'hod_rejected';
    app.hodId = req.user._id;
    app.hodRemark = remark || 'Rejected by HoD';
    app.hodActionAt = new Date();
    await app.save();
    res.json({ success: true, data: app });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/hod/students
const getAllStudents = async (req, res) => {
  try {
    const { search, year } = req.query;
    const query = { department: req.user.department, role: 'student' };
    if (search) query.name = { $regex: search, $options: 'i' };
    if (year) query.year = year;
    const students = await Profile.find(query)
      .select('-password')
      .sort({ totalPoints: -1 })
      .lean();
    res.json({ success: true, data: students });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/hod/students/:id
const getStudentDetail = async (req, res) => {
  try {
    const student = await Profile.findById(req.params.id).select('-password').lean();
    if (!student) return res.status(404).json({ success: false, message: 'Student not found.' });
    const applications = await Application.find({ studentId: student._id }).sort({ createdAt: -1 }).lean();
    const ledger = await Ledger.find({ studentId: student._id }).sort({ creditedAt: -1 }).lean();
    res.json({ success: true, data: { student, applications, ledger } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/hod/events
const createDeptEvent = async (req, res) => {
  try {
    const { title, description, eventDate, endDate, venue, hoursOffered, eventType, registrationLink } = req.body;
    if (!title || !eventDate || !hoursOffered) {
      return res.status(400).json({ success: false, message: 'Title, date, and hours required.' });
    }
    const event = await Event.create({
      title,
      description: description || '',
      organizer: req.user.name,
      department: req.user.department,
      eventType: eventType || 'department',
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

// GET /api/hod/events
const getDeptEvents = async (req, res) => {
  try {
    const events = await Event.find({ department: req.user.department, isActive: true })
      .sort({ eventDate: -1 })
      .lean();
    res.json({ success: true, data: events });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  getHodQueue,
  getHodStats,
  finalizeApplication,
  hodRejectApplication,
  getAllStudents,
  getStudentDetail,
  createDeptEvent,
  getDeptEvents,
};
