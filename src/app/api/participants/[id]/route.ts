import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  AppError,
  deleteParticipantRecord,
  updateParticipantRecord,
} from '@/lib/turso/repository';
import { handleApiError, requireAuth } from '@/lib/auth/api-guard';

const updateParticipantSchema = z.object({
  nik: z.string().min(8).max(20).optional(),
  full_name: z.string().min(2).optional(),
  category: z.enum(['Balita', 'Ibu Hamil', 'Remaja', 'Lansia']).optional(),
  gender: z.enum(['Laki-laki', 'Perempuan']).optional(),
  birth_date: z.string().min(1).optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
  rt: z.string().optional(),
  rw: z.string().optional(),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requireAuth('operational');
    const body = await request.json();
    const parsed = updateParticipantSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError(parsed.error.errors[0]?.message || 'Data peserta tidak valid.', 400);
    }

    const participant = await updateParticipantRecord(params.id, parsed.data);
    return NextResponse.json({ participant });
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
    await deleteParticipantRecord(params.id);
    return NextResponse.json({ success: true });
  } catch (err) {
    return handleApiError(err);
  }
}
