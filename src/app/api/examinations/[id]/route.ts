import { NextRequest, NextResponse } from 'next/server';
import { deleteExaminationRecord } from '@/lib/turso/repository';
import { handleApiError, requireAuth } from '@/lib/auth/api-guard';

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
