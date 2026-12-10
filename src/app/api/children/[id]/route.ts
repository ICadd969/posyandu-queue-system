import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  AppError,
  deleteChildRecord,
  getChildById,
  updateChildRecord,
} from '@/lib/turso/repository';
import { handleApiError, requireAuth } from '@/lib/auth/api-guard';

const updateChildSchema = z.object({
  full_name: z.string().min(3, 'Nama lengkap minimal 3 karakter').optional(),
  gender: z.enum(['Laki-laki', 'Perempuan']).optional(),
  birth_date: z.string().min(1, 'Tanggal lahir wajib diisi').optional(),
  kk_number: z
    .string()
    .length(16, 'Nomor KK harus 16 digit')
    .regex(/^\d+$/, 'Nomor KK hanya boleh angka')
    .optional(),
  rt: z.string().min(1, 'RT wajib diisi').optional(),
  rw: z.string().min(1, 'RW wajib diisi').optional(),
});

async function authorizeChildAccess(childId: string) {
  const { profile } = await requireAuth();
  const child = await getChildById(childId);
  if (!child) {
    throw new AppError('Data anak tidak ditemukan.', 404);
  }
  if (profile.role !== 'operational' && child.parent_id !== profile.id) {
    throw new AppError('Anda tidak memiliki izin mengakses data anak ini.', 403);
  }
  return { profile, child };
}

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { child } = await authorizeChildAccess(params.id);
    return NextResponse.json({ child });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await authorizeChildAccess(params.id);
    const body = await request.json();
    const parsed = updateChildSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError(parsed.error.errors[0]?.message || 'Data anak tidak valid.', 400);
    }

    const child = await updateChildRecord(params.id, parsed.data);
    return NextResponse.json({ child });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await authorizeChildAccess(params.id);
    await deleteChildRecord(params.id);
    return NextResponse.json({ success: true });
  } catch (err) {
    return handleApiError(err);
  }
}
