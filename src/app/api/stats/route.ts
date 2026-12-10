import { NextResponse } from 'next/server';
import { getOperationalStatsRecord } from '@/lib/turso/repository';
import { handleApiError, requireAuth } from '@/lib/auth/api-guard';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await requireAuth('operational');
    const stats = await getOperationalStatsRecord();
    return NextResponse.json({ stats });
  } catch (err) {
    return handleApiError(err);
  }
}
