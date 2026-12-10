import { NextResponse } from 'next/server';
import { getSessionFromCookies, type SessionPayload } from '@/lib/auth/session';
import { AppError, getProfileById } from '@/lib/turso/repository';
import type { Profile, UserRole } from '@/types';

export async function requireAuth(requiredRole?: UserRole): Promise<{
  session: SessionPayload;
  profile: Profile;
}> {
  const session = getSessionFromCookies();
  if (!session) {
    throw new AppError('Silakan masuk terlebih dahulu.', 401);
  }

  const profile = await getProfileById(session.userId);
  if (!profile) {
    throw new AppError('Sesi pengguna tidak valid.', 401);
  }

  if (requiredRole && profile.role !== requiredRole) {
    throw new AppError('Anda tidak memiliki izin untuk aksi ini.', 403);
  }

  return { session, profile };
}

export function handleApiError(err: unknown) {
  if (err instanceof AppError) {
    return NextResponse.json({ error: err.message }, { status: err.status });
  }
  console.error('[API Error]', err);
  const message = err instanceof Error ? err.message : 'Terjadi kesalahan server.';
  return NextResponse.json({ error: message }, { status: 500 });
}
