'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/features/auth/AuthProvider';
import { dataService } from '@/services/dataService';
import { Button } from '@/components/ui/button';
import { LogOut, ShieldCheck, UserCheck } from 'lucide-react';

export function Navbar() {
  const { user, role, switchRole, logout } = useAuth();
  const router = useRouter();

  const { data: settings } = useQuery({
    queryKey: ['settings'],
    queryFn: () => dataService.getSettings(),
  });

  const handleRoleSwitch = async (targetRole: 'client' | 'operational') => {
    await switchRole(targetRole);
    router.push(targetRole === 'operational' ? '/operational' : '/client');
  };

  return (
    <header className="sticky top-0 z-30 w-full border-b border-slate-800/80 bg-[#0d172a]/90 backdrop-blur-md">
      <div className="flex h-16 items-center justify-between px-4 sm:px-6">
        {/* Left Brand Title */}
        <div>
          <div className="text-sm font-extrabold tracking-wide text-white">
            {settings?.app_name || 'SIDIPAKE'}
          </div>
          <div className="text-xs text-sky-400">
            {settings?.app_subtitle || 'Sistem Digital Posyandu Kecubung'}
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-3">
          {/* Role Switcher */}
          <div className="hidden sm:flex items-center bg-slate-900 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => handleRoleSwitch('client')}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                role === 'client' ? 'bg-sky-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <UserCheck className="h-3.5 w-3.5" />
              Client
            </button>
            <button
              onClick={() => handleRoleSwitch('operational')}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                role === 'operational' ? 'bg-sky-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Operator
            </button>
          </div>

          {/* User Profile */}
          <div className="flex items-center gap-2.5 pl-2 border-l border-slate-800">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-sky-600 text-white font-bold text-xs">
              {role === 'operational' ? 'O' : user?.full_name?.charAt(0) || 'U'}
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-xs font-bold text-white truncate max-w-[140px]">
                {role === 'operational' ? 'operator' : user?.full_name}
              </p>
              <p className="text-[10px] text-slate-400">
                {role === 'operational' ? 'Operator Posyandu' : 'Orang Tua / Wali'}
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={logout}
              title="Keluar"
              className="text-slate-400 hover:text-rose-400 hover:bg-slate-800"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
