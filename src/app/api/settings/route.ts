import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  AppError,
  getPosyanduSettings,
  updatePosyanduSettings,
} from '@/lib/turso/repository';
import { handleApiError, requireAuth } from '@/lib/auth/api-guard';

export const dynamic = 'force-dynamic';

const updateSettingsSchema = z.object({
  app_name: z.string().min(2).optional(),
  app_subtitle: z.string().min(2).optional(),
  kelurahan: z.string().min(2).optional(),
});

export async function GET() {
  try {
    const settings = await getPosyanduSettings();
    return NextResponse.json({ settings });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    await requireAuth('operational');
    const body = await request.json();
    const parsed = updateSettingsSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError('Data pengaturan tidak valid.', 400);
    }

    const settings = await updatePosyanduSettings(parsed.data);
    return NextResponse.json({ settings });
  } catch (err) {
    return handleApiError(err);
  }
}
