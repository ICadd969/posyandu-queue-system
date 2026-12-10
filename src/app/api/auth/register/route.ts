import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { AppError, registerUser } from '@/lib/turso/repository';
import { setSessionCookie } from '@/lib/auth/session';
import { handleApiError } from '@/lib/auth/api-guard';

const registerSchema = z.object({
  full_name: z.string().min(2, 'Nama lengkap minimal 2 karakter'),
  phone: z.string().min(6, 'Nomor telepon tidak valid'),
  email: z.string().email('Format email tidak valid'),
  password: z.string().min(6, 'Kata sandi minimal 6 karakter'),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError(parsed.error.errors[0]?.message || 'Data pendaftaran tidak valid.', 400);
    }

    const user = await registerUser(parsed.data);
    setSessionCookie(user.id, user.role);

    return NextResponse.json({ user }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
