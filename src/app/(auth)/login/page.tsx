'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/features/auth/AuthProvider';
import { useToast } from '@/components/ui/toast';
import { HeartPulse, Lock, Mail, ShieldCheck } from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const toast = useToast();
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const user = await login(email, password, 'operational');
      if (user.role !== 'operational') {
        toast.error('Akses Ditolak', 'Halaman ini khusus untuk Operator Posyandu.');
        return;
      }
      toast.success('Login Berhasil', `Selamat datang, ${user.full_name}!`);
      router.push('/operational');
    } catch (err: any) {
      toast.error('Login Gagal', err.message || 'Email atau kata sandi salah.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemo = () => {
    setEmail('jabrikjambrong659@gmail.com');
    setPassword('admin123');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0b1322] px-4 py-12">
      <div className="w-full max-w-md space-y-6 bg-[#111b2e] p-8 rounded-3xl border border-slate-800 shadow-2xl">
        {/* Brand */}
        <div className="text-center space-y-2">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-cyan-400 text-white shadow-lg shadow-sky-500/30">
            <HeartPulse className="h-7 w-7" />
          </div>
          <h2 className="text-2xl font-black text-white tracking-tight">SIDIPAKE</h2>
          <p className="text-xs text-sky-400 font-medium">
            Sistem Digital Posyandu • Portal Operator
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">Alamat Email</label>
            <div className="relative">
              <Mail className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="email"
                placeholder="jabrikjambrong659@gmail.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                className="w-full h-10 rounded-xl bg-[#0b1322] border border-slate-700 pl-9 pr-3 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">Kata Sandi</label>
            <div className="relative">
              <Lock className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                className="w-full h-10 rounded-xl bg-[#0b1322] border border-slate-700 pl-9 pr-3 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-bold transition-colors shadow-lg shadow-sky-600/20"
          >
            {loading ? 'Memproses...' : 'Masuk Sekarang'}
          </button>
        </form>

        {/* Quick Demo Button */}
        <div className="pt-4 border-t border-slate-800 space-y-2">
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider text-center">
            Akun Demo Operator
          </p>
          <button
            type="button"
            onClick={handleQuickDemo}
            className="w-full h-9 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700 text-sky-400 text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <ShieldCheck className="h-4 w-4" /> Isi Akun Demo Operator
          </button>
        </div>
      </div>
    </div>
  );
}
