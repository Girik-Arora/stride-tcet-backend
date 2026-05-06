const express = require('express');
const router = express.Router();
const { protect, requireRole } = require('../middleware/auth.middleware');
const { upload } = require('../config/cloudinary');
const {
  getQueue,
  getCpStats,
  approveApplication,
  rejectApplication,
  getClubEvents,
  createClubEvent,
} = require('../controllers/cp.controller');

router.use(protect, requireRole('cp'));

router.get('/queue', getQueue);
router.get('/stats', getCpStats);
router.put('/approve/:id', approveApplication);
router.put('/reject/:id', rejectApplication);
router.get('/events', getClubEvents);
router.post('/events', upload.single('poster'), createClubEvent);

module.exports = router;
