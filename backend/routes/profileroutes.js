const express = require('express');
const router = express.Router();
const { getProfile, updateProfile } = require('../controllers/profilecontroller');
const { protect } = require('../middleware/authmiddleware');

router.get('/', protect, getProfile);
router.put('/', protect, updateProfile);

module.exports = router;