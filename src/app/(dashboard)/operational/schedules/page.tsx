'use client';

import React, { useState } from 'react';
import { dataService } from '@/services/dataService';
import { Schedule } from '@/types';
import { useToast } from '@/components/ui/toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScheduleFormModal } from '@/components/common/ScheduleFormModal';
import { formatDate, formatTime, getStatusBadgeVariant } from '@/lib/utils';
import { Calendar, Clock, Edit2, Plus, Trash2, Users } from 'lucide-react';

export default function OperationalSchedulesPage() {
  const toast = useToast();
  const [schedules, setSchedules] = useState<Schedule[]>(() => dataService.getSchedules());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<Schedule | null>(null);

  const refreshSchedules = () => {
    setSchedules(dataService.getSchedules());
  };

  const handleCreateOrUpdate = (data: any) => {
    try {
      if (editingSchedule) {
        dataService.updateSchedule(editingSchedule.id, data);
        toast.success('Jadwal Diperbarui', `Jadwal "${data.title}" berhasil disimpan.`);
      } else {
        dataService.createSchedule(data);
        toast.success('Jadwal Dibuat', `Jadwal "${data.title}" telah ditambahkan.`);
      }
      refreshSchedules();
    } catch (err: any) {
      toast.error('Gagal Menyimpan Jadwal', err.message);
    }
  };

  const toggleStatus = (sched: Schedule) => {
    try {
      const newStatus = sched.status === 'Open' ? 'Closed' : 'Open';
      dataService.updateSchedule(sched.id, { status: newStatus });
      toast.success(
        'Status Jadwal Diubah',
        `Pendaftaran jadwal "${sched.title}" telah di-set ke ${newStatus}.`
      );
      refreshSchedules();
    } catch (err: any) {
      toast.error('Gagal Mengubah Status', err.message);
    }
  };

  const handleDelete = (id: string, title: string) => {
    if (confirm(`Apakah Anda yakin ingin menghapus jadwal "${title}"?`)) {
      try {
        dataService.deleteSchedule(id);
        toast.success('Jadwal Dihapus', `Jadwal "${title}" telah dihapus.`);
        refreshSchedules();
      } catch (err: any) {
        toast.error('Gagal Menghapus', err.message);
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Calendar className="h-7 w-7 text-teal-600" /> Kelola Jadwal Posyandu
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Buat jadwal sesi Posyandu bulanan, atur kuota peserta, dan kontrol status pendaftaran (Open/Closed).
          </p>
        </div>

        <Button
          onClick={() => {
            setEditingSchedule(null);
            setIsModalOpen(true);
          }}
          className="bg-teal-600 hover:bg-teal-700 gap-1.5 shadow-md"
        >
          <Plus className="h-4 w-4" /> Buat Jadwal Baru
        </Button>
      </div>

      {/* Schedules List Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {schedules.map(sched => (
          <Card key={sched.id} className="border-slate-200 shadow-sm hover:border-teal-300 transition-all flex flex-col justify-between">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <h3 className="font-bold text-slate-900 text-base leading-snug">{sched.title}</h3>
                <Badge className={getStatusBadgeVariant(sched.status)}>
                  {sched.status}
                </Badge>
              </div>
            </CardHeader>

            <CardContent className="space-y-3 text-xs text-slate-600 border-t border-slate-100 pt-3">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-teal-600 shrink-0" />
                <span>Tanggal: <strong className="text-slate-800">{formatDate(sched.activity_date)}</strong></span>
              </div>

              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-teal-600 shrink-0" />
                <span>Jam: <strong className="text-slate-800">{formatTime(sched.start_time)} - {formatTime(sched.end_time)}</strong></span>
              </div>

              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-teal-600 shrink-0" />
                <span>Kuota: <strong className="text-teal-700">{sched.total_registered} / {sched.quota}</strong> peserta</span>
              </div>

              {/* Progress bar */}
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-teal-600 h-full transition-all"
                  style={{
                    width: `${Math.min(100, ((sched.total_registered || 0) / sched.quota) * 100)}%`,
                  }}
                />
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between pt-3 border-t border-slate-100 mt-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => toggleStatus(sched)}
                  className="h-8 text-[11px] border-slate-300"
                >
                  {sched.status === 'Open' ? 'Tutup Pendaftaran' : 'Buka Pendaftaran'}
                </Button>

                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      setEditingSchedule(sched);
                      setIsModalOpen(true);
                    }}
                    className="h-8 w-8 text-slate-600 hover:text-teal-600"
                    title="Edit"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(sched.id, sched.title)}
                    className="h-8 w-8 text-slate-600 hover:text-rose-600"
                    title="Hapus"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Schedule Form Modal */}
      <ScheduleFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateOrUpdate}
        initialData={editingSchedule}
        title={editingSchedule ? 'Edit Jadwal Posyandu' : 'Buat Jadwal Posyandu Baru'}
      />
    </div>
  );
}
