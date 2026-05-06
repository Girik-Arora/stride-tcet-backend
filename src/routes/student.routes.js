const express = require('express');
const router = express.Router();
const { protect, requireRole } = require('../middleware/auth.middleware');
const { upload } = require('../config/cloudinary');
const {
  getDashboard,
  getLedger,
  submitApplication,
  getMyApplications,
  getApplicationById,
} = require('../controllers/student.controller');

router.use(protect, requireRole('student'));

router.get('/dashboard', getDashboard);
router.get('/ledger', getLedger);
router.get('/applications', getMyApplications);
router.get('/applications/:id', getApplicationById);
router.post('/appeal', upload.single('proof'), submitApplication);

module.exports = router;
