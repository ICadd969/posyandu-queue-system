-- ==================================================================
-- POSYANDU QUEUE MANAGEMENT SYSTEM - TURSO (libSQL/SQLite) SCHEMA
-- ==================================================================

PRAGMA foreign_keys = ON;

-- 1. PROFILES / USERS (role: client or operational)
CREATE TABLE IF NOT EXISTS profiles (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('client', 'operational')) DEFAULT 'client',
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- 2. CHILDREN (Registered children belonging to parent profiles)
CREATE TABLE IF NOT EXISTS children (
  id TEXT PRIMARY KEY,
  parent_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  gender TEXT NOT NULL CHECK (gender IN ('Laki-laki', 'Perempuan')),
  birth_date TEXT NOT NULL,
  kk_number TEXT NOT NULL,
  rt TEXT NOT NULL,
  rw TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- 3. SCHEDULES (Monthly Posyandu activity schedules)
CREATE TABLE IF NOT EXISTS schedules (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  activity_date TEXT NOT NULL,
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL,
  quota INTEGER NOT NULL CHECK (quota > 0),
  status TEXT NOT NULL CHECK (status IN ('Open', 'Closed')) DEFAULT 'Open',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- 4. REGISTRATIONS (Queue registrations for children per schedule)
CREATE TABLE IF NOT EXISTS registrations (
  id TEXT PRIMARY KEY,
  child_id TEXT NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  schedule_id TEXT NOT NULL REFERENCES schedules(id) ON DELETE CASCADE,
  queue_number TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('Waiting', 'Completed', 'Cancelled')) DEFAULT 'Waiting',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- Partial unique index: 1 child can only have 1 active (non-cancelled) registration per schedule
CREATE UNIQUE INDEX IF NOT EXISTS idx_unique_active_child_schedule
  ON registrations(child_id, schedule_id)
  WHERE status != 'Cancelled';

-- 5. Indexes for Performance
CREATE INDEX IF NOT EXISTS idx_profiles_email ON profiles(email);
CREATE INDEX IF NOT EXISTS idx_children_parent_id ON children(parent_id);
CREATE INDEX IF NOT EXISTS idx_children_kk_number ON children(kk_number);
CREATE INDEX IF NOT EXISTS idx_schedules_activity_date ON schedules(activity_date);
CREATE INDEX IF NOT EXISTS idx_registrations_schedule_id ON registrations(schedule_id);
CREATE INDEX IF NOT EXISTS idx_registrations_child_id ON registrations(child_id);
CREATE INDEX IF NOT EXISTS idx_registrations_status ON registrations(status);
