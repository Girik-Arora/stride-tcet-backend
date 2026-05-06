const express = require('express');
const router = express.Router();
const { protect, requireRole } = require('../middleware/auth.middleware');
const { upload } = require('../config/cloudinary');
const {
  getHodQueue,
  getHodStats,
  finalizeApplication,
  hodRejectApplication,
  getAllStudents,
  getStudentDetail,
  createDeptEvent,
  getDeptEvents,
} = require('../controllers/hod.controller');

router.use(protect, requireRole('hod'));

router.get('/queue', getHodQueue);
router.get('/stats', getHodStats);
router.put('/finalize/:id', finalizeApplication);
router.put('/reject/:id', hodRejectApplication);
router.get('/students', getAllStudents);
router.get('/students/:id', getStudentDetail);
router.get('/events', getDeptEvents);
router.post('/events', upload.single('poster'), createDeptEvent);

module.exports = router;
