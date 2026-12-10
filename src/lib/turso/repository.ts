import { randomUUID } from 'node:crypto';
import type { Row } from '@libsql/client';
import { getTursoClient } from '@/lib/turso/client';
import { ensureDbInitialized } from '@/lib/turso/init';
import { hashPassword, verifyPassword } from '@/lib/auth/password';
import { calculateAge, isRegistrationAllowed } from '@/lib/utils';
import type {
  Child,
  Examination,
  Gender,
  OperationalStats,
  Participant,
  ParticipantCategory,
  PosyanduSettings,
  Profile,
  QueueStatus,
  Registration,
  Schedule,
  ScheduleStatus,
  UserRole,
} from '@/types';

export class AppError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

function mapProfile(row: Row): Profile {
  return {
    id: String(row.id),
    email: row.email ? String(row.email) : undefined,
    role: String(row.role) as UserRole,
    full_name: String(row.full_name),
    phone: String(row.phone ?? ''),
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  };
}

function mapChild(row: Row): Child {
  const birthDate = String(row.birth_date);
  return {
    id: String(row.id),
    parent_id: String(row.parent_id),
    full_name: String(row.full_name),
    gender: String(row.gender) as Gender,
    birth_date: birthDate,
    kk_number: String(row.kk_number),
    rt: String(row.rt),
    rw: String(row.rw),
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
    parent_name: row.parent_name ? String(row.parent_name) : undefined,
    age: calculateAge(birthDate),
  };
}

function mapSchedule(row: Row): Schedule {
  const quota = Number(row.quota);
  const totalRegistered = Number(row.total_registered ?? 0);
  return {
    id: String(row.id),
    title: String(row.title),
    activity_date: String(row.activity_date),
    start_time: String(row.start_time),
    end_time: String(row.end_time),
    quota,
    status: String(row.status) as ScheduleStatus,
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
    total_registered: totalRegistered,
    remaining_quota: Math.max(0, quota - totalRegistered),
  };
}

function mapEnrichedRegistration(row: Row): Registration {
  const childBirthDate = String(row.child_birth_date);
  const schedQuota = Number(row.sched_quota);
  const schedRegistered = Number(row.sched_total_registered ?? 0);

  const parent: Profile = {
    id: String(row.parent_id),
    email: row.parent_email ? String(row.parent_email) : undefined,
    role: String(row.parent_role) as UserRole,
    full_name: String(row.parent_full_name),
    phone: String(row.parent_phone ?? ''),
    created_at: String(row.parent_created_at),
    updated_at: String(row.parent_updated_at),
  };

  const child: Child = {
    id: String(row.child_id),
    parent_id: String(row.parent_id),
    full_name: String(row.child_full_name),
    gender: String(row.child_gender) as Gender,
    birth_date: childBirthDate,
    kk_number: String(row.child_kk_number),
    rt: String(row.child_rt),
    rw: String(row.child_rw),
    created_at: String(row.child_created_at),
    updated_at: String(row.child_updated_at),
    parent_name: parent.full_name,
    age: calculateAge(childBirthDate),
  };

  const schedule: Schedule = {
    id: String(row.schedule_id),
    title: String(row.sched_title),
    activity_date: String(row.sched_activity_date),
    start_time: String(row.sched_start_time),
    end_time: String(row.sched_end_time),
    quota: schedQuota,
    status: String(row.sched_status) as ScheduleStatus,
    created_at: String(row.sched_created_at),
    updated_at: String(row.sched_updated_at),
    total_registered: schedRegistered,
    remaining_quota: Math.max(0, schedQuota - schedRegistered),
  };

  return {
    id: String(row.id),
    child_id: String(row.child_id),
    schedule_id: String(row.schedule_id),
    queue_number: String(row.queue_number),
    status: String(row.status) as QueueStatus,
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
    child,
    schedule,
    parent,
  };
}

const ENRICHED_REGISTRATION_SELECT = `
  SELECT
    r.id, r.child_id, r.schedule_id, r.queue_number, r.status, r.created_at, r.updated_at,
    c.full_name AS child_full_name, c.gender AS child_gender, c.birth_date AS child_birth_date,
    c.kk_number AS child_kk_number, c.rt AS child_rt, c.rw AS child_rw,
    c.created_at AS child_created_at, c.updated_at AS child_updated_at,
    p.id AS parent_id, p.email AS parent_email, p.role AS parent_role,
    p.full_name AS parent_full_name, p.phone AS parent_phone,
    p.created_at AS parent_created_at, p.updated_at AS parent_updated_at,
    s.title AS sched_title, s.activity_date AS sched_activity_date,
    s.start_time AS sched_start_time, s.end_time AS sched_end_time,
    s.quota AS sched_quota, s.status AS sched_status,
    s.created_at AS sched_created_at, s.updated_at AS sched_updated_at,
    (
      SELECT COUNT(*) FROM registrations r2
      WHERE r2.schedule_id = s.id AND r2.status != 'Cancelled'
    ) AS sched_total_registered
  FROM registrations r
  JOIN children c ON c.id = r.child_id
  JOIN profiles p ON p.id = c.parent_id
  JOIN schedules s ON s.id = r.schedule_id
`;

// --- AUTH & PROFILE ---

export async function authenticateUser(email: string, password: string): Promise<Profile> {
  await ensureDbInitialized();
  const db = getTursoClient();

  const normalizedEmail = email.trim().toLowerCase();
  const res = await db.execute({
    sql: `SELECT id, email, password_hash, role, full_name, phone, created_at, updated_at
          FROM profiles WHERE LOWER(email) = ? LIMIT 1`,
    args: [normalizedEmail],
  });

  if (res.rows.length === 0) {
    throw new AppError('Email atau kata sandi salah.', 401);
  }

  const row = res.rows[0];
  const valid = verifyPassword(password, String(row.password_hash));
  if (!valid) {
    throw new AppError('Email atau kata sandi salah.', 401);
  }

  return mapProfile(row);
}

export async function registerUser(input: {
  email: string;
  password: string;
  full_name: string;
  phone: string;
}): Promise<Profile> {
  await ensureDbInitialized();
  const db = getTursoClient();

  const normalizedEmail = input.email.trim().toLowerCase();
  const existing = await db.execute({
    sql: `SELECT id FROM profiles WHERE LOWER(email) = ? LIMIT 1`,
    args: [normalizedEmail],
  });

  if (existing.rows.length > 0) {
    throw new AppError('Email sudah terdaftar. Silakan masuk dengan akun Anda.', 409);
  }

  const id = randomUUID();
  const now = new Date().toISOString();
  const passwordHash = hashPassword(input.password);

  await db.execute({
    sql: `INSERT INTO profiles (id, email, password_hash, role, full_name, phone, created_at, updated_at)
          VALUES (?, ?, ?, 'client', ?, ?, ?, ?)`,
    args: [id, normalizedEmail, passwordHash, input.full_name.trim(), input.phone.trim(), now, now],
  });

  const created = await getProfileById(id);
  if (!created) throw new AppError('Gagal membuat akun pengguna.', 500);
  return created;
}

export async function getProfileById(id: string): Promise<Profile | null> {
  await ensureDbInitialized();
  const db = getTursoClient();

  const res = await db.execute({
    sql: `SELECT id, email, role, full_name, phone, created_at, updated_at
          FROM profiles WHERE id = ? LIMIT 1`,
    args: [id],
  });

  return res.rows.length > 0 ? mapProfile(res.rows[0]) : null;
}

export async function getDemoProfileByRole(role: UserRole): Promise<Profile> {
  await ensureDbInitialized();
  const db = getTursoClient();

  const preferredId = role === 'operational' ? 'op-101' : 'parent-202';
  let res = await db.execute({
    sql: `SELECT id, email, role, full_name, phone, created_at, updated_at
          FROM profiles WHERE id = ? LIMIT 1`,
    args: [preferredId],
  });

  if (res.rows.length === 0) {
    res = await db.execute({
      sql: `SELECT id, email, role, full_name, phone, created_at, updated_at
            FROM profiles WHERE role = ? ORDER BY created_at ASC LIMIT 1`,
      args: [role],
    });
  }

  if (res.rows.length === 0) {
    throw new AppError(`Profil demo untuk role ${role} tidak ditemukan.`, 404);
  }

  return mapProfile(res.rows[0]);
}

export async function updateProfileById(
  id: string,
  data: { full_name?: string; phone?: string }
): Promise<Profile> {
  await ensureDbInitialized();
  const db = getTursoClient();

  const existing = await getProfileById(id);
  if (!existing) throw new AppError('Profil tidak ditemukan.', 404);

  const now = new Date().toISOString();
  const nextName = data.full_name !== undefined ? data.full_name.trim() : existing.full_name;
  const nextPhone = data.phone !== undefined ? data.phone.trim() : existing.phone;

  await db.execute({
    sql: `UPDATE profiles SET full_name = ?, phone = ?, updated_at = ? WHERE id = ?`,
    args: [nextName, nextPhone, now, id],
  });

  const updated = await getProfileById(id);
  if (!updated) throw new AppError('Profil tidak ditemukan.', 404);
  return updated;
}

// --- CHILDREN ---

export async function listChildren(parentId?: string): Promise<Child[]> {
  await ensureDbInitialized();
  const db = getTursoClient();

  const res = parentId
    ? await db.execute({
        sql: `SELECT c.*, p.full_name AS parent_name
              FROM children c
              JOIN profiles p ON p.id = c.parent_id
              WHERE c.parent_id = ?
              ORDER BY c.created_at ASC`,
        args: [parentId],
      })
    : await db.execute(
        `SELECT c.*, p.full_name AS parent_name
         FROM children c
         JOIN profiles p ON p.id = c.parent_id
         ORDER BY c.created_at ASC`
      );

  return res.rows.map(mapChild);
}

export async function getChildById(id: string): Promise<Child | null> {
  await ensureDbInitialized();
  const db = getTursoClient();

  const res = await db.execute({
    sql: `SELECT c.*, p.full_name AS parent_name
          FROM children c
          JOIN profiles p ON p.id = c.parent_id
          WHERE c.id = ? LIMIT 1`,
    args: [id],
  });

  return res.rows.length > 0 ? mapChild(res.rows[0]) : null;
}

export async function createChildRecord(data: {
  parent_id: string;
  full_name: string;
  gender: Gender;
  birth_date: string;
  kk_number: string;
  rt: string;
  rw: string;
}): Promise<Child> {
  await ensureDbInitialized();
  const db = getTursoClient();

  const id = randomUUID();
  const now = new Date().toISOString();

  await db.execute({
    sql: `INSERT INTO children (id, parent_id, full_name, gender, birth_date, kk_number, rt, rw, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [
      id,
      data.parent_id,
      data.full_name.trim(),
      data.gender,
      data.birth_date,
      data.kk_number.trim(),
      data.rt.trim(),
      data.rw.trim(),
      now,
      now,
    ],
  });

  const created = await getChildById(id);
  if (!created) throw new AppError('Gagal menyimpan data anak.', 500);
  return created;
}

export async function updateChildRecord(
  id: string,
  data: Partial<{
    full_name: string;
    gender: Gender;
    birth_date: string;
    kk_number: string;
    rt: string;
    rw: string;
  }>
): Promise<Child> {
  await ensureDbInitialized();
  const db = getTursoClient();

  const existing = await getChildById(id);
  if (!existing) throw new AppError('Data anak tidak ditemukan.', 404);

  const now = new Date().toISOString();

  await db.execute({
    sql: `UPDATE children
          SET full_name = ?, gender = ?, birth_date = ?, kk_number = ?, rt = ?, rw = ?, updated_at = ?
          WHERE id = ?`,
    args: [
      data.full_name !== undefined ? data.full_name.trim() : existing.full_name,
      data.gender ?? existing.gender,
      data.birth_date ?? existing.birth_date,
      data.kk_number !== undefined ? data.kk_number.trim() : existing.kk_number,
      data.rt !== undefined ? data.rt.trim() : existing.rt,
      data.rw !== undefined ? data.rw.trim() : existing.rw,
      now,
      id,
    ],
  });

  const updated = await getChildById(id);
  if (!updated) throw new AppError('Data anak tidak ditemukan.', 404);
  return updated;
}

export async function deleteChildRecord(id: string): Promise<void> {
  await ensureDbInitialized();
  const db = getTursoClient();
  await db.execute({ sql: `PRAGMA foreign_keys = ON`, args: [] });
  await db.execute({ sql: `DELETE FROM children WHERE id = ?`, args: [id] });
}

// --- SCHEDULES ---

export async function listSchedules(): Promise<Schedule[]> {
  await ensureDbInitialized();
  const db = getTursoClient();

  const res = await db.execute(`
    SELECT s.*,
      COUNT(CASE WHEN r.status != 'Cancelled' THEN 1 END) AS total_registered
    FROM schedules s
    LEFT JOIN registrations r ON r.schedule_id = s.id
    GROUP BY s.id
    ORDER BY s.activity_date ASC, s.start_time ASC
  `);

  return res.rows.map(mapSchedule);
}

export async function getScheduleById(id: string): Promise<Schedule | null> {
  await ensureDbInitialized();
  const db = getTursoClient();

  const res = await db.execute({
    sql: `SELECT s.*,
            COUNT(CASE WHEN r.status != 'Cancelled' THEN 1 END) AS total_registered
          FROM schedules s
          LEFT JOIN registrations r ON r.schedule_id = s.id
          WHERE s.id = ?
          GROUP BY s.id
          LIMIT 1`,
    args: [id],
  });

  return res.rows.length > 0 ? mapSchedule(res.rows[0]) : null;
}

export async function createScheduleRecord(data: {
  title: string;
  activity_date: string;
  start_time: string;
  end_time: string;
  quota: number;
  status: ScheduleStatus;
}): Promise<Schedule> {
  await ensureDbInitialized();
  const db = getTursoClient();

  const id = randomUUID();
  const now = new Date().toISOString();

  await db.execute({
    sql: `INSERT INTO schedules (id, title, activity_date, start_time, end_time, quota, status, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [
      id,
      data.title.trim(),
      data.activity_date,
      data.start_time,
      data.end_time,
      Number(data.quota),
      data.status,
      now,
      now,
    ],
  });

  const created = await getScheduleById(id);
  if (!created) throw new AppError('Gagal membuat jadwal Posyandu.', 500);
  return created;
}

export async function updateScheduleRecord(
  id: string,
  data: Partial<{
    title: string;
    activity_date: string;
    start_time: string;
    end_time: string;
    quota: number;
    status: ScheduleStatus;
  }>
): Promise<Schedule> {
  await ensureDbInitialized();
  const db = getTursoClient();

  const existing = await getScheduleById(id);
  if (!existing) throw new AppError('Jadwal tidak ditemukan.', 404);

  const now = new Date().toISOString();

  await db.execute({
    sql: `UPDATE schedules
          SET title = ?, activity_date = ?, start_time = ?, end_time = ?, quota = ?, status = ?, updated_at = ?
          WHERE id = ?`,
    args: [
      data.title !== undefined ? data.title.trim() : existing.title,
      data.activity_date ?? existing.activity_date,
      data.start_time ?? existing.start_time,
      data.end_time ?? existing.end_time,
      data.quota !== undefined ? Number(data.quota) : existing.quota,
      data.status ?? existing.status,
      now,
      id,
    ],
  });

  const updated = await getScheduleById(id);
  if (!updated) throw new AppError('Jadwal tidak ditemukan.', 404);
  return updated;
}

export async function deleteScheduleRecord(id: string): Promise<void> {
  await ensureDbInitialized();
  const db = getTursoClient();
  await db.execute({ sql: `PRAGMA foreign_keys = ON`, args: [] });
  await db.execute({ sql: `DELETE FROM schedules WHERE id = ?`, args: [id] });
}

// --- REGISTRATIONS & QUEUE ---

export async function listRegistrations(filters: {
  parentId?: string;
  childId?: string;
  scheduleId?: string;
  search?: string;
}): Promise<Registration[]> {
  await ensureDbInitialized();
  const db = getTursoClient();

  const conditions: string[] = [];
  const args: (string | number)[] = [];

  if (filters.parentId) {
    conditions.push('c.parent_id = ?');
    args.push(filters.parentId);
  }
  if (filters.childId) {
    conditions.push('r.child_id = ?');
    args.push(filters.childId);
  }
  if (filters.scheduleId) {
    conditions.push('r.schedule_id = ?');
    args.push(filters.scheduleId);
  }
  if (filters.search && filters.search.trim() !== '') {
    const pattern = `%${filters.search.trim().toLowerCase()}%`;
    conditions.push(
      `(LOWER(c.full_name) LIKE ? OR LOWER(p.full_name) LIKE ? OR LOWER(c.kk_number) LIKE ? OR LOWER(r.queue_number) LIKE ?)`
    );
    args.push(pattern, pattern, pattern, pattern);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const sql = `${ENRICHED_REGISTRATION_SELECT} ${whereClause} ORDER BY r.created_at DESC`;

  const res = await db.execute({ sql, args });
  return res.rows.map(mapEnrichedRegistration);
}

export async function getRegistrationById(id: string): Promise<Registration | null> {
  await ensureDbInitialized();
  const db = getTursoClient();

  const res = await db.execute({
    sql: `${ENRICHED_REGISTRATION_SELECT} WHERE r.id = ? LIMIT 1`,
    args: [id],
  });

  return res.rows.length > 0 ? mapEnrichedRegistration(res.rows[0]) : null;
}

export async function createRegistrationWithQueue(
  childId: string,
  scheduleId: string
): Promise<Registration> {
  await ensureDbInitialized();
  const db = getTursoClient();

  const tx = await db.transaction('write');
  let committed = false;

  try {
    const schedRes = await tx.execute({
      sql: `SELECT id, quota, activity_date, status FROM schedules WHERE id = ? LIMIT 1`,
      args: [scheduleId],
    });

    if (schedRes.rows.length === 0) {
      throw new AppError('Jadwal Posyandu tidak ditemukan.', 404);
    }

    const schedRow = schedRes.rows[0];
    const quota = Number(schedRow.quota);
    const activityDate = String(schedRow.activity_date);
    const schedStatus = String(schedRow.status);

    if (schedStatus !== 'Open') {
      throw new AppError('Pendaftaran untuk jadwal ini telah ditutup.', 400);
    }

    if (!isRegistrationAllowed(activityDate)) {
      throw new AppError('Pendaftaran hanya dapat dilakukan SEBELUM hari H Posyandu.', 400);
    }

    const dupRes = await tx.execute({
      sql: `SELECT id FROM registrations WHERE child_id = ? AND schedule_id = ? AND status != 'Cancelled' LIMIT 1`,
      args: [childId, scheduleId],
    });

    if (dupRes.rows.length > 0) {
      throw new AppError('Anak ini sudah memiliki pendaftaran aktif untuk jadwal Posyandu yang sama.', 409);
    }

    const countRes = await tx.execute({
      sql: `SELECT COUNT(*) AS cnt FROM registrations WHERE schedule_id = ? AND status != 'Cancelled'`,
      args: [scheduleId],
    });
    const currentCount = Number(countRes.rows[0]?.cnt ?? 0);

    if (currentCount >= quota) {
      await tx.execute({
        sql: `UPDATE schedules SET status = 'Closed', updated_at = ? WHERE id = ?`,
        args: [new Date().toISOString(), scheduleId],
      });
      await tx.commit();
      committed = true;
      throw new AppError('Kuota pendaftaran untuk jadwal ini sudah penuh.', 400);
    }

    // Generate next sequential queue number starting from A001 for this schedule
    const queueRes = await tx.execute({
      sql: `SELECT queue_number FROM registrations WHERE schedule_id = ?`,
      args: [scheduleId],
    });

    let maxNum = 0;
    for (const row of queueRes.rows) {
      const qNum = String(row.queue_number ?? '');
      const match = qNum.match(/A(\d+)/);
      if (match && match[1]) {
        const parsed = parseInt(match[1], 10);
        if (parsed > maxNum) maxNum = parsed;
      }
    }

    const nextQueueNumber = `A${String(maxNum + 1).padStart(3, '0')}`;
    const regId = randomUUID();
    const now = new Date().toISOString();

    await tx.execute({
      sql: `INSERT INTO registrations (id, child_id, schedule_id, queue_number, status, created_at, updated_at)
            VALUES (?, ?, ?, ?, 'Waiting', ?, ?)`,
      args: [regId, childId, scheduleId, nextQueueNumber, now, now],
    });

    if (currentCount + 1 >= quota) {
      await tx.execute({
        sql: `UPDATE schedules SET status = 'Closed', updated_at = ? WHERE id = ?`,
        args: [now, scheduleId],
      });
    }

    await tx.commit();
    committed = true;

    const created = await getRegistrationById(regId);
    if (!created) throw new AppError('Gagal memuat tiket pendaftaran.', 500);
    return created;
  } catch (err) {
    if (!committed) {
      try {
        await tx.rollback();
      } catch {
        // Ignore rollback errors
      }
    }
    throw err;
  }
}

export async function updateRegistrationStatusRecord(
  id: string,
  status: QueueStatus
): Promise<Registration> {
  await ensureDbInitialized();
  const db = getTursoClient();

  const existing = await getRegistrationById(id);
  if (!existing) throw new AppError('Pendaftaran tidak ditemukan.', 404);

  const now = new Date().toISOString();
  await db.execute({
    sql: `UPDATE registrations SET status = ?, updated_at = ? WHERE id = ?`,
    args: [status, now, id],
  });

  const updated = await getRegistrationById(id);
  if (!updated) throw new AppError('Pendaftaran tidak ditemukan.', 404);
  return updated;
}

// --- OPERATIONAL STATS ---

export async function getOperationalStatsRecord(): Promise<OperationalStats> {
  await ensureDbInitialized();
  const db = getTursoClient();

  const today = new Date().toISOString().split('T')[0];

  const [childrenRes, regsRes, schedRes] = await Promise.all([
    db.execute(`SELECT COUNT(*) AS cnt FROM children`),
    db.execute({
      sql: `
        SELECT
          COUNT(*) AS total,
          SUM(CASE WHEN substr(created_at, 1, 10) = ? THEN 1 ELSE 0 END) AS today_cnt,
          SUM(CASE WHEN status = 'Waiting' THEN 1 ELSE 0 END) AS waiting_cnt,
          SUM(CASE WHEN status = 'Completed' THEN 1 ELSE 0 END) AS completed_cnt,
          SUM(CASE WHEN status = 'Cancelled' THEN 1 ELSE 0 END) AS cancelled_cnt
        FROM registrations
      `,
      args: [today],
    }),
    db.execute({
      sql: `SELECT COUNT(*) AS cnt FROM schedules WHERE activity_date >= ?`,
      args: [today],
    }),
  ]);

  const regRow = regsRes.rows[0];
  return {
    totalParticipants: Number(childrenRes.rows[0]?.cnt ?? 0),
    totalRegistrations: Number(regRow?.total ?? 0),
    upcomingSchedulesCount: Number(schedRes.rows[0]?.cnt ?? 0),
    todayRegistrationsCount: Number(regRow?.today_cnt ?? 0),
    waitingCount: Number(regRow?.waiting_cnt ?? 0),
    completedCount: Number(regRow?.completed_cnt ?? 0),
    cancelledCount: Number(regRow?.cancelled_cnt ?? 0),
  };
}


// --- PARTICIPANTS (SIDIPAKE) ---

function mapParticipant(row: Row): Participant {
  return {
    id: String(row.id),
    nik: String(row.nik),
    full_name: String(row.full_name),
    category: String(row.category) as ParticipantCategory,
    gender: String(row.gender) as Gender,
    birth_date: String(row.birth_date),
    phone: String(row.phone ?? ''),
    address: String(row.address ?? ''),
    rt: String(row.rt ?? '001'),
    rw: String(row.rw ?? '001'),
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  };
}

function mapExamination(row: Row): Examination {
  const participant: Participant = {
    id: String(row.participant_id),
    nik: String(row.p_nik),
    full_name: String(row.p_full_name),
    category: String(row.p_category) as ParticipantCategory,
    gender: String(row.p_gender) as Gender,
    birth_date: String(row.p_birth_date),
    phone: String(row.p_phone ?? ''),
    address: String(row.p_address ?? ''),
    rt: String(row.p_rt ?? '001'),
    rw: String(row.p_rw ?? '001'),
    created_at: String(row.p_created_at),
    updated_at: String(row.p_updated_at),
  };

  return {
    id: String(row.id),
    participant_id: String(row.participant_id),
    exam_date: String(row.exam_date),
    weight_kg: row.weight_kg !== null && row.weight_kg !== undefined ? Number(row.weight_kg) : null,
    height_cm: row.height_cm !== null && row.height_cm !== undefined ? Number(row.height_cm) : null,
    blood_pressure: String(row.blood_pressure ?? ''),
    temperature_c:
      row.temperature_c !== null && row.temperature_c !== undefined
        ? Number(row.temperature_c)
        : null,
    clinical_notes: String(row.clinical_notes ?? ''),
    complaints: String(row.complaints ?? ''),
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
    participant,
  };
}

export async function listParticipants(filters?: {
  category?: string;
  search?: string;
}): Promise<Participant[]> {
  await ensureDbInitialized();
  const db = getTursoClient();

  const conditions: string[] = [];
  const args: string[] = [];

  if (filters?.category && filters.category !== 'all') {
    conditions.push('category = ?');
    args.push(filters.category);
  }
  if (filters?.search && filters.search.trim() !== '') {
    const q = `%${filters.search.trim().toLowerCase()}%`;
    conditions.push('(LOWER(full_name) LIKE ? OR LOWER(nik) LIKE ?)');
    args.push(q, q);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const res = await db.execute({
    sql: `SELECT * FROM participants ${whereClause} ORDER BY created_at DESC`,
    args,
  });

  return res.rows.map(mapParticipant);
}

export async function createParticipantRecord(data: {
  nik: string;
  full_name: string;
  category: ParticipantCategory;
  gender: Gender;
  birth_date: string;
  phone?: string;
  address?: string;
  rt?: string;
  rw?: string;
}): Promise<Participant> {
  await ensureDbInitialized();
  const db = getTursoClient();

  const dup = await db.execute({
    sql: `SELECT id FROM participants WHERE nik = ? LIMIT 1`,
    args: [data.nik.trim()],
  });
  if (dup.rows.length > 0) {
    throw new AppError('NIK peserta sudah terdaftar.', 409);
  }

  const id = randomUUID();
  const now = new Date().toISOString();
  await db.execute({
    sql: `INSERT INTO participants (id, nik, full_name, category, gender, birth_date, phone, address, rt, rw, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [
      id,
      data.nik.trim(),
      data.full_name.trim(),
      data.category,
      data.gender,
      data.birth_date,
      (data.phone ?? '').trim(),
      (data.address ?? '').trim(),
      (data.rt ?? '001').trim(),
      (data.rw ?? '001').trim(),
      now,
      now,
    ],
  });

  const res = await db.execute({ sql: `SELECT * FROM participants WHERE id = ? LIMIT 1`, args: [id] });
  return mapParticipant(res.rows[0]);
}

export async function updateParticipantRecord(
  id: string,
  data: Partial<{
    nik: string;
    full_name: string;
    category: ParticipantCategory;
    gender: Gender;
    birth_date: string;
    phone: string;
    address: string;
    rt: string;
    rw: string;
  }>
): Promise<Participant> {
  await ensureDbInitialized();
  const db = getTursoClient();

  const existingRes = await db.execute({
    sql: `SELECT * FROM participants WHERE id = ? LIMIT 1`,
    args: [id],
  });
  if (existingRes.rows.length === 0) {
    throw new AppError('Data peserta tidak ditemukan.', 404);
  }
  const existing = mapParticipant(existingRes.rows[0]);
  const now = new Date().toISOString();

  await db.execute({
    sql: `UPDATE participants
          SET nik = ?, full_name = ?, category = ?, gender = ?, birth_date = ?, phone = ?, address = ?, rt = ?, rw = ?, updated_at = ?
          WHERE id = ?`,
    args: [
      data.nik !== undefined ? data.nik.trim() : existing.nik,
      data.full_name !== undefined ? data.full_name.trim() : existing.full_name,
      data.category ?? existing.category,
      data.gender ?? existing.gender,
      data.birth_date ?? existing.birth_date,
      data.phone !== undefined ? data.phone.trim() : existing.phone,
      data.address !== undefined ? data.address.trim() : existing.address,
      data.rt !== undefined ? data.rt.trim() : existing.rt,
      data.rw !== undefined ? data.rw.trim() : existing.rw,
      now,
      id,
    ],
  });

  const updatedRes = await db.execute({
    sql: `SELECT * FROM participants WHERE id = ? LIMIT 1`,
    args: [id],
  });
  return mapParticipant(updatedRes.rows[0]);
}

export async function deleteParticipantRecord(id: string): Promise<void> {
  await ensureDbInitialized();
  const db = getTursoClient();
  await db.execute({ sql: `PRAGMA foreign_keys = ON`, args: [] });
  await db.execute({ sql: `DELETE FROM participants WHERE id = ?`, args: [id] });
}

// --- EXAMINATIONS (SIDIPAKE) ---

export async function listExaminations(filters?: {
  category?: string;
  month?: string;
  year?: string;
}): Promise<Examination[]> {
  await ensureDbInitialized();
  const db = getTursoClient();

  const conditions: string[] = [];
  const args: string[] = [];

  if (filters?.category && filters.category !== 'all') {
    conditions.push('p.category = ?');
    args.push(filters.category);
  }
  if (filters?.year && filters.year !== 'all') {
    conditions.push("substr(e.exam_date, 1, 4) = ?");
    args.push(filters.year);
  }
  if (filters?.month && filters.month !== 'all') {
    conditions.push("substr(e.exam_date, 6, 2) = ?");
    args.push(filters.month.padStart(2, '0'));
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const res = await db.execute({
    sql: `SELECT e.*,
            p.nik AS p_nik, p.full_name AS p_full_name, p.category AS p_category,
            p.gender AS p_gender, p.birth_date AS p_birth_date, p.phone AS p_phone,
            p.address AS p_address, p.rt AS p_rt, p.rw AS p_rw,
            p.created_at AS p_created_at, p.updated_at AS p_updated_at
          FROM examinations e
          JOIN participants p ON p.id = e.participant_id
          ${whereClause}
          ORDER BY e.exam_date DESC, e.created_at DESC`,
    args,
  });

  return res.rows.map(mapExamination);
}

export async function createExaminationRecord(data: {
  participant_id: string;
  exam_date: string;
  weight_kg?: number | null;
  height_cm?: number | null;
  blood_pressure?: string;
  temperature_c?: number | null;
  clinical_notes?: string;
  complaints?: string;
}): Promise<Examination> {
  await ensureDbInitialized();
  const db = getTursoClient();

  const id = randomUUID();
  const now = new Date().toISOString();

  await db.execute({
    sql: `INSERT INTO examinations (id, participant_id, exam_date, weight_kg, height_cm, blood_pressure, temperature_c, clinical_notes, complaints, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [
      id,
      data.participant_id,
      data.exam_date,
      data.weight_kg ?? null,
      data.height_cm ?? null,
      (data.blood_pressure ?? '').trim(),
      data.temperature_c ?? null,
      (data.clinical_notes ?? '').trim(),
      (data.complaints ?? '-').trim() || '-',
      now,
      now,
    ],
  });

  const res = await db.execute({
    sql: `SELECT e.*,
            p.nik AS p_nik, p.full_name AS p_full_name, p.category AS p_category,
            p.gender AS p_gender, p.birth_date AS p_birth_date, p.phone AS p_phone,
            p.address AS p_address, p.rt AS p_rt, p.rw AS p_rw,
            p.created_at AS p_created_at, p.updated_at AS p_updated_at
          FROM examinations e
          JOIN participants p ON p.id = e.participant_id
          WHERE e.id = ? LIMIT 1`,
    args: [id],
  });
  return mapExamination(res.rows[0]);
}

export async function deleteExaminationRecord(id: string): Promise<void> {
  await ensureDbInitialized();
  const db = getTursoClient();
  await db.execute({ sql: `DELETE FROM examinations WHERE id = ?`, args: [id] });
}

// --- SETTINGS (SIDIPAKE) ---

export async function getPosyanduSettings(): Promise<PosyanduSettings> {
  await ensureDbInitialized();
  const db = getTursoClient();
  const res = await db.execute(`SELECT key, value FROM settings`);
  const map: Record<string, string> = {};
  for (const row of res.rows) {
    map[String(row.key)] = String(row.value);
  }
  return {
    app_name: map.app_name || 'SIDIPAKE',
    app_subtitle: map.app_subtitle || 'Sistem Digital Posyandu Kecubung',
    kelurahan: map.kelurahan || 'Kel. Karang Tengah',
  };
}

export async function updatePosyanduSettings(
  data: Partial<PosyanduSettings>
): Promise<PosyanduSettings> {
  await ensureDbInitialized();
  const db = getTursoClient();

  const entries: Array<[string, string]> = [];
  if (data.app_name !== undefined) entries.push(['app_name', data.app_name.trim()]);
  if (data.app_subtitle !== undefined) entries.push(['app_subtitle', data.app_subtitle.trim()]);
  if (data.kelurahan !== undefined) entries.push(['kelurahan', data.kelurahan.trim()]);

  if (entries.length > 0) {
    await db.batch(
      entries.map(([key, value]) => ({
        sql: `INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
        args: [key, value],
      })),
      'write'
    );
  }

  return getPosyanduSettings();
}

export async function updateExaminationRecord(
  id: string,
  data: Partial<{
    exam_date: string;
    weight_kg: number | null;
    height_cm: number | null;
    blood_pressure: string;
    temperature_c: number | null;
    clinical_notes: string;
    complaints: string;
  }>
): Promise<Examination> {
  await ensureDbInitialized();
  const db = getTursoClient();

  const existingRes = await db.execute({
    sql: `SELECT * FROM examinations WHERE id = ? LIMIT 1`,
    args: [id],
  });
  if (existingRes.rows.length === 0) {
    throw new AppError('Data pemeriksaan tidak ditemukan.', 404);
  }
  const existing = existingRes.rows[0];
  const now = new Date().toISOString();

  await db.execute({
    sql: `UPDATE examinations
          SET exam_date = ?, weight_kg = ?, height_cm = ?, blood_pressure = ?, temperature_c = ?, clinical_notes = ?, complaints = ?, updated_at = ?
          WHERE id = ?`,
    args: [
      data.exam_date ?? String(existing.exam_date),
      data.weight_kg !== undefined
        ? data.weight_kg
        : existing.weight_kg !== null
        ? Number(existing.weight_kg)
        : null,
      data.height_cm !== undefined
        ? data.height_cm
        : existing.height_cm !== null
        ? Number(existing.height_cm)
        : null,
      data.blood_pressure !== undefined
        ? data.blood_pressure.trim()
        : String(existing.blood_pressure ?? ''),
      data.temperature_c !== undefined
        ? data.temperature_c
        : existing.temperature_c !== null
        ? Number(existing.temperature_c)
        : null,
      data.clinical_notes !== undefined
        ? data.clinical_notes.trim()
        : String(existing.clinical_notes ?? ''),
      data.complaints !== undefined
        ? data.complaints.trim() || '-'
        : String(existing.complaints ?? '-'),
      now,
      id,
    ],
  });

  const res = await db.execute({
    sql: `SELECT e.*,
            p.nik AS p_nik, p.full_name AS p_full_name, p.category AS p_category,
            p.gender AS p_gender, p.birth_date AS p_birth_date, p.phone AS p_phone,
            p.address AS p_address, p.rt AS p_rt, p.rw AS p_rw,
            p.created_at AS p_created_at, p.updated_at AS p_updated_at
          FROM examinations e
          JOIN participants p ON p.id = e.participant_id
          WHERE e.id = ? LIMIT 1`,
    args: [id],
  });
  return mapExamination(res.rows[0]);
}
