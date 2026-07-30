import { Child, OperationalStats, Profile, QueueStatus, Registration, Schedule } from '@/types';
import { calculateAge, isRegistrationAllowed } from '@/lib/utils';
import { INITIAL_CHILDREN, INITIAL_PROFILES, INITIAL_REGISTRATIONS, INITIAL_SCHEDULES } from '@/lib/supabase/mock-data';

const STORAGE_KEYS = {
  PROFILES: 'posyandu_profiles_v1',
  CHILDREN: 'posyandu_children_v1',
  SCHEDULES: 'posyandu_schedules_v1',
  REGISTRATIONS: 'posyandu_registrations_v1',
  CURRENT_USER: 'posyandu_current_user_v1',
};

// Helper for local storage persistence
function getStorage<T>(key: string, initial: T): T {
  if (typeof window === 'undefined') return initial;
  try {
    const item = localStorage.getItem(key);
    if (!item) {
      localStorage.setItem(key, JSON.stringify(initial));
      return initial;
    }
    return JSON.parse(item);
  } catch {
    return initial;
  }
}

function setStorage<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error('Failed to set localStorage', e);
  }
}

class DataService {
  // --- AUTH & PROFILE ---
  getCurrentProfile(): Profile {
    const user = getStorage<Profile>(STORAGE_KEYS.CURRENT_USER, INITIAL_PROFILES[1]); // Default to parent
    return user;
  }

  setCurrentUserRole(role: 'client' | 'operational') {
    const target = role === 'operational' ? INITIAL_PROFILES[0] : INITIAL_PROFILES[1];
    setStorage(STORAGE_KEYS.CURRENT_USER, target);
    return target;
  }

  getProfiles(): Profile[] {
    return getStorage<Profile[]>(STORAGE_KEYS.PROFILES, INITIAL_PROFILES);
  }

  getProfile(id: string): Profile | undefined {
    return this.getProfiles().find(p => p.id === id);
  }

  updateProfile(id: string, data: Partial<Profile>): Profile {
    const profiles = this.getProfiles();
    const index = profiles.findIndex(p => p.id === id);
    if (index === -1) throw new Error('Profil tidak ditemukan');

    const updated = { ...profiles[index], ...data, updated_at: new Date().toISOString() };
    profiles[index] = updated;
    setStorage(STORAGE_KEYS.PROFILES, profiles);

    // Update current user if it's the same
    const current = this.getCurrentProfile();
    if (current.id === id) {
      setStorage(STORAGE_KEYS.CURRENT_USER, updated);
    }
    return updated;
  }

  // --- CHILDREN MANAGEMENT ---
  getChildren(parentId?: string): Child[] {
    let children = getStorage<Child[]>(STORAGE_KEYS.CHILDREN, INITIAL_CHILDREN);
    if (parentId) {
      children = children.filter(c => c.parent_id === parentId);
    }

    const profiles = this.getProfiles();
    return children.map(c => {
      const parent = profiles.find(p => p.id === c.parent_id);
      return {
        ...c,
        parent_name: parent?.full_name || 'Orang Tua',
        age: calculateAge(c.birth_date),
      };
    });
  }

  getChild(id: string): Child | undefined {
    return this.getChildren().find(c => c.id === id);
  }

  createChild(data: Omit<Child, 'id' | 'created_at' | 'updated_at'>): Child {
    const children = getStorage<Child[]>(STORAGE_KEYS.CHILDREN, INITIAL_CHILDREN);
    const newChild: Child = {
      ...data,
      id: `child-${Date.now()}`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    children.push(newChild);
    setStorage(STORAGE_KEYS.CHILDREN, children);

    return {
      ...newChild,
      age: calculateAge(newChild.birth_date),
    };
  }

  updateChild(id: string, data: Partial<Child>): Child {
    const children = getStorage<Child[]>(STORAGE_KEYS.CHILDREN, INITIAL_CHILDREN);
    const index = children.findIndex(c => c.id === id);
    if (index === -1) throw new Error('Data anak tidak ditemukan');

    const updated = { ...children[index], ...data, updated_at: new Date().toISOString() };
    children[index] = updated;
    setStorage(STORAGE_KEYS.CHILDREN, children);

    return {
      ...updated,
      age: calculateAge(updated.birth_date),
    };
  }

  deleteChild(id: string): void {
    const children = getStorage<Child[]>(STORAGE_KEYS.CHILDREN, INITIAL_CHILDREN);
    const filtered = children.filter(c => c.id !== id);
    setStorage(STORAGE_KEYS.CHILDREN, filtered);
  }

  // --- SCHEDULES MANAGEMENT ---
  getSchedules(): Schedule[] {
    const schedules = getStorage<Schedule[]>(STORAGE_KEYS.SCHEDULES, INITIAL_SCHEDULES);
    const registrations = getStorage<Registration[]>(STORAGE_KEYS.REGISTRATIONS, INITIAL_REGISTRATIONS);

    return schedules.map(s => {
      const registered = registrations.filter(r => r.schedule_id === s.id && r.status !== 'Cancelled').length;
      return {
        ...s,
        total_registered: registered,
        remaining_quota: Math.max(0, s.quota - registered),
      };
    });
  }

  getSchedule(id: string): Schedule | undefined {
    return this.getSchedules().find(s => s.id === id);
  }

  createSchedule(data: Omit<Schedule, 'id' | 'created_at' | 'updated_at'>): Schedule {
    const schedules = getStorage<Schedule[]>(STORAGE_KEYS.SCHEDULES, INITIAL_SCHEDULES);
    const newSchedule: Schedule = {
      ...data,
      id: `sched-${Date.now()}`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    schedules.push(newSchedule);
    setStorage(STORAGE_KEYS.SCHEDULES, schedules);
    return newSchedule;
  }

  updateSchedule(id: string, data: Partial<Schedule>): Schedule {
    const schedules = getStorage<Schedule[]>(STORAGE_KEYS.SCHEDULES, INITIAL_SCHEDULES);
    const index = schedules.findIndex(s => s.id === id);
    if (index === -1) throw new Error('Jadwal tidak ditemukan');

    const updated = { ...schedules[index], ...data, updated_at: new Date().toISOString() };
    schedules[index] = updated;
    setStorage(STORAGE_KEYS.SCHEDULES, schedules);
    return updated;
  }

  deleteSchedule(id: string): void {
    const schedules = getStorage<Schedule[]>(STORAGE_KEYS.SCHEDULES, INITIAL_SCHEDULES);
    const filtered = schedules.filter(s => s.id !== id);
    setStorage(STORAGE_KEYS.SCHEDULES, filtered);
  }

  // --- AUTOMATIC QUEUE GENERATION & REGISTRATIONS ---

  /**
   * Generates sequential queue number (A001, A002...) for a schedule.
   * Resets per schedule.
   */
  generateQueueNumber(scheduleId: string): string {
    const registrations = getStorage<Registration[]>(STORAGE_KEYS.REGISTRATIONS, INITIAL_REGISTRATIONS);
    const scheduleRegs = registrations.filter(r => r.schedule_id === scheduleId);

    let maxNum = 0;
    scheduleRegs.forEach(r => {
      const match = r.queue_number.match(/A(\d+)/);
      if (match && match[1]) {
        const num = parseInt(match[1], 10);
        if (num > maxNum) maxNum = num;
      }
    });

    const nextNum = maxNum + 1;
    return `A${String(nextNum).padStart(3, '0')}`;
  }

  /**
   * Register child for Posyandu schedule.
   * Enforces strictly:
   * 1. Registration is ONLY available BEFORE Posyandu day.
   * 2. Schedule must be Open.
   * 3. Quota must not be full.
   * 4. Child cannot have duplicate active registration for the same schedule.
   */
  createRegistration(childId: string, scheduleId: string): Registration {
    const schedule = this.getSchedule(scheduleId);
    if (!schedule) throw new Error('Jadwal Posyandu tidak ditemukan.');

    if (schedule.status !== 'Open') {
      throw new Error('Pendaftaran untuk jadwal ini telah ditutup.');
    }

    if (!isRegistrationAllowed(schedule.activity_date)) {
      throw new Error('Pendaftaran hanya dapat dilakukan SEBELUM hari H Posyandu.');
    }

    if ((schedule.total_registered || 0) >= schedule.quota) {
      throw new Error('Kuota pendaftaran untuk jadwal ini sudah penuh.');
    }

    const registrations = getStorage<Registration[]>(STORAGE_KEYS.REGISTRATIONS, INITIAL_REGISTRATIONS);
    const existing = registrations.find(
      r => r.child_id === childId && r.schedule_id === scheduleId && r.status !== 'Cancelled'
    );

    if (existing) {
      throw new Error('Anak ini sudah memiliki pendaftaran aktif untuk jadwal Posyandu yang sama.');
    }

    const queueNumber = this.generateQueueNumber(scheduleId);

    const newRegistration: Registration = {
      id: `reg-${Date.now()}`,
      child_id: childId,
      schedule_id: scheduleId,
      queue_number: queueNumber,
      status: 'Waiting',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    registrations.push(newRegistration);
    setStorage(STORAGE_KEYS.REGISTRATIONS, registrations);

    // Auto close schedule if quota now reached
    if ((schedule.total_registered || 0) + 1 >= schedule.quota) {
      this.updateSchedule(scheduleId, { status: 'Closed' });
    }

    return this.getRegistration(newRegistration.id)!;
  }

  getRegistrations(childId?: string, scheduleId?: string, search?: string): Registration[] {
    let registrations = getStorage<Registration[]>(STORAGE_KEYS.REGISTRATIONS, INITIAL_REGISTRATIONS);

    if (childId) {
      registrations = registrations.filter(r => r.child_id === childId);
    }
    if (scheduleId) {
      registrations = registrations.filter(r => r.schedule_id === scheduleId);
    }

    const children = this.getChildren();
    const schedules = this.getSchedules();
    const profiles = this.getProfiles();

    let enriched = registrations.map(r => {
      const child = children.find(c => c.id === r.child_id);
      const schedule = schedules.find(s => s.id === r.schedule_id);
      const parent = child ? profiles.find(p => p.id === child.parent_id) : undefined;

      return {
        ...r,
        child,
        schedule,
        parent,
      };
    });

    if (search && search.trim() !== '') {
      const q = search.toLowerCase().trim();
      enriched = enriched.filter(r => {
        const childName = r.child?.full_name.toLowerCase() || '';
        const parentName = r.parent?.full_name.toLowerCase() || '';
        const kkNumber = r.child?.kk_number.toLowerCase() || '';
        const queueNum = r.queue_number.toLowerCase() || '';

        return (
          childName.includes(q) ||
          parentName.includes(q) ||
          kkNumber.includes(q) ||
          queueNum.includes(q)
        );
      });
    }

    // Sort newest first
    return enriched.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  getRegistration(id: string): Registration | undefined {
    return this.getRegistrations().find(r => r.id === id);
  }

  updateRegistrationStatus(id: string, status: QueueStatus): Registration {
    const registrations = getStorage<Registration[]>(STORAGE_KEYS.REGISTRATIONS, INITIAL_REGISTRATIONS);
    const index = registrations.findIndex(r => r.id === id);
    if (index === -1) throw new Error('Pendaftaran tidak ditemukan.');

    registrations[index] = {
      ...registrations[index],
      status,
      updated_at: new Date().toISOString(),
    };

    setStorage(STORAGE_KEYS.REGISTRATIONS, registrations);
    return this.getRegistration(id)!;
  }

  // --- OPERATIONAL STATS ---
  getOperationalStats(): OperationalStats {
    const children = this.getChildren();
    const registrations = this.getRegistrations();
    const schedules = this.getSchedules();

    const today = new Date().toISOString().split('T')[0];
    const upcomingSchedules = schedules.filter(s => s.activity_date >= today);
    const todayRegistrations = registrations.filter(r => r.created_at.startsWith(today));

    const waiting = registrations.filter(r => r.status === 'Waiting').length;
    const completed = registrations.filter(r => r.status === 'Completed').length;
    const cancelled = registrations.filter(r => r.status === 'Cancelled').length;

    return {
      totalParticipants: children.length,
      totalRegistrations: registrations.length,
      upcomingSchedulesCount: upcomingSchedules.length,
      todayRegistrationsCount: todayRegistrations.length,
      waitingCount: waiting,
      completedCount: completed,
      cancelledCount: cancelled,
    };
  }
}

export const dataService = new DataService();
