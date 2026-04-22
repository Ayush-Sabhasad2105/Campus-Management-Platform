const express = require('express');
const router = express.Router();
const { addorganizer, getallusers, deleteorganizer, toggleDisableOrganizer,  getPasswordResets, processPasswordReset } = require('../controllers/admincontroller');
const { protect, authorize } = require('../middleware/authmiddleware');

router.post('/add-organizer', protect, authorize('admin'), addorganizer);
router.get('/users', protect, authorize('admin'), getallusers);
router.delete('/user/:id', protect, authorize('admin'), deleteorganizer);
router.put('/user/:id/toggle-disable', protect, authorize('admin'), toggleDisableOrganizer);
router.get('/password-resets', protect, authorize('admin'), getPasswordResets);
router.put('/password-resets/:id', protect, authorize('admin'), processPasswordReset);

module.exports = router;