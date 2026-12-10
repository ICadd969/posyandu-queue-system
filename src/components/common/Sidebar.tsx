'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/features/auth/AuthProvider';
import { dataService } from '@/services/dataService';
import { cn } from '@/lib/utils';
import {
  Baby,
  ClipboardList,
  FileBarChart2,
  FileText,
  HeartPulse,
  LayoutDashboard,
  LayoutGrid,
  Settings,
  Stethoscope,
  User,
  UserPlus,
  Users,
} from 'lucide-react';

export function Sidebar() {
  const pathname = usePathname();
  const { role } = useAuth();

  const { data: settings } = useQuery({
    queryKey: ['settings'],
    queryFn: () => dataService.getSettings(),
  });

  const clientNav = [
    { label: 'Dashboard', href: '/client', icon: LayoutDashboard },
    { label: 'Data Anak', href: '/client/children', icon: Baby },
    { label: 'Daftar Posyandu', href: '/client/register-posyandu', icon: ClipboardList },
    { label: 'Profil Saya', href: '/client/profile', icon: User },
  ];

  const operationalNav = [
    { label: 'Dashboard', href: '/operational', icon: LayoutGrid },
    { label: 'Pendaftaran Peserta', href: '/operational/pendaftaran', icon: UserPlus },
    { label: 'Data Peserta', href: '/operational/peserta', icon: Users },
    { label: 'Pendataan/Pemeriksaan', href: '/operational/pemeriksaan', icon: Stethoscope },
    { label: 'Laporan Pemeriksaan', href: '/operational/laporan', icon: FileBarChart2 },
    { label: 'Export PDF', href: '/operational/export', icon: FileText },
    { label: 'Pengaturan', href: '/operational/pengaturan', icon: Settings },
  ];

  const navItems = operationalNav;

  return (
    <>
      {/* Desktop Left Sidebar */}
      <aside className="hidden md:flex flex-col w-60 border-r border-slate-800/80 bg-[#0d172a] shrink-0 min-h-screen justify-between print:hidden">
        <div>
          {/* Brand Header */}
          <div className="h-16 px-4 flex items-center gap-3 border-b border-slate-800/80">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-cyan-400 text-white shadow-md shadow-sky-500/20 shrink-0">
              <HeartPulse className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-extrabold tracking-wide text-white truncate">
                {settings?.app_name || 'SIDIPAKE'}
              </div>
              <div className="text-[10px] text-sky-400 truncate">
                {settings?.app_subtitle || 'Sistem Digital Posyandu...'}
              </div>
            </div>
          </div>

          {/* Nav Links */}
          <nav className="flex flex-col gap-1.5 p-3">
            {navItems.map(item => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all',
                    isActive
                      ? 'bg-gradient-to-r from-sky-600/30 to-cyan-600/10 text-sky-400 border border-sky-500/40 font-semibold shadow-[0_0_15px_rgba(14,165,233,0.15)]'
                      : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-100 border border-transparent'
                  )}
                >
                  <Icon className={cn('h-4 w-4 shrink-0', isActive ? 'text-sky-400' : 'text-slate-400')} />
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Kelurahan Footer */}
        <div className="p-4 border-t border-slate-800/80 text-[11px] text-slate-500">
          {settings?.kelurahan || 'Kel. Karang Tengah'}
        </div>
      </aside>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 w-full z-40 bg-[#0d172a]/95 backdrop-blur-md border-t border-slate-800 px-2 py-2 flex items-center justify-start gap-1 overflow-x-auto touch-pan-x print:hidden">
        {navItems.map(item => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex flex-col items-center gap-1 py-1 px-2.5 rounded-lg text-[10px] font-semibold transition-all shrink-0 min-w-[68px]',
                isActive ? 'text-sky-400 font-bold' : 'text-slate-400'
              )}
            >
              <Icon className={cn('h-4 w-4', isActive ? 'text-sky-400' : 'text-slate-500')} />
              <span className="truncate max-w-[68px]">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
