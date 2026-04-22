const express = require('express');
const router = express.Router();
const { registeruser, loginuser, requestPasswordReset } = require('../controllers/authcontroller');

router.post('/register', registeruser);
router.post('/login', loginuser);
router.post('/request-reset', requestPasswordReset);

module.exports = router;