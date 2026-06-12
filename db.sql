CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);
-- for register (we insert in table (post)), login and profile (which is dashboard of user - we show (get)) where they can see their posts and saved posts

CREATE TABLE posts (
  id SERIAL PRIMARY KEY,
  user_id INT REFERENCES users(id) ON DELETE CASCADE,  -- jisne post banaya hai uska id
  title VARCHAR(200) NOT NULL,
  content TEXT NOT NULL,
  is_public BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
-- create, edit, delete your own posts, set public/private own posts, view all public posts, view own posts

CREATE TABLE saved_posts (
  id SERIAL PRIMARY KEY,
  user_id INT REFERENCES users(id) ON DELETE CASCADE, -- jisne post save kiya hai uska id
  post_id INT REFERENCES posts(id) ON DELETE CASCADE, -- jo post save kiya hai that id
  saved_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, post_id)
);
-- save public posts to your profile, view saved posts in profile, remove saved posts from profile