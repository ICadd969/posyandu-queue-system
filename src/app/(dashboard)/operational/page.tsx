'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { dataService } from '@/services/dataService';
import {
  Activity,
  Baby,
  FileBarChart2,
  HeartPulse,
  Stethoscope,
  UserPlus,
  Users,
} from 'lucide-react';

export default function OperationalDashboardPage() {
  const { data: participants = [] } = useQuery({
    queryKey: ['participants'],
    queryFn: () => dataService.getParticipants(),
  });

  const { data: examinations = [] } = useQuery({
    queryKey: ['examinations', 'latest'],
    queryFn: () => dataService.getExaminations(),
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-white tracking-tight">Dashboard Posyandu</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Ringkasan peserta terdaftar dan hasil pemeriksaan kesehatan terkini.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/operational/pendaftaran"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition-colors"
          >
            <UserPlus className="h-3.5 w-3.5" /> Pendaftaran Peserta
          </Link>
          <Link
            href="/operational/pemeriksaan"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold transition-colors"
          >
            <Stethoscope className="h-3.5 w-3.5 text-sky-400" /> Input Pemeriksaan
          </Link>
          <Link
            href="/operational/laporan"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold transition-colors"
          >
            <FileBarChart2 className="h-3.5 w-3.5 text-sky-400" /> Laporan
          </Link>
        </div>
      </div>

      {/* 5 Stat Cards */}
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

      {/* Latest Examinations */}
      <div className="rounded-2xl bg-[#111b2e] border border-slate-800/90 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-800/80 flex items-center justify-between">
          <h2 className="text-sm font-bold text-white">Pemeriksaan Terkini</h2>
          <Link href="/operational/laporan" className="text-xs font-semibold text-sky-400 hover:underline">
            Lihat Semua Laporan →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800/80 text-[10px] font-bold uppercase tracking-wider text-slate-400 bg-[#0d1526]">
                <th className="py-3 px-4">Nama Peserta</th>
                <th className="py-3 px-4">Kategori</th>
                <th className="py-3 px-4">Tanggal</th>
                <th className="py-3 px-4">BB / TB</th>
                <th className="py-3 px-4">TD / Suhu</th>
                <th className="py-3 px-4">Keterangan Klinis</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-xs">
              {examinations.slice(0, 6).map(exam => (
                <tr key={exam.id} className="hover:bg-slate-800/30">
                  <td className="py-3 px-4 font-bold text-white">{exam.participant?.full_name}</td>
                  <td className="py-3 px-4 text-sky-400 font-semibold">{exam.participant?.category}</td>
                  <td className="py-3 px-4 text-slate-300">{exam.exam_date}</td>
                  <td className="py-3 px-4 text-slate-200">
                    {exam.weight_kg ? `${exam.weight_kg} kg` : '-'}
                    {exam.height_cm ? ` / ${exam.height_cm} cm` : ''}
                  </td>
                  <td className="py-3 px-4 text-slate-200">
                    {exam.blood_pressure || '-'}
                    {exam.temperature_c ? ` (${exam.temperature_c}°C)` : ''}
                  </td>
                  <td className="py-3 px-4 text-slate-300">{exam.clinical_notes || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
