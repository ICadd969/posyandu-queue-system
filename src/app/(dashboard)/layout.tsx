'use client';

import React, { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/features/auth/AuthProvider';
import { Navbar } from '@/components/common/Navbar';
import { Sidebar } from '@/components/common/Sidebar';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, role, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (isLoading) return;
    if (!user) {
      router.replace('/login');
      return;
    }
    if (pathname.startsWith('/operational') && role !== 'operational') {
      router.replace('/client');
    } else if (pathname.startsWith('/client') && role === 'operational') {
      router.replace('/operational');
    }
  }, [isLoading, user, role, pathname, router]);

  if (isLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0b1322]">
        <div className="text-center space-y-2">
          <div className="h-8 w-8 mx-auto rounded-full border-4 border-sky-500 border-t-transparent animate-spin" />
          <p className="text-xs font-semibold text-slate-400">Memuat sesi pengguna...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-[#0b1322] text-slate-100">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 pb-16 md:pb-0">
        <Navbar />
        <main className="flex-1 p-4 sm:p-6 overflow-x-hidden">{children}</main>
      </div>
    </div>
  );
}
