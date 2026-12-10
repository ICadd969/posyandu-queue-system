'use client';

import React from 'react';
import Link from 'next/link';
import { FileText, Printer } from 'lucide-react';

export default function ExportPdfPage() {
  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  return (
    <div className="max-w-xl space-y-5">
      <div>
        <h1 className="text-xl font-black text-white flex items-center gap-2">
          <FileText className="h-5 w-5 text-rose-400" /> Export PDF &amp; Cetak Laporan
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Cetak atau simpan laporan pemeriksaan Posyandu dalam format PDF.
        </p>
      </div>

      <div className="rounded-2xl bg-[#111b2e] border border-slate-800/90 p-6 space-y-4">
        <p className="text-xs text-slate-300 leading-relaxed">
          Untuk mencetak atau mengekspor data pemeriksaan yang sudah difilter (berdasarkan kategori,
          bulan, dan tahun), silakan buka halaman <strong>Laporan Pemeriksaan</strong> lalu klik tombol{' '}
          <strong>Export PDF</strong> atau <strong>Print / Cetak</strong>.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Link
            href="/operational/laporan"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition-colors"
          >
            <FileText className="h-4 w-4" /> Buka Laporan Pemeriksaan
          </Link>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-colors"
          >
            <Printer className="h-4 w-4" /> Cetak Halaman Ini
          </button>
        </div>
      </div>
    </div>
  );
}
