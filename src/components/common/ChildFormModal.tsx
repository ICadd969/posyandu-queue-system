'use client';

import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Child, Gender } from '@/types';
import { Dialog } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { calculateAge } from '@/lib/utils';
import { Baby, Calendar, FileText, Home, Sparkles } from 'lucide-react';

const childSchema = z.object({
  full_name: z.string().min(3, 'Nama lengkap minimal 3 karakter'),
  gender: z.enum(['Laki-laki', 'Perempuan'], { required_error: 'Pilih jenis kelamin' }),
  birth_date: z.string().min(1, 'Tanggal lahir wajib diisi'),
  kk_number: z
    .string()
    .length(16, 'Nomor KK harus 16 digit angka')
    .regex(/^\d+$/, 'Nomor KK hanya boleh berisi angka'),
  rt: z.string().min(1, 'RT wajib diisi'),
  rw: z.string().min(1, 'RW wajib diisi'),
});

type ChildFormValues = z.infer<typeof childSchema>;

interface ChildFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: ChildFormValues) => void;
  initialData?: Child | null;
  title?: string;
}

export function ChildFormModal({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  title = 'Tambah Data Anak',
}: ChildFormModalProps) {
  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ChildFormValues>({
    resolver: zodResolver(childSchema),
    defaultValues: {
      full_name: '',
      gender: 'Laki-laki',
      birth_date: '',
      kk_number: '',
      rt: '001',
      rw: '001',
    },
  });

  const birthDateValue = watch('birth_date');
  const calculatedAge = birthDateValue ? calculateAge(birthDateValue) : null;

  useEffect(() => {
    if (initialData) {
      reset({
        full_name: initialData.full_name,
        gender: initialData.gender,
        birth_date: initialData.birth_date,
        kk_number: initialData.kk_number,
        rt: initialData.rt,
        rw: initialData.rw,
      });
    } else {
      reset({
        full_name: '',
        gender: 'Laki-laki',
        birth_date: '',
        kk_number: '',
        rt: '001',
        rw: '001',
      });
    }
  }, [initialData, reset, isOpen]);

  const handleFormSubmit = (data: ChildFormValues) => {
    onSubmit(data);
    onClose();
  };

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title={title} maxWidth="lg">
      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
        {/* Full Name */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Nama Lengkap Anak *
          </label>
          <Input
            placeholder="Contoh: Ananda Rizky Pratama"
            icon={<Baby className="h-4 w-4" />}
            error={errors.full_name?.message}
            {...register('full_name')}
          />
        </div>

        {/* Gender & Birth Date */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Jenis Kelamin *
            </label>
            <select
              className="flex h-10 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 shadow-sm"
              {...register('gender')}
            >
              <option value="Laki-laki">Laki-laki</option>
              <option value="Perempuan">Perempuan</option>
            </select>
            {errors.gender && <p className="mt-1 text-xs text-rose-600">{errors.gender.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Tanggal Lahir *
            </label>
            <Input
              type="date"
              icon={<Calendar className="h-4 w-4" />}
              error={errors.birth_date?.message}
              {...register('birth_date')}
            />
          </div>
        </div>

        {/* Dynamic Calculated Age Preview Banner */}
        {calculatedAge && birthDateValue && (
          <div className="flex items-center gap-2 p-3 rounded-xl bg-teal-50 border border-teal-200 text-teal-900 text-xs">
            <Sparkles className="h-4 w-4 text-teal-600 shrink-0" />
            <div>
              <span className="font-semibold">Usia Terkalkulasi Otomatis: </span>
              <span className="font-bold text-teal-700">{calculatedAge.formatted}</span>
            </div>
          </div>
        )}

        {/* KK Number */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Nomor Kartu Keluarga (KK - 16 Digit) *
          </label>
          <Input
            placeholder="320101xxxxxxxxxx"
            maxLength={16}
            icon={<FileText className="h-4 w-4" />}
            error={errors.kk_number?.message}
            {...register('kk_number')}
          />
        </div>

        {/* RT & RW */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">RT *</label>
            <Input
              placeholder="001"
              icon={<Home className="h-4 w-4" />}
              error={errors.rt?.message}
              {...register('rt')}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">RW *</label>
            <Input
              placeholder="005"
              icon={<Home className="h-4 w-4" />}
              error={errors.rw?.message}
              {...register('rw')}
            />
          </div>
        </div>

        {/* Submit Buttons */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
          <Button type="button" variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" disabled={isSubmitting} className="bg-teal-600 hover:bg-teal-700">
            {initialData ? 'Simpan Perubahan' : 'Tambah Anak'}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
