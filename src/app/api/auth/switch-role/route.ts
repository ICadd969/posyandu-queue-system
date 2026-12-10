import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { AppError, getDemoProfileByRole } from '@/lib/turso/repository';
import { setSessionCookie } from '@/lib/auth/session';
import { handleApiError } from '@/lib/auth/api-guard';

const switchRoleSchema = z.object({
  role: z.enum(['client', 'operational']),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = switchRoleSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError('Role tidak valid.', 400);
    }

    const user = await getDemoProfileByRole(parsed.data.role);
    setSessionCookie(user.id, user.role);

    return NextResponse.json({ user });
  } catch (err) {
    return handleApiError(err);
  }
}
