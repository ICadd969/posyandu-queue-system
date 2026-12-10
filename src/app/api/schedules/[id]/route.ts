import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  AppError,
  deleteScheduleRecord,
  getScheduleById,
  updateScheduleRecord,
} from '@/lib/turso/repository';
import { handleApiError, requireAuth } from '@/lib/auth/api-guard';

const updateScheduleSchema = z.object({
  title: z.string().min(5, 'Judul jadwal minimal 5 karakter').optional(),
  activity_date: z.string().min(1).optional(),
  start_time: z.string().min(1).optional(),
  end_time: z.string().min(1).optional(),
  quota: z.coerce.number().int().min(1).optional(),
  status: z.enum(['Open', 'Closed']).optional(),
});

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requireAuth();
    const schedule = await getScheduleById(params.id);
    if (!schedule) {
      throw new AppError('Jadwal tidak ditemukan.', 404);
    }
    return NextResponse.json({ schedule });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requireAuth('operational');
    const body = await request.json();
    const parsed = updateScheduleSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError(parsed.error.errors[0]?.message || 'Data jadwal tidak valid.', 400);
    }

    const schedule = await updateScheduleRecord(params.id, parsed.data);
    return NextResponse.json({ schedule });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requireAuth('operational');
    const existing = await getScheduleById(params.id);
    if (!existing) {
      throw new AppError('Jadwal tidak ditemukan.', 404);
    }
    await deleteScheduleRecord(params.id);
    return NextResponse.json({ success: true });
  } catch (err) {
    return handleApiError(err);
  }
}
