import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { AppError, updateProfileById } from '@/lib/turso/repository';
import { handleApiError, requireAuth } from '@/lib/auth/api-guard';

const updateProfileSchema = z.object({
  full_name: z.string().min(2, 'Nama lengkap minimal 2 karakter').optional(),
  phone: z.string().min(6, 'Nomor telepon minimal 6 karakter').optional(),
});

export async function PATCH(request: NextRequest) {
  try {
    const { profile } = await requireAuth();
    const body = await request.json();
    const parsed = updateProfileSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError(parsed.error.errors[0]?.message || 'Data profil tidak valid.', 400);
    }

    const updated = await updateProfileById(profile.id, parsed.data);
    return NextResponse.json({ user: updated });
  } catch (err) {
    return handleApiError(err);
  }
}
