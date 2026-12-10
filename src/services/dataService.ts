import {
  Child,
  OperationalStats,
  Profile,
  QueueStatus,
  Registration,
  Schedule,
  UserRole,
} from '@/types';

async function apiFetch<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {}),
    },
    credentials: 'same-origin',
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || 'Terjadi kesalahan pada server.');
  }
  return data as T;
}

class DataService {
  // --- AUTH & PROFILE ---
  async getCurrentProfile(): Promise<Profile | null> {
    const data = await apiFetch<{ user: Profile | null }>('/api/auth/me', {
      cache: 'no-store',
    });
    return data.user;
  }

  async login(email: string, password: string): Promise<Profile> {
    const data = await apiFetch<{ user: Profile }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    return data.user;
  }

  async register(payload: {
    full_name: string;
    phone: string;
    email: string;
    password: string;
  }): Promise<Profile> {
    const data = await apiFetch<{ user: Profile }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return data.user;
  }

  async logout(): Promise<void> {
    await apiFetch<{ success: boolean }>('/api/auth/logout', {
      method: 'POST',
    });
  }

  async setCurrentUserRole(role: UserRole): Promise<Profile> {
    const data = await apiFetch<{ user: Profile }>('/api/auth/switch-role', {
      method: 'POST',
      body: JSON.stringify({ role }),
    });
    return data.user;
  }

  async updateProfile(data: Partial<Profile>): Promise<Profile> {
    const res = await apiFetch<{ user: Profile }>('/api/profile', {
      method: 'PATCH',
      body: JSON.stringify({
        full_name: data.full_name,
        phone: data.phone,
      }),
    });
    return res.user;
  }

  // --- CHILDREN MANAGEMENT ---
  async getChildren(parentId?: string): Promise<Child[]> {
    const params = new URLSearchParams();
    if (parentId) params.set('parentId', parentId);
    const qs = params.toString();
    const data = await apiFetch<{ children: Child[] }>(`/api/children${qs ? `?${qs}` : ''}`, {
      cache: 'no-store',
    });
    return data.children;
  }

  async getChild(id: string): Promise<Child> {
    const data = await apiFetch<{ child: Child }>(`/api/children/${id}`, {
      cache: 'no-store',
    });
    return data.child;
  }

  async createChild(
    payload: Omit<Child, 'id' | 'created_at' | 'updated_at'>
  ): Promise<Child> {
    const data = await apiFetch<{ child: Child }>('/api/children', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return data.child;
  }

  async updateChild(id: string, payload: Partial<Child>): Promise<Child> {
    const data = await apiFetch<{ child: Child }>(`/api/children/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
    return data.child;
  }

  async deleteChild(id: string): Promise<void> {
    await apiFetch<{ success: boolean }>(`/api/children/${id}`, {
      method: 'DELETE',
    });
  }

  // --- SCHEDULES MANAGEMENT ---
  async getSchedules(): Promise<Schedule[]> {
    const data = await apiFetch<{ schedules: Schedule[] }>('/api/schedules', {
      cache: 'no-store',
    });
    return data.schedules;
  }

  async getSchedule(id: string): Promise<Schedule> {
    const data = await apiFetch<{ schedule: Schedule }>(`/api/schedules/${id}`, {
      cache: 'no-store',
    });
    return data.schedule;
  }

  async createSchedule(
    payload: Omit<Schedule, 'id' | 'created_at' | 'updated_at'>
  ): Promise<Schedule> {
    const data = await apiFetch<{ schedule: Schedule }>('/api/schedules', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return data.schedule;
  }

  async updateSchedule(id: string, payload: Partial<Schedule>): Promise<Schedule> {
    const data = await apiFetch<{ schedule: Schedule }>(`/api/schedules/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
    return data.schedule;
  }

  async deleteSchedule(id: string): Promise<void> {
    await apiFetch<{ success: boolean }>(`/api/schedules/${id}`, {
      method: 'DELETE',
    });
  }

  // --- REGISTRATIONS & QUEUE ---
  async createRegistration(childId: string, scheduleId: string): Promise<Registration> {
    const data = await apiFetch<{ registration: Registration }>('/api/registrations', {
      method: 'POST',
      body: JSON.stringify({
        child_id: childId,
        schedule_id: scheduleId,
      }),
    });
    return data.registration;
  }

  async getRegistrations(
    childId?: string,
    scheduleId?: string,
    search?: string
  ): Promise<Registration[]> {
    const params = new URLSearchParams();
    if (childId) params.set('childId', childId);
    if (scheduleId) params.set('scheduleId', scheduleId);
    if (search && search.trim() !== '') params.set('search', search.trim());

    const qs = params.toString();
    const data = await apiFetch<{ registrations: Registration[] }>(
      `/api/registrations${qs ? `?${qs}` : ''}`,
      { cache: 'no-store' }
    );
    return data.registrations;
  }

  async getRegistration(id: string): Promise<Registration> {
    const data = await apiFetch<{ registration: Registration }>(`/api/registrations/${id}`, {
      cache: 'no-store',
    });
    return data.registration;
  }

  async updateRegistrationStatus(id: string, status: QueueStatus): Promise<Registration> {
    const data = await apiFetch<{ registration: Registration }>(`/api/registrations/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    return data.registration;
  }

  // --- OPERATIONAL STATS ---
  async getOperationalStats(): Promise<OperationalStats> {
    const data = await apiFetch<{ stats: OperationalStats }>('/api/stats', {
      cache: 'no-store',
    });
    return data.stats;
  }
}

export const dataService = new DataService();
