'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/features/auth/AuthProvider';
import { cn } from '@/lib/utils';
import {
  Baby,
  Calendar,
  ClipboardList,
  LayoutDashboard,
  QrCode,
  User,
  Users,
} from 'lucide-react';

export function Sidebar() {
  const pathname = usePathname();
  const { role } = useAuth();

  const clientNav = [
    { label: 'Dashboard', href: '/client', icon: LayoutDashboard },
    { label: 'Data Anak', href: '/client/children', icon: Baby },
    { label: 'Daftar Posyandu', href: '/client/register-posyandu', icon: ClipboardList },
    { label: 'Profil Saya', href: '/client/profile', icon: User },
  ];

  const operationalNav = [
    { label: 'Ringkasan Dashboard', href: '/operational', icon: LayoutDashboard },
    { label: 'Kelola Jadwal', href: '/operational/schedules', icon: Calendar },
    { label: 'Papan Antrian Live', href: '/operational/queue', icon: QrCode },
    { label: 'Data Peserta & Anak', href: '/operational/participants', icon: Users },
  ];

  const navItems = role === 'operational' ? operationalNav : clientNav;

  return (
    <>
      {/* Desktop Left Sidebar */}
      <aside className="hidden md:flex flex-col w-64 border-r border-slate-200 bg-white p-4 shrink-0 min-h-[calc(100vh-4rem)]">
        <div className="text-xs font-bold text-slate-400 uppercase tracking-wider px-3 mb-3">
          {role === 'operational' ? 'Menu Petugas' : 'Menu Utama'}
        </div>

        <nav className="flex flex-col gap-1.5 flex-1">
          {navItems.map(item => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all',
                  isActive
                    ? 'bg-teal-600 text-white font-semibold shadow-md shadow-teal-600/20'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                )}
              >
                <Icon className={cn('h-5 w-5', isActive ? 'text-white' : 'text-slate-500')} />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/90 backdrop-blur-md border-t border-slate-200 px-2 py-2 flex items-center justify-around">
        {navItems.map(item => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex flex-col items-center gap-1 py-1 px-3 rounded-lg text-[10px] font-semibold transition-all',
                isActive ? 'text-teal-600 font-bold' : 'text-slate-500'
              )}
            >
              <Icon className={cn('h-5 w-5', isActive ? 'text-teal-600' : 'text-slate-400')} />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
