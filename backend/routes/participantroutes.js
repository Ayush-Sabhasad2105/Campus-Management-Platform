const express = require('express');
const router = express.Router();
const { getPublishedEvents, getEventDetails, registerForEvent, getMyRegistrations } = require('../controllers/participantcontroller');
const { getProfile, updateProfile, changePassword } = require('../controllers/participantcontroller');
const { getOrganizers, toggleFollow, getOrganizerDetails } = require('../controllers/participantcontroller');
const { protect, authorize } = require('../middleware/authmiddleware');
const { upload } = require('../middleware/uploadmiddleware');
const { buyMerchandise } = require('../controllers/participantcontroller');

router.post('/events/:id/register', protect, authorize('participant'), registerForEvent);
router.get('/events', getPublishedEvents);
router.get('/events/:id', protect, authorize('participant'), getEventDetails);
router.get('/dashboard', protect, authorize('participant'), getMyRegistrations);
router.get('/profile', protect, authorize('participant'), getProfile);
router.get('/clubs', protect, authorize('participant'), getOrganizers);
router.get('/clubs/:id', protect, authorize('participant'), getOrganizerDetails);
router.post('/clubs/:id/follow', protect, authorize('participant'), toggleFollow);
router.put('/profile', protect, authorize('participant'), updateProfile);
router.put('/profile/password', protect, authorize('participant'), changePassword);
router.post('/merchandise/:id/buy', protect, authorize('participant'), upload.single('paymentProof'), buyMerchandise);

module.exports = router;