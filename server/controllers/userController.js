const pool = require('../config/db');

// MY PROFILE
const getMyProfile = async (req, res) => {
  try {
    const user_id = req.user.id; // token se user ka id milta hai, kyuki user logged in hai!

    const user = await pool.query(
      `SELECT id, username, email, created_at 
       FROM users WHERE id = $1`,
      [user_id]
    );

    if (user.rows.length === 0) {
      return res.status(404).json({ message: 'User not found!' });
    }

    const posts = await pool.query(
      `SELECT * FROM posts 
       WHERE user_id = $1 
       ORDER BY created_at DESC`,
      [user_id]
    );

    res.json({
      user: user.rows[0],
      posts: posts.rows
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// OTHER USER PROFILE
const getUserProfile = async (req, res) => {
  try {
    const { username } = req.params; // url se aayega → /api/posts/user/:username isi liye params use kiya!

    const user = await pool.query(
      `SELECT id, username, created_at 
       FROM users WHERE username = $1`,
      [username]
    );

    if (user.rows.length === 0) {
      return res.status(404).json({ message: 'User not found!' });
    }

    const posts = await pool.query(
      `SELECT * FROM posts 
       WHERE user_id = $1 AND is_public = true
       ORDER BY created_at DESC`,
      [user.rows[0].id]
    );

    res.json({
      user: user.rows[0],
      posts: posts.rows
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getMyProfile, getUserProfile };