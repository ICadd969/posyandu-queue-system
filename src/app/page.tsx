'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/features/auth/AuthProvider';

export default function HomePage() {
  const { user, role, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;
    if (user && role === 'operational') {
      router.replace('/operational');
    } else {
      router.replace('/login');
    }
  }, [isLoading, user, role, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0b1322] text-slate-300">
      <div className="text-center space-y-2">
        <div className="h-8 w-8 mx-auto rounded-full border-4 border-sky-500 border-t-transparent animate-spin" />
        <p className="text-xs font-semibold text-slate-400">Membuka SIDIPAKE...</p>
      </div>
    </div>
  );
}
