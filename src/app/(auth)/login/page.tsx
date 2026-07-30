'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/features/auth/AuthProvider';
import { useToast } from '@/components/ui/toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { HeartPulse, Lock, Mail, ShieldCheck, UserCheck } from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState<'client' | 'operational'>('client');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const toast = useToast();
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const user = await login(email, password, selectedRole);
      toast.success('Login Berhasil', `Selamat datang kembali, ${user.full_name}!`);

      if (user.role === 'operational') {
        router.push('/operational');
      } else {
        router.push('/client');
      }
    } catch (err: any) {
      toast.error('Login Gagal', err.message || 'Email atau kata sandi salah.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemo = (role: 'client' | 'operational') => {
    if (role === 'operational') {
      setEmail('operational@posyandu.id');
      setPassword('admin123');
      setSelectedRole('operational');
    } else {
      setEmail('parent@posyandu.id');
      setPassword('parent123');
      setSelectedRole('client');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md space-y-6 bg-white p-8 rounded-3xl border border-slate-200/80 shadow-xl">
        {/* Brand */}
        <div className="text-center space-y-2">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-600 text-white shadow-md shadow-teal-600/30">
            <HeartPulse className="h-7 w-7" />
          </div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Masuk ke Akun Anda</h2>
          <p className="text-xs text-slate-500">
            Sistem Administrasi & Antrian Posyandu Digital
          </p>
        </div>

        {/* Role Selector Tabs */}
        <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-2xl border border-slate-200">
          <button
            type="button"
            onClick={() => setSelectedRole('client')}
            className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
              selectedRole === 'client'
                ? 'bg-white text-teal-700 shadow-sm'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <UserCheck className="h-4 w-4" /> Orang Tua (Client)
          </button>
          <button
            type="button"
            onClick={() => setSelectedRole('operational')}
            className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
              selectedRole === 'operational'
                ? 'bg-white text-teal-700 shadow-sm'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <ShieldCheck className="h-4 w-4" /> Petugas (Operational)
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Alamat Email</label>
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
            <label className="block text-xs font-bold text-slate-700 mb-1">Kata Sandi</label>
            <Input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              icon={<Lock className="h-4 w-4" />}
              required
            />
          </div>

          <Button type="submit" disabled={loading} className="w-full bg-teal-600 hover:bg-teal-700 h-11 text-base font-bold">
            {loading ? 'Memproses...' : 'Masuk Sekarang'}
          </Button>
        </form>

        {/* Quick Demo Login Preset Buttons */}
        <div className="pt-4 border-t border-slate-100 space-y-2">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider text-center">
            Login Demo Instan (1-Klik)
          </p>
          <div className="grid grid-cols-2 gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => handleQuickDemo('client')}
              className="text-xs border-teal-200 text-teal-800 hover:bg-teal-50"
            >
              Demo Orang Tua
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => handleQuickDemo('operational')}
              className="text-xs border-slate-300 text-slate-800 hover:bg-slate-100"
            >
              Demo Petugas
            </Button>
          </div>
        </div>

        <div className="text-center text-xs text-slate-500">
          Belum memiliki akun?{' '}
          <Link href="/register" className="font-bold text-teal-600 hover:underline">
            Daftar di sini
          </Link>
        </div>
      </div>
    </div>
  );
}
