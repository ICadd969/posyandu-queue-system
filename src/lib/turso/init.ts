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
