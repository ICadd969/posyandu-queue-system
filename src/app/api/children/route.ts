import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { AppError, createChildRecord, listChildren } from '@/lib/turso/repository';
import { handleApiError, requireAuth } from '@/lib/auth/api-guard';

export const dynamic = 'force-dynamic';

const createChildSchema = z.object({
  full_name: z.string().min(3, 'Nama lengkap minimal 3 karakter'),
  gender: z.enum(['Laki-laki', 'Perempuan']),
  birth_date: z.string().min(1, 'Tanggal lahir wajib diisi'),
  kk_number: z.string().length(16, 'Nomor KK harus 16 digit').regex(/^\d+$/, 'Nomor KK hanya boleh angka'),
  rt: z.string().min(1, 'RT wajib diisi'),
  rw: z.string().min(1, 'RW wajib diisi'),
  parent_id: z.string().optional(),
});

export async function GET(request: NextRequest) {
  try {
    const { profile } = await requireAuth();
    const requestedParentId = request.nextUrl.searchParams.get('parentId') || undefined;
    const parentId = profile.role === 'operational' ? requestedParentId : profile.id;

    const children = await listChildren(parentId);
    return NextResponse.json({ children });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: NextRequest) {
  try {
    const { profile } = await requireAuth();
    const body = await request.json();
    const parsed = createChildSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError(parsed.error.errors[0]?.message || 'Data anak tidak valid.', 400);
    }

    const parentId =
      profile.role === 'operational' && parsed.data.parent_id
        ? parsed.data.parent_id
        : profile.id;

    const child = await createChildRecord({
      ...parsed.data,
      parent_id: parentId,
    });

    return NextResponse.json({ child }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
