'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/features/auth/AuthProvider';
import { Button } from '@/components/ui/button';
import {
  Baby,
  CalendarCheck,
  CheckCircle2,
  Clock,
  HeartPulse,
  QrCode,
  ShieldCheck,
  Sparkles,
  Users,
  Zap,
} from 'lucide-react';

export default function LandingPage() {
  const { user, role, switchRole } = useAuth();
  const router = useRouter();

  const handleDemoClient = async () => {
    await switchRole('client');
    router.push('/client');
  };

  const handleDemoOperational = async () => {
    await switchRole('operational');
    router.push('/operational');
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-teal-50/50 via-white to-slate-50">
      {/* Top Bar */}
      <header className="w-full border-b border-slate-200/80 bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-600 text-white shadow-md shadow-teal-600/20">
              <HeartPulse className="h-6 w-6" />
            </div>
            <div>
              <span className="text-lg font-extrabold tracking-tight text-slate-900">POSYANDU</span>
              <span className="ml-1 text-xs font-bold text-teal-600 uppercase tracking-widest block -mt-1">Digital Queue</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="outline" className="hidden sm:inline-flex">
                Masuk / Login
              </Button>
            </Link>
            <Link href="/register">
              <Button className="bg-teal-600 hover:bg-teal-700">Daftar Akun Baru</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20 flex flex-col items-center text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-teal-100/80 text-teal-800 text-xs font-bold mb-6 border border-teal-200 animate-pulse-slow">
          <Sparkles className="h-4 w-4 text-teal-600" /> Solusi Administrasi Modern Posyandu Balita
        </div>

        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-tight max-w-4xl">
          Pendaftaran Praktis & Antrian Digital <span className="text-teal-600">Tanpa Antri Berjam-jam</span>
        </h1>

        <p className="mt-6 text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed">
          Platform digital Posyandu yang memudahkan Orang Tua mendaftarkan anak dari rumah sebelum hari H, mendapatkan nomor antrian otomatis, dan mengurangi penumpukan di lokasi.
        </p>

        {/* Quick Portal Switcher */}
        <div className="mt-8 flex flex-col sm:flex-row items-center gap-4 w-full justify-center max-w-md">
          <Button
            size="lg"
            onClick={handleDemoClient}
            className="w-full sm:w-auto bg-teal-600 hover:bg-teal-700 text-white shadow-lg shadow-teal-600/30 gap-2 h-12 rounded-2xl"
          >
            <Baby className="h-5 w-5" /> Portal Orang Tua (Client)
          </Button>

          <Button
            size="lg"
            variant="outline"
            onClick={handleDemoOperational}
            className="w-full sm:w-auto border-teal-600 text-teal-700 hover:bg-teal-50 gap-2 h-12 rounded-2xl"
          >
            <ShieldCheck className="h-5 w-5" /> Dashboard Petugas (Operational)
          </Button>
        </div>

        {/* Feature Cards Grid */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6 w-full text-left">
          <div className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-md transition-all">
            <div className="h-12 w-12 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center mb-4">
              <CalendarCheck className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Daftar Sebelum Hari H</h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Sistem membatasi pendaftaran hanya dapat dilakukan SEBELUM hari kegiatan Posyandu untuk kepastian kuota dan pelayanan yang lebih cepat.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-md transition-all">
            <div className="h-12 w-12 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center mb-4">
              <QrCode className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Nomor Antrian Otomatis</h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Nomor urut antrian (A001, A002...) digenerasi secara aman, adil berdasarkan urutan mendaftar, dan direset otomatis setiap jadwal baru.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-md transition-all">
            <div className="h-12 w-12 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center mb-4">
              <Users className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Multi-Anak & Usia Otomatis</h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Orang tua dapat menyimpan data beberapa anak dalam 1 akun. Usia anak (Tahun & Bulan) dikalkulasi secara presisi dari tanggal lahir.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="w-full border-t border-slate-200 py-6 bg-white text-center text-xs text-slate-500">
        <p>© 2026 Posyandu Queue Management System. Seluruh Hak Cipta Dilindungi.</p>
      </footer>
    </div>
  );
}
