import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { AppError, createScheduleRecord, listSchedules } from '@/lib/turso/repository';
import { handleApiError, requireAuth } from '@/lib/auth/api-guard';

export const dynamic = 'force-dynamic';

const createScheduleSchema = z.object({
  title: z.string().min(5, 'Judul jadwal minimal 5 karakter'),
  activity_date: z.string().min(1, 'Tanggal kegiatan wajib diisi'),
  start_time: z.string().min(1, 'Jam mulai wajib diisi'),
  end_time: z.string().min(1, 'Jam selesai wajib diisi'),
  quota: z.coerce.number().int().min(1, 'Kuota minimal 1 peserta'),
  status: z.enum(['Open', 'Closed']).default('Open'),
});

export async function GET() {
  try {
    await requireAuth();
    const schedules = await listSchedules();
    return NextResponse.json({ schedules });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAuth('operational');
    const body = await request.json();
    const parsed = createScheduleSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError(parsed.error.errors[0]?.message || 'Data jadwal tidak valid.', 400);
    }

    const schedule = await createScheduleRecord(parsed.data);
    return NextResponse.json({ schedule }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
