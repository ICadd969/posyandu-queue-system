'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/features/auth/AuthProvider';
import { dataService } from '@/services/dataService';
import { Registration } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { QueueTicketModal } from '@/components/common/QueueTicketModal';
import { formatDate, formatTime, getStatusBadgeVariant } from '@/lib/utils';
import {
  Baby,
  Calendar,
  ChevronRight,
  Clock,
  Plus,
  QrCode,
  Sparkles,
  Users,
} from 'lucide-react';

export default function ClientDashboardPage() {
  const { user } = useAuth();
  const [selectedTicket, setSelectedTicket] = useState<Registration | null>(null);

  const { data: children = [] } = useQuery({
    queryKey: ['children', user?.id],
    queryFn: () => dataService.getChildren(user?.id),
    enabled: !!user?.id,
  });

  const { data: allRegistrations = [] } = useQuery({
    queryKey: ['registrations', 'client', user?.id],
    queryFn: () => dataService.getRegistrations(),
    enabled: !!user?.id,
  });

  const { data: allSchedules = [] } = useQuery({
    queryKey: ['schedules'],
    queryFn: () => dataService.getSchedules(),
    enabled: !!user?.id,
  });

  const registrations = allRegistrations.filter(
    r => r.child && r.child.parent_id === user?.id
  );
  const schedules = allSchedules.filter(s => s.status === 'Open');
  const nextSchedule = schedules[0]; // Next upcoming schedule

  // Active registration (Waiting status)
  const activeRegistration = registrations.find(r => r.status === 'Waiting');

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-teal-600 via-teal-700 to-teal-800 p-6 sm:p-8 text-white shadow-xl">
        <div className="absolute -right-10 -bottom-10 h-48 w-48 rounded-full bg-white/10 blur-2xl pointer-events-none" />
        <div className="relative z-10 space-y-2">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-bold backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5" /> Portal Orang Tua Posyandu
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
            Selamat Datang, {user?.full_name}!
          </h1>
          <p className="text-xs sm:text-sm text-teal-100 max-w-xl">
            Kelola pendaftaran Posyandu balita Anda tanpa perlu mengantri berjam-jam secara manual.
          </p>
        </div>
      </div>

      {/* Active Queue Ticket Highlight Card */}
      {activeRegistration ? (
        <Card className="border-teal-200 bg-teal-50/50 shadow-md">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <Badge className="bg-teal-600 text-white font-bold px-3 py-1">
                TIKET AKTIF HARI INI
              </Badge>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedTicket(activeRegistration)}
                className="border-teal-300 text-teal-800 hover:bg-teal-100 gap-1.5"
              >
                <QrCode className="h-4 w-4" /> Lihat Tiket Antrian
              </Button>
            </div>
            <CardTitle className="text-xl font-black text-slate-900 mt-2">
              Nomor Antrian: <span className="text-teal-600 text-2xl ml-1">{activeRegistration.queue_number}</span>
            </CardTitle>
            <CardDescription className="text-xs">
              Pendaftaran untuk <span className="font-bold text-slate-800">{activeRegistration.child?.full_name}</span> ({activeRegistration.child?.age?.formatted})
            </CardDescription>
          </CardHeader>
          <CardContent className="text-xs text-slate-600 space-y-2">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-teal-600" />
              <span>Jadwal: {activeRegistration.schedule ? formatDate(activeRegistration.schedule.activity_date) : '-'}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-teal-600" />
              <span>Jam: {activeRegistration.schedule ? `${formatTime(activeRegistration.schedule.start_time)} - ${formatTime(activeRegistration.schedule.end_time)}` : '-'}</span>
            </div>
          </CardContent>
        </Card>
      ) : null}

      {/* Upcoming Schedule Banner */}
      <Card className="border-slate-200">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-bold flex items-center gap-2">
              <Calendar className="h-5 w-5 text-teal-600" /> Jadwal Posyandu Mendatang
            </CardTitle>
            <Link href="/client/register-posyandu">
              <Button size="sm" className="bg-teal-600 hover:bg-teal-700 gap-1 text-xs">
                Daftarkan Anak <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          {nextSchedule ? (
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h4 className="font-bold text-slate-900 text-base">{nextSchedule.title}</h4>
                <p className="text-xs text-slate-500 mt-1 flex items-center gap-2">
                  <span>📅 {formatDate(nextSchedule.activity_date)}</span>
                  <span>•</span>
                  <span>⏰ {formatTime(nextSchedule.start_time)} - {formatTime(nextSchedule.end_time)}</span>
                </p>
                <p className="text-xs text-slate-600 mt-2">
                  Sisa Kuota: <span className="font-bold text-teal-600">{nextSchedule.remaining_quota}</span> dari {nextSchedule.quota} peserta
                </p>
              </div>

              <Link href={`/client/register-posyandu?scheduleId=${nextSchedule.id}`}>
                <Button className="bg-teal-600 hover:bg-teal-700 text-xs w-full sm:w-auto">
                  Daftar Sekarang
                </Button>
              </Link>
            </div>
          ) : (
            <p className="text-xs text-slate-500 italic">Belum ada jadwal Posyandu mendatang.</p>
          )}
        </CardContent>
      </Card>

      {/* Quick Summary Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Children summary */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <Baby className="h-5 w-5 text-teal-600" /> Data Anak Terdaftar ({children.length})
            </CardTitle>
            <Link href="/client/children">
              <Button variant="ghost" size="sm" className="text-xs text-teal-600">
                Kelola Anak
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="space-y-3 pt-3">
            {children.length > 0 ? (
              children.map(child => (
                <div
                  key={child.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100"
                >
                  <div>
                    <h5 className="font-bold text-slate-900 text-sm">{child.full_name}</h5>
                    <p className="text-xs text-slate-500">
                      {child.gender} • <span className="font-semibold text-teal-700">{child.age?.formatted}</span>
                    </p>
                  </div>
                  <Badge variant="outline" className="text-[10px]">
                    KK: {child.kk_number.slice(0, 6)}...
                  </Badge>
                </div>
              ))
            ) : (
              <div className="text-center py-6">
                <p className="text-xs text-slate-500">Belum ada data anak terdaftar.</p>
                <Link href="/client/children">
                  <Button size="sm" className="mt-3 bg-teal-600 hover:bg-teal-700 text-xs gap-1">
                    <Plus className="h-3.5 w-3.5" /> Tambah Anak Pertama
                  </Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Registration History */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-bold">Riwayat Pendaftaran Antrian</CardTitle>
            <CardDescription className="text-xs">
              Daftar antrian Posyandu yang pernah dibuat
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 pt-3">
            {registrations.length > 0 ? (
              registrations.map(reg => (
                <div
                  key={reg.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-black text-teal-700 text-sm">{reg.queue_number}</span>
                      <span className="text-xs font-semibold text-slate-800">{reg.child?.full_name}</span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {reg.schedule?.title} ({formatDate(reg.schedule?.activity_date || '')})
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={getStatusBadgeVariant(reg.status)}>
                      {reg.status}
                    </Badge>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => setSelectedTicket(reg)}
                    >
                      <QrCode className="h-4 w-4 text-slate-500" />
                    </Button>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-500 text-center py-6">Belum ada riwayat pendaftaran.</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Ticket Modal */}
      <QueueTicketModal
        isOpen={!!selectedTicket}
        onClose={() => setSelectedTicket(null)}
        registration={selectedTicket}
      />
    </div>
  );
}
