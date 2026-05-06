const Event = require('../models/Event');

const getEvents = async (req, res) => {
  try {
    const { type, department } = req.query;
    const query = { isActive: true };
    if (type) query.eventType = type;
    if (department) query.department = department;
    const events = await Event.find(query)
      .sort({ eventDate: 1 })
      .lean();
    res.json({ success: true, data: events });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).lean();
    if (!event) return res.status(404).json({ success: false, message: 'Event not found.' });
    res.json({ success: true, data: event });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getEvents, getEventById };
