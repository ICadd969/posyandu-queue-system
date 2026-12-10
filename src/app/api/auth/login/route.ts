import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { authenticateUser, AppError } from '@/lib/turso/repository';
import { setSessionCookie } from '@/lib/auth/session';
import { handleApiError } from '@/lib/auth/api-guard';

const loginSchema = z.object({
  email: z.string().email('Format email tidak valid'),
  password: z.string().min(1, 'Kata sandi wajib diisi'),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError(parsed.error.errors[0]?.message || 'Data login tidak valid.', 400);
    }

    const user = await authenticateUser(parsed.data.email, parsed.data.password);
    if (user.role !== 'operational') {
      throw new AppError('Akses ditolak. Hanya Operator Posyandu yang dapat masuk.', 403);
    }
    setSessionCookie(user.id, user.role);

    return NextResponse.json({ user });
  } catch (err) {
    return handleApiError(err);
  }
}
