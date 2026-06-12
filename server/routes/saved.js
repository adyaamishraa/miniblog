const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { savePost, unsavePost, getMySaved } = require('../controllers/savedController');

router.get('/my-saved', auth, getMySaved); // apne saved posts dekhne ke liye → /api/saved/my-saved
router.post('/:postId', auth, savePost); // kisi post ko save karne ke liye
router.delete('/:postId', auth, unsavePost); // kisi post ko unsave karne ke liye

module.exports = router;