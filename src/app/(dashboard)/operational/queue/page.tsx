'use client';

import React, { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { dataService } from '@/services/dataService';
import { QueueStatus, Registration } from '@/types';
import { useToast } from '@/components/ui/toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { QueueTicketModal } from '@/components/common/QueueTicketModal';
import { formatDate, getStatusBadgeVariant } from '@/lib/utils';
import { Baby, Calendar, CheckCircle2, Clock, QrCode, RefreshCw, XCircle } from 'lucide-react';

export default function OperationalQueueBoardPage() {
  const toast = useToast();
  const queryClient = useQueryClient();

  const { data: schedules = [] } = useQuery({
    queryKey: ['schedules'],
    queryFn: () => dataService.getSchedules(),
  });

  const [selectedScheduleId, setSelectedScheduleId] = useState<string>('');
  const [selectedTicket, setSelectedTicket] = useState<Registration | null>(null);

  useEffect(() => {
    if (!selectedScheduleId && schedules.length > 0) {
      setSelectedScheduleId(schedules[0].id);
    }
  }, [schedules, selectedScheduleId]);

  const { data: registrations = [], refetch } = useQuery({
    queryKey: ['registrations', 'queue', selectedScheduleId],
    queryFn: () => dataService.getRegistrations(undefined, selectedScheduleId),
    enabled: !!selectedScheduleId,
    refetchInterval: 10000,
  });

  const refreshQueue = async () => {
    await refetch();
  };

  const handleScheduleSelect = (id: string) => {
    setSelectedScheduleId(id);
  };

  const handleStatusUpdate = async (id: string, newStatus: QueueStatus) => {
    try {
      await dataService.updateRegistrationStatus(id, newStatus);
      toast.success(
        'Antrian Diperbarui',
        `Nomor antrian diubah menjadi ${newStatus === 'Completed' ? 'Selesai' : 'Dibatalkan'}.`
      );
      await queryClient.invalidateQueries({ queryKey: ['registrations'] });
      await queryClient.invalidateQueries({ queryKey: ['stats'] });
      await queryClient.invalidateQueries({ queryKey: ['schedules'] });
    } catch (err: any) {
      toast.error('Gagal Mengubah Status', err.message);
    }
  };

  const currentSchedule = schedules.find(s => s.id === selectedScheduleId);
  const waitingList = registrations.filter(r => r.status === 'Waiting');
  const completedList = registrations.filter(r => r.status === 'Completed');
  const activeNow = waitingList[0]; // Currently called ticket

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <QrCode className="h-7 w-7 text-teal-600" /> Papan Antrian Live
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Pantau dan panggil antrian balita pada sesi Posyandu secara real-time.
          </p>
        </div>

        <Button
          variant="outline"
          onClick={() => refreshQueue()}
          className="gap-1.5 text-xs border-slate-300"
        >
          <RefreshCw className="h-4 w-4 text-teal-600" /> Refresh Data
        </Button>
      </div>

      {/* Schedule Picker Dropdown */}
      <div className="flex items-center gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <Calendar className="h-5 w-5 text-teal-600 shrink-0" />
        <span className="text-xs font-bold text-slate-700 whitespace-nowrap">Pilih Jadwal Sesi:</span>
        <select
          value={selectedScheduleId}
          onChange={e => handleScheduleSelect(e.target.value)}
          className="flex h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500"
        >
          {schedules.map(sched => (
            <option key={sched.id} value={sched.id}>
              {sched.title} ({formatDate(sched.activity_date)}) - {sched.status}
            </option>
          ))}
        </select>
      </div>

      {/* Current Active Number Spotlight Banner */}
      {activeNow && (
        <Card className="border-teal-400 bg-gradient-to-br from-teal-600 via-teal-700 to-teal-800 text-white shadow-xl overflow-hidden relative">
          <div className="absolute -right-8 -bottom-8 w-40 h-40 bg-white/10 rounded-full blur-xl pointer-events-none" />
          <CardContent className="p-6 text-center space-y-3">
            <Badge className="bg-white/20 text-white border-white/30 px-3 py-1 font-bold text-xs uppercase tracking-widest">
              DIPANGGIL SEKARANG
            </Badge>

            <div>
              <span className="text-xs text-teal-100 uppercase tracking-widest block">Nomor Antrian</span>
              <span className="text-7xl font-black text-white tracking-tight drop-shadow-md my-1 block">
                {activeNow.queue_number}
              </span>
            </div>

            <div className="bg-white/10 backdrop-blur-md p-3 rounded-2xl inline-block text-xs max-w-sm mx-auto border border-white/10">
              <p className="font-bold text-sm">{activeNow.child?.full_name}</p>
              <p className="text-teal-100 text-[11px]">
                Orang Tua: {activeNow.parent?.full_name || activeNow.child?.parent_name} • KK: {activeNow.child?.kk_number}
              </p>
            </div>

            <div className="pt-2 flex items-center justify-center gap-3">
              <Button
                onClick={() => handleStatusUpdate(activeNow.id, 'Completed')}
                className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold gap-2 px-6 h-11 rounded-xl shadow-lg shadow-emerald-900/30"
              >
                <CheckCircle2 className="h-5 w-5" /> Selesaikan Pelayanan
              </Button>
              <Button
                variant="outline"
                onClick={() => handleStatusUpdate(activeNow.id, 'Cancelled')}
                className="border-white/30 text-white hover:bg-white/10 gap-1.5 h-11 rounded-xl"
              >
                <XCircle className="h-4 w-4" /> Batalkan
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Columns: Waiting List & Completed List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Waiting List */}
        <Card className="border-slate-200 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <Clock className="h-5 w-5 text-amber-500" /> Daftar Tunggu Antrian ({waitingList.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {waitingList.length > 0 ? (
              waitingList.map((reg, idx) => (
                <div
                  key={reg.id}
                  className={`p-4 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                    idx === 0 ? 'bg-amber-50/70 border-amber-300 shadow-sm' : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl font-black text-teal-700 min-w-[60px]">
                      {reg.queue_number}
                    </span>
                    <div>
                      <h5 className="font-bold text-slate-900 text-sm">{reg.child?.full_name}</h5>
                      <p className="text-xs text-slate-500">
                        {reg.parent?.full_name || reg.child?.parent_name} ({reg.child?.age?.formatted})
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      onClick={() => handleStatusUpdate(reg.id, 'Completed')}
                      className="bg-emerald-600 hover:bg-emerald-700 h-8 text-xs gap-1"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Selesai
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setSelectedTicket(reg)}
                      className="h-8 w-8"
                    >
                      <QrCode className="h-4 w-4 text-slate-500" />
                    </Button>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-500 italic text-center py-8">
                Tidak ada antrian menunggu untuk jadwal ini.
              </p>
            )}
          </CardContent>
        </Card>

        {/* Completed List */}
        <Card className="border-slate-200 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-emerald-600" /> Selesai Dilayani ({completedList.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {completedList.length > 0 ? (
              completedList.map(reg => (
                <div
                  key={reg.id}
                  className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xl font-bold text-slate-400 min-w-[50px]">
                      {reg.queue_number}
                    </span>
                    <div>
                      <h5 className="font-bold text-slate-800 text-sm">{reg.child?.full_name}</h5>
                      <p className="text-xs text-slate-500">Ortu: {reg.parent?.full_name || reg.child?.parent_name}</p>
                    </div>
                  </div>
                  <Badge className="bg-emerald-100 text-emerald-800 text-[10px]">Selesai</Badge>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-500 italic text-center py-8">
                Belum ada antrian yang diselesaikan.
              </p>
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
