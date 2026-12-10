'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/features/auth/AuthProvider';
import { useToast } from '@/components/ui/toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { HeartPulse, Lock, Mail, Phone, User } from 'lucide-react';

export default function RegisterPage() {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
  const toast = useToast();
  const router = useRouter();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Register parent account
      await register({
        full_name: fullName,
        phone,
        email,
        password,
      });
      toast.success('Pendaftaran Akun Berhasil', `Selamat datang, ${fullName}! Silakan daftarkan anak Anda.`);
      router.push('/client');
    } catch (err: any) {
      toast.error('Registrasi Gagal', err.message || 'Terjadi kesalahan saat mendaftar.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md space-y-6 bg-white p-8 rounded-3xl border border-slate-200/80 shadow-xl">
        <div className="text-center space-y-2">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-600 text-white shadow-md shadow-teal-600/30">
            <HeartPulse className="h-7 w-7" />
          </div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Daftar Akun Orang Tua</h2>
          <p className="text-xs text-slate-500">
            Buat akun baru untuk mendaftarkan balita dan mengambil nomor antrian
          </p>
        </div>

        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Nama Lengkap Orang Tua *</label>
            <Input
              placeholder="Contoh: Ibu Budi Utami"
              value={fullName}
              onChange={e => setFullName(e.target.value)}
              icon={<User className="h-4 w-4" />}
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Nomor WhatsApp / HP *</label>
            <Input
              type="tel"
              placeholder="081234567890"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              icon={<Phone className="h-4 w-4" />}
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Alamat Email *</label>
            <Input
              type="email"
              placeholder="nama@email.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              icon={<Mail className="h-4 w-4" />}
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Kata Sandi *</label>
            <Input
              type="password"
              placeholder="Minimal 6 karakter"
              value={password}
              onChange={e => setPassword(e.target.value)}
              icon={<Lock className="h-4 w-4" />}
              minLength={6}
              required
            />
          </div>

          <Button type="submit" disabled={loading} className="w-full bg-teal-600 hover:bg-teal-700 h-11 text-base font-bold">
            {loading ? 'Mendaftarkan...' : 'Daftar Sekarang'}
          </Button>
        </form>

        <div className="text-center text-xs text-slate-500">
          Sudah memiliki akun?{' '}
          <Link href="/login" className="font-bold text-teal-600 hover:underline">
            Masuk di sini
          </Link>
        </div>
      </div>
    </div>
  );
}
