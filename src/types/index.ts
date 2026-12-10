export type UserRole = 'client' | 'operational';

export type QueueStatus = 'Waiting' | 'Completed' | 'Cancelled';

export type ScheduleStatus = 'Open' | 'Closed';

export type Gender = 'Laki-laki' | 'Perempuan';

export interface Profile {
  id: string;
  email?: string;
  role: UserRole;
  full_name: string;
  phone: string;
  created_at: string;
  updated_at: string;
}

export interface Child {
  id: string;
  parent_id: string;
  full_name: string;
  gender: Gender;
  birth_date: string;
  kk_number: string;
  rt: string;
  rw: string;
  created_at: string;
  updated_at: string;
  // Dynamic fields
  parent_name?: string;
  age?: {
    years: number;
    months: number;
    formatted: string;
  };
}

export interface Schedule {
  id: string;
  title: string;
  activity_date: string;
  start_time: string;
  end_time: string;
  quota: number;
  status: ScheduleStatus;
  created_at: string;
  updated_at: string;
  // Computed fields
  total_registered?: number;
  remaining_quota?: number;
}

export interface Registration {
  id: string;
  child_id: string;
  schedule_id: string;
  queue_number: string;
  status: QueueStatus;
  created_at: string;
  updated_at: string;
  // Joined relations
  child?: Child;
  schedule?: Schedule;
  parent?: Profile;
}

export interface OperationalStats {
  totalParticipants: number;
  totalRegistrations: number;
  upcomingSchedulesCount: number;
  todayRegistrationsCount: number;
  waitingCount: number;
  completedCount: number;
  cancelledCount: number;
}

export interface AgeResult {
  years: number;
  months: number;
  formatted: string;
}
