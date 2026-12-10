'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/features/auth/AuthProvider';
import { dataService } from '@/services/dataService';
import { Button } from '@/components/ui/button';
import { LogOut } from 'lucide-react';

export function Navbar() {
  const { user, logout } = useAuth();

  const { data: settings } = useQuery({
    queryKey: ['settings'],
    queryFn: () => dataService.getSettings(),
  });

  return (
    <header className="sticky top-0 z-30 w-full border-b border-slate-800/80 bg-[#0d172a]/90 backdrop-blur-md print:hidden">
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
          <div className="flex items-center gap-2.5 pl-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-sky-600 text-white font-bold text-xs">
              {user?.full_name?.charAt(0)?.toUpperCase() || 'O'}
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-xs font-bold text-white truncate max-w-[160px]">
                {user?.full_name || 'operator'}
              </p>
              <p className="text-[10px] text-slate-400">Operator Posyandu</p>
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
