'use client';

import React, { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { dataService } from '@/services/dataService';
import { ParticipantCategory } from '@/types';
import {
  Baby,
  FileSpreadsheet,
  FileText,
  Filter,
  HeartPulse,
  Printer,
  RotateCcw,
  Search,
  Activity,
  Users,
} from 'lucide-react';

const MONTHS = [
  { value: 'all', label: 'Semua Bulan' },
  { value: '01', label: 'Januari' },
  { value: '02', label: 'Februari' },
  { value: '03', label: 'Maret' },
  { value: '04', label: 'April' },
  { value: '05', label: 'Mei' },
  { value: '06', label: 'Juni' },
  { value: '07', label: 'Juli' },
  { value: '08', label: 'Agustus' },
  { value: '09', label: 'September' },
  { value: '10', label: 'Oktober' },
  { value: '11', label: 'November' },
  { value: '12', label: 'Desember' },
];

const CATEGORY_BADGE: Record<ParticipantCategory, string> = {
  'Ibu Hamil': 'bg-pink-500/20 text-pink-400 border border-pink-500/30',
  Remaja: 'bg-sky-500/20 text-sky-400 border border-sky-500/30',
  Lansia: 'bg-amber-500/20 text-amber-400 border border-amber-500/30',
  Balita: 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30',
};

function formatShortDate(isoDate: string): string {
  if (!isoDate) return '-';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export default function LaporanPemeriksaanPage() {
  const [subReport, setSubReport] = useState('all');
  const [category, setCategory] = useState('all');
  const [month, setMonth] = useState('08');
  const [year, setYear] = useState('2026');

  const [appliedFilters, setAppliedFilters] = useState({
    category: 'all',
    month: '08',
    year: '2026',
  });

  const { data: participants = [] } = useQuery({
    queryKey: ['participants'],
    queryFn: () => dataService.getParticipants(),
  });

  const { data: examinations = [], isFetching } = useQuery({
    queryKey: ['examinations', appliedFilters],
    queryFn: () => dataService.getExaminations(appliedFilters),
  });

  const counts = useMemo(() => {
    return {
      total: participants.length,
      balita: participants.filter(p => p.category === 'Balita').length,
      ibuHamil: participants.filter(p => p.category === 'Ibu Hamil').length,
      remaja: participants.filter(p => p.category === 'Remaja').length,
      lansia: participants.filter(p => p.category === 'Lansia').length,
    };
  }, [participants]);

  const handleApply = () => {
    setAppliedFilters({ category, month, year });
  };

  const handleReset = () => {
    setSubReport('all');
    setCategory('all');
    setMonth('all');
    setYear('all');
    setAppliedFilters({ category: 'all', month: 'all', year: 'all' });
  };

  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  return (
    <div className="space-y-5">
      {/* Print-only Official Header */}
      <div className="hidden print:block border-b-2 border-slate-900 pb-3 mb-4 text-slate-900">
        <h1 className="text-lg font-bold uppercase">Laporan Pemeriksaan Posyandu — SIDIPAKE</h1>
        <p className="text-xs">Dicetak pada: {new Date().toLocaleDateString('id-ID')}</p>
      </div>

      {/* Subtitle */}
      <p className="text-xs text-slate-400 print:hidden">
        Laporan data peserta, hasil pengukuran balita, imunisasi, Vitamin A, PMT, dan pemeriksaan kehamilan
      </p>

      {/* Filter & Parameter Laporan Posyandu */}
      <div className="rounded-2xl bg-[#111b2e] border border-slate-800/90 p-5 space-y-4 shadow-lg print:hidden">
        <div className="flex items-center gap-2 text-sm font-bold text-white">
          <Filter className="h-4 w-4 text-sky-400" />
          Filter &amp; Parameter Laporan Posyandu
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-[11px] font-medium text-slate-400 mb-1.5">
              Jenis Sub-Laporan
            </label>
            <select
              value={subReport}
              onChange={e => setSubReport(e.target.value)}
              className="w-full h-10 rounded-xl bg-[#0b1322] border border-slate-700/80 px-3 text-xs text-slate-100 focus:outline-none focus:border-sky-500"
            >
              <option value="all">Laporan Pemeriksaan (Semua Peserta)</option>
              <option value="pengukuran">Laporan Pengukuran &amp; Gizi</option>
              <option value="kehamilan">Laporan Pemeriksaan Kehamilan</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-slate-400 mb-1.5">
              Filter Kategori
            </label>
            <select
              value={category}
              onChange={e => setCategory(e.target.value)}
              className="w-full h-10 rounded-xl bg-[#0b1322] border border-slate-700/80 px-3 text-xs text-slate-100 focus:outline-none focus:border-sky-500"
            >
              <option value="all">Semua Kategori</option>
              <option value="Balita">Balita</option>
              <option value="Ibu Hamil">Ibu Hamil</option>
              <option value="Remaja">Remaja</option>
              <option value="Lansia">Lansia</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-slate-400 mb-1.5">
              Filter Bulan
            </label>
            <select
              value={month}
              onChange={e => setMonth(e.target.value)}
              className="w-full h-10 rounded-xl bg-[#0b1322] border border-slate-700/80 px-3 text-xs text-slate-100 focus:outline-none focus:border-sky-500"
            >
              {MONTHS.map(m => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-slate-400 mb-1.5">
              Filter Tahun
            </label>
            <select
              value={year}
              onChange={e => setYear(e.target.value)}
              className="w-full h-10 rounded-xl bg-[#0b1322] border border-slate-700/80 px-3 text-xs text-slate-100 focus:outline-none focus:border-sky-500"
            >
              <option value="all">Semua Tahun</option>
              <option value="2026">2026</option>
              <option value="2025">2025</option>
              <option value="2027">2027</option>
            </select>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleApply}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition-colors shadow-md shadow-sky-600/20"
            >
              <Search className="h-3.5 w-3.5" /> Tampilkan Laporan
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset Filter
            </button>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold transition-colors"
            >
              <Printer className="h-3.5 w-3.5" /> Print / Cetak
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-colors shadow-md shadow-rose-600/20"
            >
              <FileText className="h-3.5 w-3.5" /> Export PDF
            </button>
          </div>
        </div>
      </div>

      {/* 5 Summary Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <div className="rounded-2xl bg-[#111b2e] border border-slate-800/90 p-4 flex items-center gap-3.5">
          <div className="h-10 w-10 rounded-xl bg-sky-500/15 text-sky-400 flex items-center justify-center shrink-0">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <div className="text-[11px] text-slate-400">Total Peserta</div>
            <div className="text-xl font-black text-white">{counts.total}</div>
          </div>
        </div>

        <div className="rounded-2xl bg-[#111b2e] border border-slate-800/90 p-4 flex items-center gap-3.5">
          <div className="h-10 w-10 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center shrink-0">
            <Baby className="h-5 w-5" />
          </div>
          <div>
            <div className="text-[11px] text-slate-400">Balita</div>
            <div className="text-xl font-black text-emerald-400">{counts.balita}</div>
          </div>
        </div>

        <div className="rounded-2xl bg-[#111b2e] border border-slate-800/90 p-4 flex items-center gap-3.5">
          <div className="h-10 w-10 rounded-xl bg-pink-500/15 text-pink-400 flex items-center justify-center shrink-0">
            <HeartPulse className="h-5 w-5" />
          </div>
          <div>
            <div className="text-[11px] text-slate-400">Ibu Hamil</div>
            <div className="text-xl font-black text-pink-400">{counts.ibuHamil}</div>
          </div>
        </div>

        <div className="rounded-2xl bg-[#111b2e] border border-slate-800/90 p-4 flex items-center gap-3.5">
          <div className="h-10 w-10 rounded-xl bg-cyan-500/15 text-cyan-400 flex items-center justify-center shrink-0">
            <Activity className="h-5 w-5" />
          </div>
          <div>
            <div className="text-[11px] text-slate-400">Remaja</div>
            <div className="text-xl font-black text-cyan-400">{counts.remaja}</div>
          </div>
        </div>

        <div className="rounded-2xl bg-[#111b2e] border border-slate-800/90 p-4 flex items-center gap-3.5 col-span-2 sm:col-span-1">
          <div className="h-10 w-10 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center shrink-0">
            <Activity className="h-5 w-5" />
          </div>
          <div>
            <div className="text-[11px] text-slate-400">Lansia</div>
            <div className="text-xl font-black text-amber-400">{counts.lansia}</div>
          </div>
        </div>
      </div>

      {/* Report Data Table */}
      <div className="rounded-2xl bg-[#111b2e] border border-slate-800/90 overflow-hidden shadow-lg">
        <div className="px-5 py-4 border-b border-slate-800/80 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <FileSpreadsheet className="h-4 w-4 text-sky-400" />
            Tampilan Data Laporan: Laporan Pemeriksaan (Semua Peserta)
          </div>
          {isFetching && (
            <span className="text-[11px] text-sky-400">Memuat data...</span>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800/80 text-[10px] font-bold uppercase tracking-wider text-slate-400 bg-[#0d1526]">
                <th className="py-3 px-4">NO</th>
                <th className="py-3 px-4">NAMA PESERTA</th>
                <th className="py-3 px-4">NIK</th>
                <th className="py-3 px-4">KATEGORI</th>
                <th className="py-3 px-4">TANGGAL</th>
                <th className="py-3 px-4">BB / TB</th>
                <th className="py-3 px-4">TD / SUHU</th>
                <th className="py-3 px-4">KETERANGAN KLINIS</th>
                <th className="py-3 px-4">CATATAN / KELUHAN</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-xs">
              {examinations.length > 0 ? (
                examinations.map((exam, idx) => {
                  const p = exam.participant;
                  const bbTb =
                    exam.weight_kg && exam.height_cm
                      ? `${exam.weight_kg} kg / ${exam.height_cm} cm`
                      : exam.weight_kg
                      ? `${exam.weight_kg} kg`
                      : '-';
                  const tdSuhu =
                    exam.blood_pressure && exam.temperature_c
                      ? `${exam.blood_pressure} (${exam.temperature_c}°C)`
                      : exam.blood_pressure || (exam.temperature_c ? `${exam.temperature_c}°C` : '-');

                  return (
                    <tr key={exam.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="py-3.5 px-4 text-slate-400">{idx + 1}</td>
                      <td className="py-3.5 px-4 font-bold text-white">
                        {p?.full_name || '-'}
                      </td>
                      <td className="py-3.5 px-4 text-slate-400 font-mono text-[11px]">
                        {p?.nik || '-'}
                      </td>
                      <td className="py-3.5 px-4">
                        {p?.category && (
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                              CATEGORY_BADGE[p.category]
                            }`}
                          >
                            {p.category}
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-slate-300">
                        {formatShortDate(exam.exam_date)}
                      </td>
                      <td className="py-3.5 px-4 text-slate-200 font-medium">{bbTb}</td>
                      <td className="py-3.5 px-4 text-slate-200">{tdSuhu}</td>
                      <td className="py-3.5 px-4 text-slate-300">
                        {exam.clinical_notes || '-'}
                      </td>
                      <td className="py-3.5 px-4 text-slate-400">
                        {exam.complaints || '-'}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-slate-500 text-xs italic">
                    Tidak ada data pemeriksaan yang sesuai dengan filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
