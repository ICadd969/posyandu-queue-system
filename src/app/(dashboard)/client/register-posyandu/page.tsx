'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/features/auth/AuthProvider';
import { dataService } from '@/services/dataService';
import { Registration } from '@/types';
import { useToast } from '@/components/ui/toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { QueueTicketModal } from '@/components/common/QueueTicketModal';
import { formatDate, formatTime, isRegistrationAllowed } from '@/lib/utils';
import { AlertCircle, Baby, Calendar, ShieldAlert } from 'lucide-react';

function RegisterFormContent() {
  const { user } = useAuth();
  const toast = useToast();
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();
  const defaultScheduleId = searchParams.get('scheduleId');

  const { data: children = [] } = useQuery({
    queryKey: ['children', user?.id],
    queryFn: () => dataService.getChildren(user?.id),
    enabled: !!user?.id,
  });

  const { data: schedules = [] } = useQuery({
    queryKey: ['schedules'],
    queryFn: () => dataService.getSchedules(),
    enabled: !!user?.id,
  });

  const [selectedScheduleId, setSelectedScheduleId] = useState<string>(defaultScheduleId || '');
  const [selectedChildId, setSelectedChildId] = useState<string>('');
  const [createdTicket, setCreatedTicket] = useState<Registration | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!selectedScheduleId && schedules.length > 0) {
      setSelectedScheduleId(
        defaultScheduleId || schedules.find(s => s.status === 'Open')?.id || ''
      );
    }
  }, [schedules, defaultScheduleId, selectedScheduleId]);

  useEffect(() => {
    if (!selectedChildId && children.length > 0) {
      setSelectedChildId(children[0].id);
    }
  }, [children, selectedChildId]);

  const selectedSchedule = schedules.find(s => s.id === selectedScheduleId);

  // Business Rule Checks
  const canRegisterDate = selectedSchedule ? isRegistrationAllowed(selectedSchedule.activity_date) : false;
  const isQuotaAvailable = selectedSchedule ? (selectedSchedule.remaining_quota || 0) > 0 : false;
  const isScheduleOpen = selectedSchedule?.status === 'Open';

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedScheduleId || !selectedChildId) {
      toast.error('Pilih Jadwal & Anak', 'Silakan pilih jadwal dan anak yang ingin didaftarkan.');
      return;
    }

    setLoading(true);
    try {
      const registration = await dataService.createRegistration(selectedChildId, selectedScheduleId);
      toast.success(
        'Pendaftaran Berhasil!',
        `Nomor antrian anak Anda adalah ${registration.queue_number}`
      );
      setCreatedTicket(registration);
      await queryClient.invalidateQueries({ queryKey: ['schedules'] });
      await queryClient.invalidateQueries({ queryKey: ['registrations'] });
    } catch (err: any) {
      toast.error('Pendaftaran Gagal', err.message || 'Terjadi kesalahan.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Card className="border-slate-200 shadow-md">
        <CardHeader>
          <CardTitle className="text-lg font-bold">Formulir Pendaftaran Antrian</CardTitle>
          <CardDescription className="text-xs">
            Lengkapi data di bawah ini untuk mengambil nomor urut antrian
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleRegisterSubmit} className="space-y-6">
            {/* Step 1: Select Schedule */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">
                1. Pilih Jadwal Posyandu *
              </label>
              <div className="space-y-3">
                {schedules.map(sched => {
                  const allowedDate = isRegistrationAllowed(sched.activity_date);
                  const isSelected = selectedScheduleId === sched.id;
                  const isFull = (sched.remaining_quota || 0) <= 0;

                  return (
                    <div
                      key={sched.id}
                      onClick={() => {
                        if (sched.status === 'Open' && allowedDate && !isFull) {
                          setSelectedScheduleId(sched.id);
                        }
                      }}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 ${
                        isSelected
                          ? 'border-teal-600 bg-teal-50/70 shadow-sm ring-2 ring-teal-500/20'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      } ${(!allowedDate || sched.status === 'Closed' || isFull) ? 'opacity-60 bg-slate-50 cursor-not-allowed' : ''}`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-slate-900 text-sm">{sched.title}</h4>
                          <Badge
                            className={
                              sched.status === 'Open' && allowedDate && !isFull
                                ? 'bg-teal-100 text-teal-800'
                                : 'bg-rose-100 text-rose-800'
                            }
                          >
                            {sched.status === 'Closed'
                              ? 'Tutup'
                              : !allowedDate
                              ? 'Lewat Batas H-1'
                              : isFull
                              ? 'Kuota Penuh'
                              : 'Buka Pendaftaran'}
                          </Badge>
                        </div>

                        <p className="text-xs text-slate-500 flex items-center gap-2">
                          <span>📅 {formatDate(sched.activity_date)}</span>
                          <span>•</span>
                          <span>⏰ {formatTime(sched.start_time)} - {formatTime(sched.end_time)}</span>
                        </p>
                      </div>

                      <div className="text-right sm:text-right">
                        <span className="text-xs text-slate-500 block">Sisa Kuota:</span>
                        <span className="text-sm font-black text-teal-700">
                          {sched.remaining_quota} / {sched.quota}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Validation warning if schedule ineligible */}
            {selectedSchedule && (!canRegisterDate || !isScheduleOpen || !isQuotaAvailable) && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-rose-600 shrink-0" />
                <span>
                  {!canRegisterDate
                    ? 'Jadwal ini tidak dapat dipilih karena pendaftaran sudah ditutup (Minimal H-1 sebelum kegiatan).'
                    : !isScheduleOpen
                    ? 'Jadwal Posyandu ini sedang ditutup oleh petugas.'
                    : 'Kuota pendaftaran untuk jadwal ini sudah habis.'}
                </span>
              </div>
            )}

            {/* Step 2: Select Child */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">
                2. Pilih Anak Yang Ingin Didaftarkan *
              </label>

              {children.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {children.map(child => {
                    const isSelected = selectedChildId === child.id;
                    return (
                      <div
                        key={child.id}
                        onClick={() => setSelectedChildId(child.id)}
                        className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                          isSelected
                            ? 'border-teal-600 bg-teal-50/70 shadow-sm ring-2 ring-teal-500/20'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center font-bold">
                            <Baby className="h-5 w-5" />
                          </div>
                          <div>
                            <h5 className="font-bold text-slate-900 text-sm">{child.full_name}</h5>
                            <p className="text-xs text-teal-700 font-semibold">{child.age?.formatted}</p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs">
                  Anda belum mendaftarkan anak. Silakan tambah data anak di menu Data Anak terlebih dahulu.
                </div>
              )}
            </div>

            {/* Action Submit Button */}
            <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
              <Button
                type="submit"
                disabled={
                  loading ||
                  !selectedScheduleId ||
                  !selectedChildId ||
                  !canRegisterDate ||
                  !isScheduleOpen ||
                  !isQuotaAvailable
                }
                className="bg-teal-600 hover:bg-teal-700 text-white font-bold h-11 px-8 rounded-xl shadow-lg shadow-teal-600/20"
              >
                {loading ? 'Memproses Antrian...' : 'Ambil Nomor Antrian'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Ticket Modal Display on Success */}
      <QueueTicketModal
        isOpen={!!createdTicket}
        onClose={() => setCreatedTicket(null)}
        registration={createdTicket}
      />
    </>
  );
}

export default function RegisterPosyanduPage() {
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
          <Calendar className="h-7 w-7 text-teal-600" /> Pendaftaran Antrian Posyandu
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Daftarkan balita Anda ke sesi Posyandu mendatang untuk mendapatkan nomor antrian otomatis.
        </p>
      </div>

      {/* Rules Notice */}
      <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-3">
        <AlertCircle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
        <div>
          <h4 className="font-bold text-amber-950">Aturan Penting Pendaftaran:</h4>
          <ul className="list-disc list-inside mt-1 space-y-0.5 text-amber-800">
            <li>Pendaftaran <strong>HANYA TERSEDIA SEBELUM HARI H POSYANDU</strong>.</li>
            <li>Pendaftaran pada hari H Posyandu atau setelahnya secara otomatis ditutup oleh sistem.</li>
            <li>Setiap anak hanya diperbolehkan memiliki 1 pendaftaran aktif per jadwal.</li>
          </ul>
        </div>
      </div>

      <Suspense fallback={<div className="p-8 text-center text-xs text-slate-500">Memuat formulir pendaftaran...</div>}>
        <RegisterFormContent />
      </Suspense>
    </div>
  );
}
