import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  AppError,
  createRegistrationWithQueue,
  getChildById,
  listRegistrations,
} from '@/lib/turso/repository';
import { handleApiError, requireAuth } from '@/lib/auth/api-guard';

export const dynamic = 'force-dynamic';

const createRegistrationSchema = z.object({
  child_id: z.string().min(1, 'Anak wajib dipilih'),
  schedule_id: z.string().min(1, 'Jadwal wajib dipilih'),
});

export async function GET(request: NextRequest) {
  try {
    const { profile } = await requireAuth();
    const childId = request.nextUrl.searchParams.get('childId') || undefined;
    const scheduleId = request.nextUrl.searchParams.get('scheduleId') || undefined;
    const search = request.nextUrl.searchParams.get('search') || undefined;

    const registrations = await listRegistrations({
      parentId: profile.role === 'operational' ? undefined : profile.id,
      childId,
      scheduleId,
      search,
    });

    return NextResponse.json({ registrations });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: NextRequest) {
  try {
    const { profile } = await requireAuth();
    const body = await request.json();
    const parsed = createRegistrationSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError(parsed.error.errors[0]?.message || 'Data pendaftaran tidak valid.', 400);
    }

    const child = await getChildById(parsed.data.child_id);
    if (!child) {
      throw new AppError('Data anak tidak ditemukan.', 404);
    }

    if (profile.role !== 'operational' && child.parent_id !== profile.id) {
      throw new AppError('Anda tidak memiliki izin mendaftarkan anak ini.', 403);
    }

    const registration = await createRegistrationWithQueue(
      parsed.data.child_id,
      parsed.data.schedule_id
    );

    return NextResponse.json({ registration }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
