import { NextResponse } from 'next/server';
import { getSessionFromCookies } from '@/lib/auth/session';
import { getProfileById } from '@/lib/turso/repository';
import { ensureDbInitialized } from '@/lib/turso/init';
import { handleApiError } from '@/lib/auth/api-guard';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await ensureDbInitialized();
    const session = getSessionFromCookies();
    if (!session) {
      return NextResponse.json({ user: null });
    }

    const user = await getProfileById(session.userId);
    return NextResponse.json({ user });
  } catch (err) {
    return handleApiError(err);
  }
}
