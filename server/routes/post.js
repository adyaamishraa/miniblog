const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const {
  createPost,
  getAllPublicPosts,
  getPostById,
  updatePost,
  deletePost,
  getMyPosts
} = require('../controllers/postController');

// Request aai → auth middleware → token valid? 
// → haan → getAllPublicPosts chalao 
// → nahi → 401 return karo 

router.get('/', auth, getAllPublicPosts);
router.get('/my-posts', auth, getMyPosts);
router.get('/:id', auth, getPostById);

router.post('/', auth, createPost);
router.put('/:id', auth, updatePost);
router.delete('/:id', auth, deletePost);


// Specific routes → hamesha upar
// Dynamic routes (/:id) → hamesha neeche

module.exports = router;