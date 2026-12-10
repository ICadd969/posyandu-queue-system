import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  AppError,
  createExaminationRecord,
  listExaminations,
} from '@/lib/turso/repository';
import { handleApiError, requireAuth } from '@/lib/auth/api-guard';

export const dynamic = 'force-dynamic';

const createExaminationSchema = z.object({
  participant_id: z.string().min(1, 'Peserta wajib dipilih'),
  exam_date: z.string().min(1, 'Tanggal pemeriksaan wajib diisi'),
  weight_kg: z.coerce.number().nullable().optional(),
  height_cm: z.coerce.number().nullable().optional(),
  blood_pressure: z.string().optional(),
  temperature_c: z.coerce.number().nullable().optional(),
  clinical_notes: z.string().optional(),
  complaints: z.string().optional(),
});

export async function GET(request: NextRequest) {
  try {
    await requireAuth();
    const category = request.nextUrl.searchParams.get('category') || undefined;
    const month = request.nextUrl.searchParams.get('month') || undefined;
    const year = request.nextUrl.searchParams.get('year') || undefined;

    const examinations = await listExaminations({ category, month, year });
    return NextResponse.json({ examinations });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAuth('operational');
    const body = await request.json();
    const parsed = createExaminationSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError(parsed.error.errors[0]?.message || 'Data pemeriksaan tidak valid.', 400);
    }

    const examination = await createExaminationRecord(parsed.data);
    return NextResponse.json({ examination }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
