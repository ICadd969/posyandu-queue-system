import { Child, Profile, Registration, Schedule } from '@/types';

export const INITIAL_PROFILES: Profile[] = [
  {
    id: 'op-101',
    role: 'operational',
    full_name: 'Siti Rahmawati, S.Kep (Bidan Posyandu)',
    phone: '081298765432',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'parent-202',
    role: 'client',
    full_name: 'Ibu Budi Utami',
    phone: '081234567890',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'parent-203',
    role: 'client',
    full_name: 'Bapak Ahmad Subagja',
    phone: '085711223344',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

export const INITIAL_CHILDREN: Child[] = [
  {
    id: 'child-301',
    parent_id: 'parent-202',
    full_name: 'Ananda Rizky Pratama',
    gender: 'Laki-laki',
    birth_date: '2024-03-15',
    kk_number: '3201012345670001',
    rt: '003',
    rw: '005',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'child-302',
    parent_id: 'parent-202',
    full_name: 'Siti Aisyah Putri',
    gender: 'Perempuan',
    birth_date: '2025-09-10',
    kk_number: '3201012345670001',
    rt: '003',
    rw: '005',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'child-303',
    parent_id: 'parent-203',
    full_name: 'Muhammad Farhan',
    gender: 'Laki-laki',
    birth_date: '2023-11-20',
    kk_number: '3201019876540002',
    rt: '001',
    rw: '002',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

// Helper to compute date offset
function getOffsetDate(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

export const INITIAL_SCHEDULES: Schedule[] = [
  {
    id: 'sched-401',
    title: 'Posyandu Balita Melati - Agustus 2026',
    activity_date: getOffsetDate(10), // 10 days in future
    start_time: '08:00:00',
    end_time: '11:30:00',
    quota: 30,
    status: 'Open',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'sched-402',
    title: 'Posyandu Imunisasi & Gizi Mawar - September 2026',
    activity_date: getOffsetDate(35), // 35 days in future
    start_time: '08:30:00',
    end_time: '12:00:00',
    quota: 50,
    status: 'Open',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'sched-403',
    title: 'Posyandu Melati - Juli 2026',
    activity_date: getOffsetDate(-15), // Past date
    start_time: '08:00:00',
    end_time: '11:00:00',
    quota: 25,
    status: 'Closed',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

export const INITIAL_REGISTRATIONS: Registration[] = [
  {
    id: 'reg-501',
    child_id: 'child-301',
    schedule_id: 'sched-401',
    queue_number: 'A001',
    status: 'Waiting',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'reg-502',
    child_id: 'child-303',
    schedule_id: 'sched-401',
    queue_number: 'A002',
    status: 'Waiting',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];
