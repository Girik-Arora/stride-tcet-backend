const jwt = require('jsonwebtoken');
const Profile = require('../models/Profile');
const { DEPARTMENTS, CLUBS, YEAR_OPTIONS } = require('../utils/constants');

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '30d',
  });

// POST /api/auth/register
const register = async (req, res) => {
  try {
    const { name, email, password, department, club, year, rollNumber } = req.body;
    if (!name || !email || !password || !department) {
      return res.status(400).json({ success: false, message: 'Name, email, password, and department are required.' });
    }
    const existing = await Profile.findOne({ email });
    if (existing) {
      return res.status(409).json({ success: false, message: 'Email already registered.' });
    }
    const user = await Profile.create({
      name,
      email,
      password,
      department,
      club: club || '',
      year: year || 'FE',
      rollNumber: rollNumber || '',
      role: 'student',
    });
    const token = signToken(user._id);
    res.status(201).json({
      success: true,
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
        club: user.club,
        year: user.year,
        rollNumber: user.rollNumber,
        totalHours: user.totalHours,
        totalPoints: user.totalPoints,
      },
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/auth/login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password required.' });
    }
    const user = await Profile.findOne({ email }).select('+password');
    if (!user || !(await user.correctPassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }
    const token = signToken(user._id);
    res.json({
      success: true,
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
        club: user.club,
        year: user.year,
        rollNumber: user.rollNumber,
        totalHours: user.totalHours,
        totalPoints: user.totalPoints,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/auth/me
const getMe = async (req, res) => {
  res.json({ success: true, user: req.user });
};

// GET /api/auth/constants
const getConstants = (req, res) => {
  res.json({ success: true, data: { DEPARTMENTS, CLUBS, YEAR_OPTIONS } });
};

module.exports = { register, login, getMe, getConstants };
