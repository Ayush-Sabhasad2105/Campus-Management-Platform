const express = require('express');
const router = express.Router();
const { createEvent, getMyEvents, updateEvent, getEventById, getEventParticipants, checkInParticipant } = require('../controllers/eventcontroller');
const { protect, authorize } = require('../middleware/authmiddleware');
const { getMerchOrders, updateMerchOrderStatus } = require('../controllers/eventcontroller');

router.post('/create', protect, authorize('organizer'), createEvent);
router.post('/check-in', protect, authorize('organizer'), checkInParticipant);
router.get('/my-events', protect, authorize('organizer'), getMyEvents);
router.get('/:id', protect, authorize('organizer'), getEventById);
router.get('/:id/participants', protect, authorize('organizer'), getEventParticipants);
router.get('/:id/merch-orders', protect, authorize('organizer'), getMerchOrders);
router.put('/merch-orders/:regId', protect, authorize('organizer'), updateMerchOrderStatus);
router.put('/:id', protect, authorize('organizer'), updateEvent);

module.exports = router;