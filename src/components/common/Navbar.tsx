'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/features/auth/AuthProvider';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { HeartPulse, LogOut, User, ShieldCheck, UserCheck } from 'lucide-react';

export function Navbar() {
  const { user, role, switchRole, logout } = useAuth();
  const router = useRouter();

  const handleRoleSwitch = async (targetRole: 'client' | 'operational') => {
    await switchRole(targetRole);
    router.push(targetRole === 'operational' ? '/operational' : '/client');
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link href={role === 'operational' ? '/operational' : '/client'} className="flex items-center gap-2.5 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-600 text-white shadow-md shadow-teal-600/20 group-hover:scale-105 transition-all">
            <HeartPulse className="h-6 w-6" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight text-slate-900">POSYANDU</span>
            <span className="ml-1 text-xs font-bold text-teal-600 uppercase tracking-widest block -mt-1">Digital Queue</span>
          </div>
        </Link>

        {/* Role Switcher & User Profile */}
        <div className="flex items-center gap-3">
          {/* Role Switcher Button for Demo/Test */}
          <div className="hidden sm:flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              onClick={() => handleRoleSwitch('client')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                role === 'client' ? 'bg-white text-teal-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <UserCheck className="h-3.5 w-3.5" />
              Orang Tua (Client)
            </button>
            <button
              onClick={() => handleRoleSwitch('operational')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                role === 'operational' ? 'bg-white text-teal-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Petugas (Operational)
            </button>
          </div>

          <Badge variant={role === 'operational' ? 'default' : 'secondary'} className="capitalize hidden md:inline-flex">
            {role === 'operational' ? 'Petugas' : 'Wali / Orang Tua'}
          </Badge>

          {/* User Profile */}
          <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-teal-100 text-teal-700 font-bold text-xs">
              {user?.full_name?.charAt(0) || 'U'}
            </div>
            <div className="hidden lg:block text-left">
              <p className="text-xs font-bold text-slate-900 truncate max-w-[120px]">{user?.full_name}</p>
              <p className="text-[10px] text-slate-500 capitalize">{role}</p>
            </div>
            <Button variant="ghost" size="icon" onClick={logout} title="Keluar">
              <LogOut className="h-4 w-4 text-slate-500 hover:text-rose-600" />
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
