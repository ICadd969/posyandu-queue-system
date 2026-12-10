'use client';

import React, { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { dataService } from '@/services/dataService';
import { exportReportPdf, getReportColumnsAndRows } from '@/lib/pdf/exportReportPdf';
import { ParticipantCategory } from '@/types';
import {
  Activity,
  Baby,
  FileSpreadsheet,
  FileText,
  Filter,
  HeartPulse,
  Printer,
  RotateCcw,
  Search,
  Users,
} from 'lucide-react';

const SUB_REPORTS = [
  { value: 'all', label: 'Laporan Pemeriksaan (Semua Peserta)' },
  { value: 'balita', label: 'Laporan Pemeriksaan Balita' },
  { value: 'kehamilan', label: 'Laporan Pemeriksaan Kehamilan (Ibu Hamil)' },
  { value: 'imunisasi', label: 'Laporan Imunisasi Balita' },
  { value: 'vitamin_a', label: 'Laporan Vitamin A' },
  { value: 'pmt', label: 'Laporan PMT Balita' },
  { value: 'Remaja', label: 'Laporan Kesehatan Remaja' },
  { value: 'Lansia', label: 'Laporan Kesehatan Lansia' },
];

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

export default function LaporanPemeriksaanPage() {
  const [subReport, setSubReport] = useState('all');
  const [category, setCategory] = useState('all');
  const [month, setMonth] = useState('08');
  const [year, setYear] = useState('2026');

  const [appliedFilters, setAppliedFilters] = useState({
    subReport: 'all',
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
    queryFn: () =>
      dataService.getExaminations({
        category: appliedFilters.category,
        month: appliedFilters.month,
        year: appliedFilters.year,
      }),
  });

  const counts = useMemo(() => {
    return {
      totalParticipants: participants.length,
      totalExaminations: examinations.length,
      balita: participants.filter(p => p.category === 'Balita').length,
      ibuHamil: participants.filter(p => p.category === 'Ibu Hamil').length,
      remaja: participants.filter(p => p.category === 'Remaja').length,
      lansia: participants.filter(p => p.category === 'Lansia').length,
    };
  }, [participants, examinations]);

  const monthLabel =
    MONTHS.find(m => m.value === appliedFilters.month)?.label || 'Semua Bulan';
  const subReportLabel =
    SUB_REPORTS.find(s => s.value === appliedFilters.subReport)?.label ||
    'Laporan Pemeriksaan (Semua Peserta)';

  const { head: tableHead, body: tableBody } = useMemo(
    () =>
      getReportColumnsAndRows(
        examinations,
        appliedFilters.subReport,
        appliedFilters.category
      ),
    [examinations, appliedFilters.subReport, appliedFilters.category]
  );

  const handleApply = () => {
    let effectiveCategory = category;
    if (subReport === 'balita' || subReport === 'imunisasi' || subReport === 'vitamin_a' || subReport === 'pmt') {
      effectiveCategory = 'Balita';
      setCategory('Balita');
    } else if (subReport === 'kehamilan') {
      effectiveCategory = 'Ibu Hamil';
      setCategory('Ibu Hamil');
    } else if (subReport === 'Remaja' || subReport === 'Lansia') {
      effectiveCategory = subReport;
      setCategory(subReport);
    }
    setAppliedFilters({ subReport, category: effectiveCategory, month, year });
  };

  const handleReset = () => {
    setSubReport('all');
    setCategory('all');
    setMonth('all');
    setYear('all');
    setAppliedFilters({ subReport: 'all', category: 'all', month: 'all', year: 'all' });
  };

  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  const handleExportPdf = () => {
    exportReportPdf({
      examinations,
      subReportLabel,
      subReportKey: appliedFilters.subReport,
      category: appliedFilters.category,
      monthLabel,
      year: appliedFilters.year,
      counts,
    });
  };

  const todayFormatted = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="space-y-5">
      {/* ================= PRINT-ONLY FORMAL A4 DOCUMENT ================= */}
      <div className="hidden print:block bg-white text-black font-sans">
        {/* Header */}
        <div className="text-center pb-3 border-b-2 border-teal-600">
          <h1 className="text-lg font-bold text-blue-700 tracking-wide">
            POSYANDU KECUBUNG RW.07
          </h1>
          <p className="text-xs text-slate-700">
            Kelurahan Karang Tengah, Kecamatan Karang Tengah, Kota Tangerang
          </p>
        </div>

        {/* Title & Period */}
        <div className="text-center my-4">
          <h2 className="text-base font-bold text-black uppercase">LAPORAN POSYANDU</h2>
          <p className="text-xs text-black mt-1">
            Periode: BULAN {monthLabel.toUpperCase()}{' '}
            {appliedFilters.year === 'all' ? 'SEMUA TAHUN' : appliedFilters.year} | Kategori:{' '}
            {appliedFilters.category === 'all' ? 'Semua Kategori' : appliedFilters.category} | Jenis:{' '}
            {subReportLabel}
          </p>
        </div>

        {/* Summary */}
        <div className="border border-slate-300 bg-slate-50 rounded px-3 py-2 mb-4 text-[11px] text-center text-black">
          Total Peserta: <strong>{counts.totalParticipants}</strong> &nbsp;|&nbsp; Total Pemeriksaan:{' '}
          <strong>{counts.totalExaminations}</strong> &nbsp;|&nbsp; Balita:{' '}
          <strong>{counts.balita}</strong> &nbsp;|&nbsp; Ibu Hamil:{' '}
          <strong>{counts.ibuHamil}</strong> &nbsp;|&nbsp; Remaja:{' '}
          <strong>{counts.remaja}</strong> &nbsp;|&nbsp; Lansia:{' '}
          <strong>{counts.lansia}</strong>
        </div>

        {/* Formal Table */}
        <table className="w-full border-collapse border border-slate-400 text-[10px] text-black">
          <thead>
            <tr className="bg-teal-600 text-white">
              {tableHead.map(col => (
                <th key={col} className="border border-slate-400 px-2 py-1.5 text-left font-bold">
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {tableBody.length > 0 ? (
              tableBody.map((row, idx) => (
                <tr key={idx} className={idx % 2 === 1 ? 'bg-slate-50' : 'bg-white'}>
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="border border-slate-400 px-2 py-1.5">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={tableHead.length}
                  className="border border-slate-400 px-2 py-4 text-center italic"
                >
                  Tidak ada data pemeriksaan pada periode/filter ini.
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {/* Signature Block */}
        <div className="mt-10 flex justify-end">
          <div className="w-60 text-xs text-black">
            <p>Tangerang, {todayFormatted}</p>
            <p>Operator Posyandu Kecubung</p>
            <div className="h-16" />
            <p>( __________________________ )</p>
            <p className="font-bold mt-1">Operator Posyandu</p>
          </div>
        </div>
      </div>

      {/* ================= SCREEN DASHBOARD UI ================= */}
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
              onChange={e => {
                const val = e.target.value;
                setSubReport(val);
                let nextCat = category;
                if (val === 'balita' || val === 'imunisasi' || val === 'vitamin_a' || val === 'pmt') {
                  nextCat = 'Balita';
                } else if (val === 'kehamilan') {
                  nextCat = 'Ibu Hamil';
                } else if (val === 'Remaja' || val === 'Lansia') {
                  nextCat = val;
                } else if (val === 'all') {
                  nextCat = 'all';
                }
                setCategory(nextCat);
                setAppliedFilters({ subReport: val, category: nextCat, month, year });
              }}
              className="w-full h-10 rounded-xl bg-[#0b1322] border border-slate-700/80 px-3 text-xs text-slate-100 focus:outline-none focus:border-sky-500"
            >
              {SUB_REPORTS.map(s => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-slate-400 mb-1.5">
              Filter Kategori
            </label>
            <select
              value={category}
              onChange={e => {
                const val = e.target.value;
                setCategory(val);
                setAppliedFilters(prev => ({ ...prev, category: val }));
              }}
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
              onChange={e => {
                const val = e.target.value;
                setMonth(val);
                setAppliedFilters(prev => ({ ...prev, month: val }));
              }}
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
              onChange={e => {
                const val = e.target.value;
                setYear(val);
                setAppliedFilters(prev => ({ ...prev, year: val }));
              }}
              className="w-full h-10 rounded-xl bg-[#0b1322] border border-slate-700/80 px-3 text-xs text-slate-100 focus:outline-none focus:border-sky-500"
            >
              <option value="all">Semua Tahun</option>
              <option value="2026">2026</option>
              <option value="2025">2025</option>
              <option value="2027">2027</option>
            </select>
          </div>
        </div>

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
              onClick={handleExportPdf}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-colors shadow-md shadow-rose-600/20"
            >
              <FileText className="h-3.5 w-3.5" /> Export PDF
            </button>
          </div>
        </div>
      </div>

      {/* 5 Summary Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 print:hidden">
        <div className="rounded-2xl bg-[#111b2e] border border-slate-800/90 p-4 flex items-center gap-3.5">
          <div className="h-10 w-10 rounded-xl bg-sky-500/15 text-sky-400 flex items-center justify-center shrink-0">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <div className="text-[11px] text-slate-400">Total Peserta</div>
            <div className="text-xl font-black text-white">{counts.totalParticipants}</div>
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

      {/* Screen Data Table */}
      <div className="rounded-2xl bg-[#111b2e] border border-slate-800/90 overflow-hidden shadow-lg print:hidden">
        <div className="px-5 py-4 border-b border-slate-800/80 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <FileSpreadsheet className="h-4 w-4 text-sky-400" />
            Tampilan Data Laporan: {subReportLabel}
          </div>
          {isFetching && <span className="text-[11px] text-sky-400">Memuat data...</span>}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800/80 text-[10px] font-bold uppercase tracking-wider text-slate-400 bg-[#0d1526]">
                {tableHead.map(col => (
                  <th key={col} className="py-3 px-4">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-xs">
              {tableBody.length > 0 ? (
                tableBody.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-800/30 transition-colors">
                    {row.map((cell, cIdx) => {
                      const isCategoryCol = tableHead[cIdx] === 'Kategori';
                      const cat = cell as ParticipantCategory;
                      return (
                        <td
                          key={cIdx}
                          className={`py-3.5 px-4 ${
                            cIdx === 1 ? 'font-bold text-white' : 'text-slate-300'
                          }`}
                        >
                          {isCategoryCol && CATEGORY_BADGE[cat] ? (
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold ${CATEGORY_BADGE[cat]}`}
                            >
                              {cell}
                            </span>
                          ) : (
                            cell
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={tableHead.length}
                    className="py-10 text-center text-slate-500 text-xs italic"
                  >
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
