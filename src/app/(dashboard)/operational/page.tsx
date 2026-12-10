'use client';

import React from 'react';
import Link from 'next/link';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { dataService } from '@/services/dataService';
import { OperationalStats, QueueStatus } from '@/types';
import { useToast } from '@/components/ui/toast';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatDate, formatTime, getStatusBadgeVariant } from '@/lib/utils';
import {
  Baby,
  Calendar,
  CheckCircle2,
  Clock,
  Plus,
  QrCode,
  ShieldCheck,
  TrendingUp,
  UserCheck,
  Users,
  XCircle,
} from 'lucide-react';

const EMPTY_STATS: OperationalStats = {
  totalParticipants: 0,
  totalRegistrations: 0,
  upcomingSchedulesCount: 0,
  todayRegistrationsCount: 0,
  waitingCount: 0,
  completedCount: 0,
  cancelledCount: 0,
};

export default function OperationalDashboardPage() {
  const toast = useToast();
  const queryClient = useQueryClient();

  const { data: stats = EMPTY_STATS } = useQuery({
    queryKey: ['stats'],
    queryFn: () => dataService.getOperationalStats(),
    refetchInterval: 10000,
  });

  const { data: registrations = [] } = useQuery({
    queryKey: ['registrations', 'operational'],
    queryFn: () => dataService.getRegistrations(),
    refetchInterval: 10000,
  });

  const { data: schedules = [] } = useQuery({
    queryKey: ['schedules'],
    queryFn: () => dataService.getSchedules(),
    refetchInterval: 10000,
  });

  const handleStatusChange = async (id: string, newStatus: QueueStatus) => {
    try {
      await dataService.updateRegistrationStatus(id, newStatus);
      toast.success(
        'Status Antrian Diperbarui',
        `Nomor antrian telah diubah menjadi ${newStatus === 'Completed' ? 'Selesai' : 'Dibatalkan'}.`
      );
      await queryClient.invalidateQueries({ queryKey: ['stats'] });
      await queryClient.invalidateQueries({ queryKey: ['registrations'] });
      await queryClient.invalidateQueries({ queryKey: ['schedules'] });
    } catch (err: any) {
      toast.error('Gagal Memperbarui Status', err.message);
    }
  };

  const upcomingSchedules = schedules.filter(s => s.status === 'Open');

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-6 rounded-3xl bg-slate-900 text-white shadow-xl">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-teal-500/20 px-3 py-1 text-xs font-bold text-teal-300 mb-2">
            <ShieldCheck className="h-4 w-4 text-teal-400" /> Dashboard Operational Staff
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
            Ringkasan Administrasi Posyandu
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Pantau statistik peserta, nomor antrian hari ini, dan jadwal Posyandu secara realtime.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link href="/operational/schedules">
            <Button className="bg-teal-600 hover:bg-teal-700 font-bold gap-1 text-xs shadow-md">
              <Plus className="h-4 w-4" /> Buat Jadwal Baru
            </Button>
          </Link>
          <Link href="/operational/queue">
            <Button variant="outline" className="border-slate-700 text-white hover:bg-slate-800 text-xs gap-1">
              <QrCode className="h-4 w-4 text-teal-400" /> Papan Antrian
            </Button>
          </Link>
        </div>
      </div>

      {/* Analytics Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Participants */}
        <Card className="border-slate-200 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Total Anak Terdaftar
            </CardTitle>
            <div className="h-9 w-9 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
              <Baby className="h-5 w-5" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black text-slate-900">{stats.totalParticipants}</div>
            <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
              <TrendingUp className="h-3.5 w-3.5 text-teal-600" /> Balita dalam sistem Posyandu
            </p>
          </CardContent>
        </Card>

        {/* Total Registrations */}
        <Card className="border-slate-200 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Total Pendaftaran
            </CardTitle>
            <div className="h-9 w-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Users className="h-5 w-5" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black text-slate-900">{stats.totalRegistrations}</div>
            <p className="text-[11px] text-slate-500 mt-1">Akumulasi seluruh sesi Posyandu</p>
          </CardContent>
        </Card>

        {/* Upcoming Schedules */}
        <Card className="border-slate-200 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Jadwal Aktif
            </CardTitle>
            <div className="h-9 w-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <Calendar className="h-5 w-5" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black text-slate-900">{stats.upcomingSchedulesCount}</div>
            <p className="text-[11px] text-slate-500 mt-1">Sesi Posyandu berstatus Open</p>
          </CardContent>
        </Card>

        {/* Waiting Queues */}
        <Card className="border-slate-200 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Antrian Menunggu
            </CardTitle>
            <div className="h-9 w-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="h-5 w-5" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black text-amber-600">{stats.waitingCount}</div>
            <p className="text-[11px] text-slate-500 mt-1">Peserta dalam antrian pelayanan</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Grid: Registrations Feed + Upcoming Schedules List */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Latest Registrations Table */}
        <div className="lg:col-span-2 space-y-4">
          <Card className="border-slate-200 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <div>
                <CardTitle className="text-base font-bold">Pendaftaran Antrian Terkini</CardTitle>
                <p className="text-xs text-slate-500">Daftar anak yang mendaftar ke Posyandu</p>
              </div>
              <Link href="/operational/participants">
                <Button variant="ghost" size="sm" className="text-xs text-teal-600 font-bold">
                  Lihat Semua
                </Button>
              </Link>
            </CardHeader>

            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>No. Antrian</TableHead>
                    <TableHead>Nama Anak / Orang Tua</TableHead>
                    <TableHead>Jadwal</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Aksi Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {registrations.slice(0, 5).map(reg => (
                    <TableRow key={reg.id}>
                      <TableCell className="font-black text-teal-700 text-base">
                        {reg.queue_number}
                      </TableCell>
                      <TableCell>
                        <div className="font-bold text-slate-900 text-sm">{reg.child?.full_name}</div>
                        <div className="text-xs text-slate-500">
                          Ortu: {reg.parent?.full_name || reg.child?.parent_name} ({reg.child?.age?.formatted})
                        </div>
                      </TableCell>
                      <TableCell className="text-xs text-slate-600">
                        {reg.schedule?.title}
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusBadgeVariant(reg.status)}>
                          {reg.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        {reg.status === 'Waiting' ? (
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              size="sm"
                              onClick={() => handleStatusChange(reg.id, 'Completed')}
                              className="h-7 text-[11px] bg-emerald-600 hover:bg-emerald-700 gap-1 px-2"
                              title="Tandai Selesai"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" /> Selesai
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleStatusChange(reg.id, 'Cancelled')}
                              className="h-7 text-[11px] border-rose-200 text-rose-700 hover:bg-rose-50 px-2"
                              title="Batalkan"
                            >
                              <XCircle className="h-3.5 w-3.5" /> Batal
                            </Button>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400 italic">Terproses</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>

        {/* Upcoming Schedules List */}
        <div className="space-y-4">
          <Card className="border-slate-200 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="text-base font-bold flex items-center gap-2">
                <Calendar className="h-5 w-5 text-teal-600" /> Sesi Posyandu Buka
              </CardTitle>
              <Link href="/operational/schedules">
                <Button variant="ghost" size="sm" className="text-xs text-teal-600 font-bold">
                  Kelola
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="space-y-3">
              {upcomingSchedules.map(sched => (
                <div key={sched.id} className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                  <div className="flex items-center justify-between">
                    <h5 className="font-bold text-slate-900 text-xs">{sched.title}</h5>
                    <Badge className="bg-teal-100 text-teal-800 text-[10px]">Open</Badge>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    📅 {formatDate(sched.activity_date)} ({formatTime(sched.start_time)})
                  </p>
                  <div className="flex items-center justify-between pt-2 text-[11px] text-slate-600 border-t border-slate-200/60">
                    <span>Terdaftar: <strong className="text-teal-700">{sched.total_registered}</strong> / {sched.quota}</span>
                    <span>Sisa: <strong>{sched.remaining_quota}</strong></span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
