-- ==================================================================
-- SIDIPAKE - SISTEM DIGITAL POSYANDU (TURSO / libSQL SCHEMA)
-- ==================================================================

PRAGMA foreign_keys = ON;

-- 1. PROFILES / USERS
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

-- 2. CHILDREN (Legacy/Client portal)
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

-- 3. SCHEDULES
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

-- 4. REGISTRATIONS
CREATE TABLE IF NOT EXISTS registrations (
  id TEXT PRIMARY KEY,
  child_id TEXT NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  schedule_id TEXT NOT NULL REFERENCES schedules(id) ON DELETE CASCADE,
  queue_number TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('Waiting', 'Completed', 'Cancelled')) DEFAULT 'Waiting',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- 5. PARTICIPANTS (Peserta Posyandu: Balita, Ibu Hamil, Remaja, Lansia)
CREATE TABLE IF NOT EXISTS participants (
  id TEXT PRIMARY KEY,
  nik TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('Balita', 'Ibu Hamil', 'Remaja', 'Lansia')),
  gender TEXT NOT NULL CHECK (gender IN ('Laki-laki', 'Perempuan')),
  birth_date TEXT NOT NULL,
  phone TEXT NOT NULL DEFAULT '',
  address TEXT NOT NULL DEFAULT '',
  rt TEXT NOT NULL DEFAULT '001',
  rw TEXT NOT NULL DEFAULT '001',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- 6. EXAMINATIONS (Pendataan / Pemeriksaan Kesehatan)
CREATE TABLE IF NOT EXISTS examinations (
  id TEXT PRIMARY KEY,
  participant_id TEXT NOT NULL REFERENCES participants(id) ON DELETE CASCADE,
  exam_date TEXT NOT NULL,
  weight_kg REAL,
  height_cm REAL,
  blood_pressure TEXT NOT NULL DEFAULT '',
  temperature_c REAL,
  clinical_notes TEXT NOT NULL DEFAULT '',
  complaints TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- 7. SETTINGS (Pengaturan Aplikasi)
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_unique_active_child_schedule
  ON registrations(child_id, schedule_id)
  WHERE status != 'Cancelled';

CREATE INDEX IF NOT EXISTS idx_profiles_email ON profiles(email);
CREATE INDEX IF NOT EXISTS idx_children_parent_id ON children(parent_id);
CREATE INDEX IF NOT EXISTS idx_children_kk_number ON children(kk_number);
CREATE INDEX IF NOT EXISTS idx_schedules_activity_date ON schedules(activity_date);
CREATE INDEX IF NOT EXISTS idx_registrations_schedule_id ON registrations(schedule_id);
CREATE INDEX IF NOT EXISTS idx_registrations_child_id ON registrations(child_id);
CREATE INDEX IF NOT EXISTS idx_registrations_status ON registrations(status);
CREATE INDEX IF NOT EXISTS idx_participants_category ON participants(category);
CREATE INDEX IF NOT EXISTS idx_participants_nik ON participants(nik);
CREATE INDEX IF NOT EXISTS idx_examinations_participant_id ON examinations(participant_id);
CREATE INDEX IF NOT EXISTS idx_examinations_exam_date ON examinations(exam_date);
