import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  AppError,
  getRegistrationById,
  updateRegistrationStatusRecord,
} from '@/lib/turso/repository';
import { handleApiError, requireAuth } from '@/lib/auth/api-guard';

const updateStatusSchema = z.object({
  status: z.enum(['Waiting', 'Completed', 'Cancelled']),
});

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { profile } = await requireAuth();
    const registration = await getRegistrationById(params.id);
    if (!registration) {
      throw new AppError('Pendaftaran tidak ditemukan.', 404);
    }

    if (profile.role !== 'operational' && registration.child?.parent_id !== profile.id) {
      throw new AppError('Anda tidak memiliki izin melihat pendaftaran ini.', 403);
    }

    return NextResponse.json({ registration });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { profile } = await requireAuth();
    const existing = await getRegistrationById(params.id);
    if (!existing) {
      throw new AppError('Pendaftaran tidak ditemukan.', 404);
    }

    if (profile.role !== 'operational' && existing.child?.parent_id !== profile.id) {
      throw new AppError('Anda tidak memiliki izin mengubah pendaftaran ini.', 403);
    }

    const body = await request.json();
    const parsed = updateStatusSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError('Status antrian tidak valid.', 400);
    }

    if (profile.role !== 'operational' && parsed.data.status !== 'Cancelled') {
      throw new AppError('Orang tua hanya dapat membatalkan pendaftaran.', 403);
    }

    const registration = await updateRegistrationStatusRecord(params.id, parsed.data.status);
    return NextResponse.json({ registration });
  } catch (err) {
    return handleApiError(err);
  }
}
