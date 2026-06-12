const pool = require('../config/db');  //Db query karne ke liye pool chahiye.
const bcrypt = require('bcrypt');      //Pass hashing ke liye bcrypt chahiye.
const jwt = require('jsonwebtoken');   //Token banane aur verify karne ke liye JWT chahiye.
require('dotenv').config();            //JWT_Secret se match karne ke liye chahiye.

// REGISTER
const register = async (req, res) => {
  try {
    const { username, email, password } = req.body;                        // Frontend se data of req.body me aayega - OFC!!

    // 1. Checking fields - missing one - 400
    if (!username || !email || !password) {
      return res.status(400).json({ message: 'All fields required!' });    //400 = Bad Request = "Sahi data bhejo" indicates missing fields.
    }

    // 2. User already exists.
    const userExists = await pool.query(                                   // pool.query() hamesha ek object return karta hai — data rows array mein hota hai!
      `SELECT * FROM users WHERE email = $1`, [email]
    );
    if (userExists.rows.length > 0) {
      return res.status(409).json({ message: 'Email already registered!' });
    }

    // 3. Password hash karo
    const salt = await bcrypt.genSalt(10);                                // salt    = extra random characters (security ke liye)
    const password_hash = await bcrypt.hash(password, salt);              //10      = kitni baar process karo (jitna zyada → secure but slow)
                                                                          //hash    = original password + salt → ek unique string
            
    // 4. DB mein save karo
    const newUser = await pool.query(
      `INSERT INTO users (username, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, username, email`,
      [username, email, password_hash]
    );                                                                    //RETURNING — insert ke baad us row ka data wapas do!

    // 5. Token banao
    const token = jwt.sign(
      { id: newUser.rows[0].id, username: newUser.rows[0].username },     //payload me email nahi bheja - kyunki email sensitive data hai, token me nahi rakhna chahiye!
      process.env.JWT_SECRET,                                             //First time browser to cookie bhejne ke liye token banaya. We used JWT_SECRET to make token, we don not send JWT_SECRET to browser.
      { expiresIn: '7d' }
    );

    // 6. Cookie mein set karo
    res.cookie('token', token, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    // 7. Response bhejo
    res.status(201).json({
      message: 'Registered successfully!',
      user: newUser.rows[0]
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};
//  naya user banao + token do + cookie mein set karo + response bhejo



// user dhundo + password check karo + token do + cookie mein set karo + response bhejo
// LOGIN
const login = async (req, res) => {
  try {
    const { email, password } = req.body;        // need only email and password for login, username is not required

    // 1. Fields check karo
    if (!email || !password) {
      return res.status(400).json({ message: 'All fields required!' });
    }

    // 2. User exists?
    const user = await pool.query(
      `SELECT * FROM users WHERE email = $1`, [email]
    );
    if (user.rows.length === 0) {
      return res.status(401).json({ message: 'Invalid credentials!' }); // email not found → hacker ko pata nahi chalega.
    }

    // 3. Password check karo
    const validPassword = await bcrypt.compare(
      password,                                  // comparing user's input password and hashed password in database
      user.rows[0].password_hash
    );
    if (!validPassword) {
      return res.status(401).json({ message: 'Invalid credentials!' });  
    }

    // 4. Token banao
    const token = jwt.sign(
      { id: user.rows[0].id, username: user.rows[0].username },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    // 5. Cookie mein set karo
    res.cookie('token', token, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    // 6. Response bhejo
    res.json({
      message: 'Login successful!',
      user: {
        id: user.rows[0].id,
        username: user.rows[0].username,
        email: user.rows[0].email
      }
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};


// LOGOUT
const logout = (req, res) => {    // cookie delete karo + response bhejo
  res.clearCookie('token', {
    httpOnly: true,
    secure: false,
    sameSite: 'lax',
  });
  res.json({ message: 'Logged out successfully!' });
};

module.exports = { register, login, logout };