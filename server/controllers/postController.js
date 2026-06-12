const pool = require('../config/db');

// CREATE POST
const createPost = async (req, res) => {
  try {
    const { title, content, is_public } = req.body;
    const user_id = req.user.id;  // req.user mein user ka data h jo token ke sath aata h, jo authenticateToken middleware file me req.user ke andar fit kiya hai!
    //Frontend se user_id kabhi mat lena — hamesha token se lena chahiye! 

    if (!title || !content) {
      return res.status(400).json({ message: 'Title and content required!' });
    }

    const result = await pool.query(
      `INSERT INTO posts (user_id, title, content, is_public)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [user_id, title, content, is_public ?? false]
    );
    //is_public ?? false
    //Frontend ne bheja true/false → woh use karo
    //Frontend ne nahi bheja → default false (private)
    //- ?? = nullish coalescing operator — agar null ya undefined hai toh default value use karo!

    res.status(201).json(result.rows[0]);

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// GET ALL PUBLIC POSTS
const getAllPublicPosts = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT posts.*, users.username
       FROM posts
       JOIN users ON posts.user_id = users.id
       WHERE posts.is_public = true
       ORDER BY posts.created_at DESC`
    );

    //Join use kyu kiya?
    //Bina JOIN ke: SELECT * FROM posts WHERE is_public = true - use karna hota
    //Result aata : {"id": 1,"user_id": 1,"title": "My post", "content": "..."} -> ← sirf id, username nahi -> kyuki post table me username nahi hai! ckeck db.sql!
    //Join use karne ke baad: posts.* -> post table ke saare columns -> id, user_id, title, content, is_public, created_at, updated_at. 
    //users.username -> users table se username bhi chahiye, toh users table ko join karna pada!
    //ORDER BY posts.created_at DESC` - latest post pehle dikhana hai, isliye DESC (descending) use kiya!
    //Ab result aata: {"id": 1,"user_id": 1,"title": "My post", "content": "...", "username": "adya23"} - dono tables ka data aa gaya!

    res.json(result.rows);

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};


// GET SINGLE POST BY ID (sirf public posts ya apne posts hi dekh sakte hain)
const getPostById = async (req, res) => {
  try {
    const { id } = req.params;  //url se aayega - /api/posts/1 → req.params.id = 1
    const requesting_user_id = req.user.id; //Jo user request kar raha hai, uska id (token se aata hai).
    //ye requesting_user_id post ka owner bhi ho sakta hai aur koi aur banda bhi ho sakta hai.

    const result = await pool.query(
      `SELECT posts.*, users.username
       FROM posts
       JOIN users ON posts.user_id = users.id
       WHERE posts.id = $1
       AND (posts.is_public = true OR posts.user_id = $2)`,
      [id, requesting_user_id]
    ); //post.id post ka id hai, post.user_id post ka malik ke id hai, agar post public hai toh koi bhi dekh sakta hai, agar post private hai toh sirf malik hi dekh sakta hai.
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Post not found!' });
    } //404 err isiliye kyuki ya toh post exist nahi karta, ya post private hai aur user uska malik bhi nahi hai! hacker se bachne ke liye.

    res.json(result.rows[0]);

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};



// UPDATE POST
const updatePost = async (req, res) => {
  try {
    const { id } = req.params; //url se aayega - guaranteed.
    const { title, content, is_public } = req.body;
    const user_id = req.user.id;  // Jo user update karne ka try kar raha hai, uska id (token se liya hai) - OFC Logged in user.

    // 1. Post exist karta hai?
    const post = await pool.query(
      `SELECT * FROM posts WHERE id = $1`, [id]
    );

    if (post.rows.length === 0) {
      return res.status(404).json({ message: 'Post not found!' });
    }

    // 2. Ownership check
    if (post.rows[0].user_id !== user_id) {
      return res.status(403).json({ message: 'Not your post!' });
    } //post.rows[0].user_id -> post ka original malik ka id.

    // 3. Update karo
    const result = await pool.query(
      `UPDATE posts
       SET title = $1, content = $2, is_public = $3, updated_at = NOW()
       WHERE id = $4
       RETURNING *`,
      [title, content, is_public, id]
    );

    // 2 step mein:
    // Post nahi mila → 404 ✅
    // Post mila but owner nahi → 403 ✅
    // Post mila aur owner hai → update karo ✅

    res.json(result.rows[0]);

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};




// DELETE POST
const deletePost = async (req, res) => {
  try {
    const { id } = req.params; //url se aayega
    const user_id = req.user.id; // Jo user delete karne ka try kar raha hai, uska id (token se liya hai) - OFC Logged in user.

    // 1. Post exist karta hai?
    const post = await pool.query(
      `SELECT * FROM posts WHERE id = $1`, [id]
    );

    if (post.rows.length === 0) {
      return res.status(404).json({ message: 'Post not found!' });
    }

    // 2. Ownership check
    if (post.rows[0].user_id !== user_id) {
      return res.status(403).json({ message: 'Not your post!' });
    }

    // 3. Delete karo
    await pool.query(
      `DELETE FROM posts WHERE id = $1`, [id]
    );

    res.json({ message: 'Post deleted successfully!' });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};



// GET MY POSTS
const getMyPosts = async (req, res) => {
  try {
    const user_id = req.user.id;

    const result = await pool.query(
      `SELECT * FROM posts
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [user_id]
    );

    res.json(result.rows);

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};
// getMyPosts mein JOIN kyun nahi?
// getAllPublicPosts → dusron ke posts → username chahiye → JOIN!
// getMyPosts → apne posts → username already pata hai → JOIN nahi! 

module.exports = { createPost, getAllPublicPosts, getPostById, updatePost, deletePost, getMyPosts };