const express = require('express');
const router = express.Router();
const { signUp, signIn } = require('../controllers/authController');

// Ces routes seront préfixées par /api/auth dans server.js
router.post('/signup', signUp);
router.post('/signin', signIn);

module.exports = router;