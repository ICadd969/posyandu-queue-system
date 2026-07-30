import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { AgeResult } from '@/types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Calculates child age in years and months dynamically from birth date.
 * Does NOT store redundant calculated age values in database.
 */
export function calculateAge(birthDateInput: string | Date): AgeResult {
  const birthDate = typeof birthDateInput === 'string' ? new Date(birthDateInput) : birthDateInput;
  const today = new Date();

  if (isNaN(birthDate.getTime())) {
    return { years: 0, months: 0, formatted: '0 Bulan' };
  }

  let years = today.getFullYear() - birthDate.getFullYear();
  let months = today.getMonth() - birthDate.getMonth();

  if (today.getDate() < birthDate.getDate()) {
    months -= 1;
  }

  if (months < 0) {
    years -= 1;
    months += 12;
  }

  if (years < 0) {
    return { years: 0, months: 0, formatted: '0 Bulan' };
  }

  let formatted = '';
  if (years > 0 && months > 0) {
    formatted = `${years} Tahun ${months} Bulan`;
  } else if (years > 0) {
    formatted = `${years} Tahun`;
  } else {
    formatted = `${months} Bulan`;
  }

  return { years, months, formatted };
}

/**
 * Checks if registration is allowed for a Posyandu schedule.
 * Business Rule: Registration is ONLY available BEFORE Posyandu day.
 * Users CANNOT register on or after Posyandu day.
 */
export function isRegistrationAllowed(activityDateString: string): boolean {
  const activityDate = new Date(activityDateString);
  activityDate.setHours(0, 0, 0, 0);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return activityDate.getTime() > today.getTime();
}

/**
 * Formats ISO date to Indonesian readable format (e.g. "10 Agustus 2026").
 */
export function formatDate(dateString: string): string {
  if (!dateString) return '-';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString;

  const months = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];

  return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
}

/**
 * Formats time string HH:mm:ss to HH:mm WIB.
 */
export function formatTime(timeString: string): string {
  if (!timeString) return '-';
  const parts = timeString.split(':');
  if (parts.length >= 2) {
    return `${parts[0]}:${parts[1]} WIB`;
  }
  return timeString;
}

export function getStatusBadgeVariant(status: string) {
  switch (status) {
    case 'Waiting':
      return 'bg-amber-100 text-amber-800 border-amber-300';
    case 'Completed':
      return 'bg-emerald-100 text-emerald-800 border-emerald-300';
    case 'Cancelled':
      return 'bg-rose-100 text-rose-800 border-rose-300';
    case 'Open':
      return 'bg-teal-100 text-teal-800 border-teal-300';
    case 'Closed':
      return 'bg-slate-100 text-slate-700 border-slate-300';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-300';
  }
}
