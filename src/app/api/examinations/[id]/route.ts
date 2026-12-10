import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  AppError,
  deleteExaminationRecord,
  updateExaminationRecord,
} from '@/lib/turso/repository';
import { handleApiError, requireAuth } from '@/lib/auth/api-guard';

const updateExaminationSchema = z.object({
  exam_date: z.string().min(1).optional(),
  weight_kg: z.coerce.number().nullable().optional(),
  height_cm: z.coerce.number().nullable().optional(),
  blood_pressure: z.string().optional(),
  temperature_c: z.coerce.number().nullable().optional(),
  clinical_notes: z.string().optional(),
  complaints: z.string().optional(),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requireAuth('operational');
    const body = await request.json();
    const parsed = updateExaminationSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError(parsed.error.errors[0]?.message || 'Data pemeriksaan tidak valid.', 400);
    }

    const examination = await updateExaminationRecord(params.id, parsed.data);
    return NextResponse.json({ examination });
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
    await deleteExaminationRecord(params.id);
    return NextResponse.json({ success: true });
  } catch (err) {
    return handleApiError(err);
  }
}

