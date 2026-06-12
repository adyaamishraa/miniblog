const express = require('express');   //server banane ke liye
const cors = require('cors');         // React se communicate karne ke liye
const cookieParser = require('cookie-parser');   // cookies padhne ke liye
require('dotenv').config();           // .env load karne ke liye

const app = express();   // poora server hai, isi pe saari routes, middlewares lagte h!

// Middlewares
app.use(express.json());  // Request body ko JSON mein padhne deta hai — iske bina req.body undefined aata! req -> middleware -> json -> route handler
app.use(cookieParser());  // Cookies padhne deta hai — iske bina req.cookies.token kaam nahi karega! 
app.use(cors({
  origin: true, // true - koi bhi origin allow kar dega.
  credentials: true, // true - cookies ko allow karega cross-origin requests me.
  methods: ['GET', 'POST', 'PUT', 'DELETE']
}));

// DB connection check
require('./config/db');

// Test route
app.get('/', (req, res) => {
  res.json({ message: 'Server is running!' });
});

//-- MAIN ROUTES --//
app.use('/api/auth', require('./routes/auth')); // Authentication routes
app.use('/api/posts', require('./routes/post')); // Post-related routes

app.use('/api/saved', require('./routes/saved'));
app.use('/api/users', require('./routes/users'));

app.listen(process.env.PORT, () => {
  console.log(`Server running on port http://localhost:${process.env.PORT} 🚀`);
});