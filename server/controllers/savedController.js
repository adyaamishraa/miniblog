const pool = require('../config/db');

// SAVE POST
const savePost = async (req, res) => {
  try {
    //suppose user A (logged in user) ko user B ka post save karrna hai.
    const { postId } = req.params; //user B ke post ka id url se aayega
    const user_id = req.user.id; //user A ka id token se aayega. kyuki user A logged in hai!  (Jo save kar raha hai, uska id)

    // 1. Post exist karta hai aur public hai?
    const post = await pool.query(
      `SELECT * FROM posts WHERE id = $1 AND is_public = true`,
      [postId]
    );

    if (post.rows.length === 0) {
      return res.status(404).json({ message: 'Post not found!' });
    }

    // 2. Apni post save nahi kar sakte!
    if (post.rows[0].user_id === user_id) {
      return res.status(400).json({ message: 'Cannot save your own post!' });
    }

    // 3. Save karo
    const result = await pool.query(
      `INSERT INTO saved_posts (user_id, post_id)
       VALUES ($1, $2)
       RETURNING *`,
      [user_id, postId]
    ); // (Jo save kar raha hai, uska id) (postId jo save karna hai)

    res.status(201).json({ message: 'Post saved!', saved: result.rows[0] });

  } catch (err) {
    // Already saved → UNIQUE constraint error
    if (err.code === '23505') {
      return res.status(409).json({ message: 'Already saved!' });
    }
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};




// UNSAVE POST
const unsavePost = async (req, res) => {
  try {
    const { postId } = req.params;
    const user_id = req.user.id;

    const result = await pool.query(
      `DELETE FROM saved_posts 
       WHERE user_id = $1 AND post_id = $2
       RETURNING *`,
      [user_id, postId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Post not saved!' });
    }

    res.json({ message: 'Post unsaved!' });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};




// GET MY SAVED POSTS
const getMySaved = async (req, res) => {
  try {
    const user_id = req.user.id; // Token se logged in user ka id aayega - sirf khudki saved posts chahiye! 

    const result = await pool.query( // post ka poora table, jisne post banaya uska username, aur saved_posts ka saved_at chahiye!
      `SELECT posts.*, users.username, saved_posts.saved_at
       FROM saved_posts
       JOIN posts ON saved_posts.post_id = posts.id
       JOIN users ON posts.user_id = users.id
       WHERE saved_posts.user_id = $1
       ORDER BY saved_posts.saved_at DESC`,
      [user_id]
    ); 
    //start humne saved_posts se shuru kiya kyunki humein logged in user ke saved posts chahiye,

    res.json(result.rows);

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { savePost, unsavePost, getMySaved };