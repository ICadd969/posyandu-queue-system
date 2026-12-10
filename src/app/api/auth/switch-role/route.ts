import { NextResponse } from 'next/server';

export async function POST() {
  return NextResponse.json(
    { error: 'Pengalihan role dinonaktifkan. Sistem khusus Operator Posyandu.' },
    { status: 403 }
  );
}
