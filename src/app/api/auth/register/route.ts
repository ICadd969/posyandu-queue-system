import { NextResponse } from 'next/server';

export async function POST() {
  return NextResponse.json(
    { error: 'Pendaftaran akun publik dinonaktifkan. Sistem khusus Operator Posyandu.' },
    { status: 403 }
  );
}
