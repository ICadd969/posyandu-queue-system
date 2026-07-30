'use client';

import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Schedule } from '@/types';
import { Dialog } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Calendar, Clock, FileText, Users } from 'lucide-react';

const scheduleSchema = z.object({
  title: z.string().min(5, 'Judul jadwal minimal 5 karakter'),
  activity_date: z.string().min(1, 'Tanggal kegiatan wajib diisi'),
  start_time: z.string().min(1, 'Jam mulai wajib diisi'),
  end_time: z.string().min(1, 'Jam selesai wajib diisi'),
  quota: z.coerce.number().min(1, 'Kuota minimal 1 peserta'),
  status: z.enum(['Open', 'Closed']),
});

type ScheduleFormValues = z.infer<typeof scheduleSchema>;

interface ScheduleFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: ScheduleFormValues) => void;
  initialData?: Schedule | null;
  title?: string;
}

export function ScheduleFormModal({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  title = 'Buat Jadwal Posyandu Baru',
}: ScheduleFormModalProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ScheduleFormValues>({
    resolver: zodResolver(scheduleSchema),
    defaultValues: {
      title: '',
      activity_date: '',
      start_time: '08:00',
      end_time: '11:30',
      quota: 30,
      status: 'Open',
    },
  });

  useEffect(() => {
    if (initialData) {
      reset({
        title: initialData.title,
        activity_date: initialData.activity_date,
        start_time: initialData.start_time,
        end_time: initialData.end_time,
        quota: initialData.quota,
        status: initialData.status,
      });
    } else {
      reset({
        title: 'Posyandu Melati',
        activity_date: '',
        start_time: '08:00',
        end_time: '11:30',
        quota: 30,
        status: 'Open',
      });
    }
  }, [initialData, reset, isOpen]);

  const handleFormSubmit = (data: ScheduleFormValues) => {
    onSubmit(data);
    onClose();
  };

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title={title} maxWidth="lg">
      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
        {/* Title */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Judul Kegiatan / Posyandu *
          </label>
          <Input
            placeholder="Contoh: Posyandu Balita Melati - Agustus 2026"
            icon={<FileText className="h-4 w-4" />}
            error={errors.title?.message}
            {...register('title')}
          />
        </div>

        {/* Date & Quota */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Tanggal Pelaksanaan *
            </label>
            <Input
              type="date"
              icon={<Calendar className="h-4 w-4" />}
              error={errors.activity_date?.message}
              {...register('activity_date')}
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Kuota Pendaftaran *
            </label>
            <Input
              type="number"
              min={1}
              icon={<Users className="h-4 w-4" />}
              error={errors.quota?.message}
              {...register('quota')}
            />
          </div>
        </div>

        {/* Times */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Jam Mulai *</label>
            <Input
              type="time"
              icon={<Clock className="h-4 w-4" />}
              error={errors.start_time?.message}
              {...register('start_time')}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Jam Selesai *</label>
            <Input
              type="time"
              icon={<Clock className="h-4 w-4" />}
              error={errors.end_time?.message}
              {...register('end_time')}
            />
          </div>
        </div>

        {/* Status */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Status Pendaftaran</label>
          <select
            className="flex h-10 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 shadow-sm"
            {...register('status')}
          >
            <option value="Open">Buka (Open)</option>
            <option value="Closed">Tutup (Closed)</option>
          </select>
        </div>

        {/* Action buttons */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
          <Button type="button" variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" disabled={isSubmitting} className="bg-teal-600 hover:bg-teal-700">
            {initialData ? 'Simpan Perubahan' : 'Buat Jadwal'}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
