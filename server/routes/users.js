const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { getMyProfile, getUserProfile } = require('../controllers/userController');

router.get('/me', auth, getMyProfile); // apna profile dekhne ke liye → /api/users/me
router.get('/:username', auth, getUserProfile); // kisi aur user ka profile dekhne ke liye → /api/users/:username (jaise /api/users/johndoe)

// Specific routes → hamesha upar
// Dynamic routes (/:username) → hamesha neeche

module.exports = router;