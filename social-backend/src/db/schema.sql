-- =========================
-- USERS
-- =========================
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

-- =========================
-- POSTS (SCHEDULING + MEDIA)
-- =========================
CREATE TABLE IF NOT EXISTS posts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,

  user_id INTEGER NOT NULL,
  content TEXT,

  media_url TEXT,
  media_type TEXT,

  platforms TEXT DEFAULT 'telegram',

  status TEXT DEFAULT 'pending',  -- pending | processing | posted | failed

  scheduled_at TEXT,              -- ISO string (UTC)
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP,

  error TEXT,

  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- =========================
-- MEDIA (OPTIONAL)
-- =========================
CREATE TABLE IF NOT EXISTS media (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  file_url TEXT NOT NULL,
  type TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

-- =========================
-- INDEXES (VERY IMPORTANT 🚀)
-- =========================

-- Fast cron queries
CREATE INDEX IF NOT EXISTS idx_posts_schedule
ON posts (scheduled_at, status);

-- Fast user queries
CREATE INDEX IF NOT EXISTS idx_posts_user
ON posts (user_id);