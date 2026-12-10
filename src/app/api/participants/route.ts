import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  AppError,
  createParticipantRecord,
  listParticipants,
} from '@/lib/turso/repository';
import { handleApiError, requireAuth } from '@/lib/auth/api-guard';

export const dynamic = 'force-dynamic';

const createParticipantSchema = z.object({
  nik: z.string().min(8, 'NIK minimal 8 digit').max(20),
  full_name: z.string().min(2, 'Nama peserta minimal 2 karakter'),
  category: z.enum(['Balita', 'Ibu Hamil', 'Remaja', 'Lansia']),
  gender: z.enum(['Laki-laki', 'Perempuan']),
  birth_date: z.string().min(1, 'Tanggal lahir wajib diisi'),
  phone: z.string().optional(),
  address: z.string().optional(),
  rt: z.string().optional(),
  rw: z.string().optional(),
});

export async function GET(request: NextRequest) {
  try {
    await requireAuth();
    const category = request.nextUrl.searchParams.get('category') || undefined;
    const search = request.nextUrl.searchParams.get('search') || undefined;
    const participants = await listParticipants({ category, search });
    return NextResponse.json({ participants });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAuth('operational');
    const body = await request.json();
    const parsed = createParticipantSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError(parsed.error.errors[0]?.message || 'Data peserta tidak valid.', 400);
    }

    const participant = await createParticipantRecord(parsed.data);
    return NextResponse.json({ participant }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
