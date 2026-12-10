import { getTursoClient } from '@/lib/turso/client';
import { hashPassword } from '@/lib/auth/password';

let initPromise: Promise<void> | null = null;

function getOffsetDate(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

const SCHEMA_STATEMENTS = [
  `PRAGMA foreign_keys = ON`,
  `CREATE TABLE IF NOT EXISTS profiles (
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('client', 'operational')) DEFAULT 'client',
    full_name TEXT NOT NULL,
    phone TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
  )`,
  `CREATE TABLE IF NOT EXISTS children (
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
  )`,
  `CREATE TABLE IF NOT EXISTS schedules (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    activity_date TEXT NOT NULL,
    start_time TEXT NOT NULL,
    end_time TEXT NOT NULL,
    quota INTEGER NOT NULL CHECK (quota > 0),
    status TEXT NOT NULL CHECK (status IN ('Open', 'Closed')) DEFAULT 'Open',
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
  )`,
  `CREATE TABLE IF NOT EXISTS registrations (
    id TEXT PRIMARY KEY,
    child_id TEXT NOT NULL REFERENCES children(id) ON DELETE CASCADE,
    schedule_id TEXT NOT NULL REFERENCES schedules(id) ON DELETE CASCADE,
    queue_number TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('Waiting', 'Completed', 'Cancelled')) DEFAULT 'Waiting',
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS idx_unique_active_child_schedule ON registrations(child_id, schedule_id) WHERE status != 'Cancelled'`,
  `CREATE INDEX IF NOT EXISTS idx_profiles_email ON profiles(email)`,
  `CREATE INDEX IF NOT EXISTS idx_children_parent_id ON children(parent_id)`,
  `CREATE INDEX IF NOT EXISTS idx_children_kk_number ON children(kk_number)`,
  `CREATE INDEX IF NOT EXISTS idx_schedules_activity_date ON schedules(activity_date)`,
  `CREATE INDEX IF NOT EXISTS idx_registrations_schedule_id ON registrations(schedule_id)`,
  `CREATE INDEX IF NOT EXISTS idx_registrations_child_id ON registrations(child_id)`,
  `CREATE INDEX IF NOT EXISTS idx_registrations_status ON registrations(status)`,
  `CREATE TABLE IF NOT EXISTS participants (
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
  )`,
  `CREATE TABLE IF NOT EXISTS examinations (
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
  )`,
  `CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_participants_category ON participants(category)`,
  `CREATE INDEX IF NOT EXISTS idx_participants_nik ON participants(nik)`,
  `CREATE INDEX IF NOT EXISTS idx_examinations_participant_id ON examinations(participant_id)`,
  `CREATE INDEX IF NOT EXISTS idx_examinations_exam_date ON examinations(exam_date)`,
];

async function runInitialization(): Promise<void> {
  const db = getTursoClient();

  for (const sql of SCHEMA_STATEMENTS) {
    await db.execute(sql);
  }

  const profileCountRes = await db.execute('SELECT COUNT(*) AS count FROM profiles');
  const profileCount = Number(profileCountRes.rows[0]?.count ?? 0);

  if (profileCount === 0) {
    const now = new Date().toISOString();
    const adminHash = hashPassword('admin123');
    const parentHash = hashPassword('parent123');

    await db.batch(
      [
        {
          sql: `INSERT OR IGNORE INTO profiles (id, email, password_hash, role, full_name, phone, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          args: [
            'op-101',
            'operational@posyandu.id',
            adminHash,
            'operational',
            'Siti Rahmawati, S.Kep (Bidan Posyandu)',
            '081298765432',
            now,
            now,
          ],
        },
        {
          sql: `INSERT OR IGNORE INTO profiles (id, email, password_hash, role, full_name, phone, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          args: [
            'parent-202',
            'parent@posyandu.id',
            parentHash,
            'client',
            'Ibu Budi Utami',
            '081234567890',
            now,
            now,
          ],
        },
        {
          sql: `INSERT OR IGNORE INTO profiles (id, email, password_hash, role, full_name, phone, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          args: [
            'parent-203',
            'ahmad@posyandu.id',
            parentHash,
            'client',
            'Bapak Ahmad Subagja',
            '085711223344',
            now,
            now,
          ],
        },
        {
          sql: `INSERT OR IGNORE INTO children (id, parent_id, full_name, gender, birth_date, kk_number, rt, rw, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          args: [
            'child-301',
            'parent-202',
            'Ananda Rizky Pratama',
            'Laki-laki',
            '2024-03-15',
            '3201012345670001',
            '003',
            '005',
            now,
            now,
          ],
        },
        {
          sql: `INSERT OR IGNORE INTO children (id, parent_id, full_name, gender, birth_date, kk_number, rt, rw, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          args: [
            'child-302',
            'parent-202',
            'Siti Aisyah Putri',
            'Perempuan',
            '2025-09-10',
            '3201012345670001',
            '003',
            '005',
            now,
            now,
          ],
        },
        {
          sql: `INSERT OR IGNORE INTO children (id, parent_id, full_name, gender, birth_date, kk_number, rt, rw, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          args: [
            'child-303',
            'parent-203',
            'Muhammad Farhan',
            'Laki-laki',
            '2023-11-20',
            '3201019876540002',
            '001',
            '002',
            now,
            now,
          ],
        },
        {
          sql: `INSERT OR IGNORE INTO schedules (id, title, activity_date, start_time, end_time, quota, status, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          args: [
            'sched-401',
            'Posyandu Balita Melati - Agustus 2026',
            getOffsetDate(10),
            '08:00:00',
            '11:30:00',
            30,
            'Open',
            now,
            now,
          ],
        },
        {
          sql: `INSERT OR IGNORE INTO schedules (id, title, activity_date, start_time, end_time, quota, status, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          args: [
            'sched-402',
            'Posyandu Imunisasi & Gizi Mawar - September 2026',
            getOffsetDate(35),
            '08:30:00',
            '12:00:00',
            50,
            'Open',
            now,
            now,
          ],
        },
        {
          sql: `INSERT OR IGNORE INTO schedules (id, title, activity_date, start_time, end_time, quota, status, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          args: [
            'sched-403',
            'Posyandu Melati - Juli 2026',
            getOffsetDate(-15),
            '08:00:00',
            '11:00:00',
            25,
            'Closed',
            now,
            now,
          ],
        },
        {
          sql: `INSERT OR IGNORE INTO registrations (id, child_id, schedule_id, queue_number, status, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?)`,
          args: [
            'reg-501',
            'child-301',
            'sched-401',
            'A001',
            'Waiting',
            now,
            now,
          ],
        },
        {
          sql: `INSERT OR IGNORE INTO registrations (id, child_id, schedule_id, queue_number, status, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?)`,
          args: [
            'reg-502',
            'child-303',
            'sched-401',
            'A002',
            'Waiting',
            now,
            now,
          ],
        },
      ],
      'write'
    );
  }

  const participantCountRes = await db.execute('SELECT COUNT(*) AS count FROM participants');
  const participantCount = Number(participantCountRes.rows[0]?.count ?? 0);

  if (participantCount === 0) {
    const now = new Date().toISOString();
    await db.batch(
      [
        {
          sql: `INSERT OR IGNORE INTO participants (id, nik, full_name, category, gender, birth_date, phone, address, rt, rw, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          args: ['part-1', '6362728717182168', 'Feby', 'Ibu Hamil', 'Perempuan', '1996-05-12', '081234567801', 'Jl. Melati No. 10', '001', '002', now, now],
        },
        {
          sql: `INSERT OR IGNORE INTO participants (id, nik, full_name, category, gender, birth_date, phone, address, rt, rw, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          args: ['part-2', '9329743924792749', 'jul fadli', 'Remaja', 'Laki-laki', '2010-03-20', '081234567802', 'Jl. Mawar No. 4', '002', '002', now, now],
        },
        {
          sql: `INSERT OR IGNORE INTO participants (id, nik, full_name, category, gender, birth_date, phone, address, rt, rw, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          args: ['part-3', '8218325138618313', 'fauja', 'Lansia', 'Perempuan', '1958-11-05', '081234567803', 'Jl. Anggrek No. 7', '003', '001', now, now],
        },
        {
          sql: `INSERT OR IGNORE INTO participants (id, nik, full_name, category, gender, birth_date, phone, address, rt, rw, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          args: ['part-4', '3201012345670001', 'Ananda Rizky Pratama', 'Balita', 'Laki-laki', '2024-03-15', '081234567890', 'Jl. Kenanga No. 2', '003', '005', now, now],
        },
        {
          sql: `INSERT OR IGNORE INTO examinations (id, participant_id, exam_date, weight_kg, height_cm, blood_pressure, temperature_c, clinical_notes, complaints, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          args: ['exam-1', 'part-1', '2026-08-20', 70, null, '120/80', null, 'UK: 24M | LILA: 25 cm', 'mual,pusing', now, now],
        },
        {
          sql: `INSERT OR IGNORE INTO examinations (id, participant_id, exam_date, weight_kg, height_cm, blood_pressure, temperature_c, clinical_notes, complaints, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          args: ['exam-2', 'part-2', '2026-08-20', 90, 180, '120/70', 36, 'Hb: 12 g/dL', '-', now, now],
        },
        {
          sql: `INSERT OR IGNORE INTO examinations (id, participant_id, exam_date, weight_kg, height_cm, blood_pressure, temperature_c, clinical_notes, complaints, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          args: ['exam-3', 'part-3', '2026-08-20', 60, 155, '130/80', 37, 'Gula: 120 | Kol: 87 | AU: 60 mg/dL', '-', now, now],
        },
      ],
      'write'
    );
  }

  await db.batch(
    [
      { sql: `INSERT OR IGNORE INTO settings (key, value) VALUES ('app_name', 'SIDIPAKE')`, args: [] },
      { sql: `INSERT OR IGNORE INTO settings (key, value) VALUES ('app_subtitle', 'Sistem Digital Posyandu Kecubung')`, args: [] },
      { sql: `INSERT OR IGNORE INTO settings (key, value) VALUES ('kelurahan', 'Kel. Karang Tengah')`, args: [] },
    ],
    'write'
  );
}

export async function ensureDbInitialized(): Promise<void> {
  if (!initPromise) {
    initPromise = runInitialization().catch(err => {
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
}
