const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

pool.connect()
  .then(() => console.log('Database connected ✅'))
  .catch((err) => console.error('DB connection error:', err));

module.exports = pool; // IMP

// .env → DATABASE_URL
//   ↓
// db.js → Pool banao → connect karo
//   ↓
// module.exports → baaki files mein use karo
//   ↓
// pool.query() → DB se data lao ya bhejo