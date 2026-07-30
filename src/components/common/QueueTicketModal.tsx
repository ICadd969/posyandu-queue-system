'use client';

import React from 'react';
import { Registration } from '@/types';
import { Dialog } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatDate, formatTime, getStatusBadgeVariant } from '@/lib/utils';
import { Baby, Calendar, Clock, Download, HeartPulse, Printer, User, QrCode } from 'lucide-react';

interface QueueTicketModalProps {
  isOpen: boolean;
  onClose: () => void;
  registration: Registration | null;
}

export function QueueTicketModal({ isOpen, onClose, registration }: QueueTicketModalProps) {
  if (!registration) return null;

  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Tiket Antrian Digital" maxWidth="md">
      <div id="printable-ticket" className="p-4 rounded-2xl bg-gradient-to-br from-teal-600 via-teal-700 to-teal-900 text-white shadow-xl relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute -right-12 -bottom-12 w-48 h-48 rounded-full bg-white/10 blur-2xl pointer-events-none" />

        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/20">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-white/20 backdrop-blur-md">
              <HeartPulse className="h-6 w-6 text-white" />
            </div>
            <div>
              <h4 className="font-extrabold text-base leading-tight">POSYANDU DIGITAL</h4>
              <p className="text-[10px] text-teal-100 uppercase tracking-widest">Kartu Nomor Antrian</p>
            </div>
          </div>
          <Badge className={getStatusBadgeVariant(registration.status)}>
            {registration.status === 'Waiting' ? 'Menunggu' : registration.status === 'Completed' ? 'Selesai' : 'Dibatalkan'}
          </Badge>
        </div>

        {/* Big Queue Number */}
        <div className="my-6 text-center bg-white/10 backdrop-blur-md rounded-2xl py-6 border border-white/10">
          <span className="text-xs uppercase tracking-widest text-teal-100 font-semibold block">Nomor Antrian Anda</span>
          <span className="text-6xl font-black tracking-tight text-white drop-shadow-md my-1 block">
            {registration.queue_number}
          </span>
          <span className="text-[11px] text-teal-200">
            Dibuat: {formatDate(registration.created_at)}
          </span>
        </div>

        {/* Detail Info */}
        <div className="space-y-3 bg-white/10 backdrop-blur-md p-4 rounded-xl text-xs border border-white/10">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-teal-100">
              <Baby className="h-4 w-4 text-teal-200" /> Nama Anak:
            </span>
            <span className="font-bold text-white text-sm">{registration.child?.full_name}</span>
          </div>

          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-teal-100">
              <User className="h-4 w-4 text-teal-200" /> Orang Tua:
            </span>
            <span className="font-semibold text-white">{registration.parent?.full_name || registration.child?.parent_name}</span>
          </div>

          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-teal-100">
              <Calendar className="h-4 w-4 text-teal-200" /> Tanggal Posyandu:
            </span>
            <span className="font-semibold text-white">
              {registration.schedule ? formatDate(registration.schedule.activity_date) : '-'}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-teal-100">
              <Clock className="h-4 w-4 text-teal-200" /> Jam Pelayanan:
            </span>
            <span className="font-semibold text-white">
              {registration.schedule
                ? `${formatTime(registration.schedule.start_time)} - ${formatTime(registration.schedule.end_time)}`
                : '-'}
            </span>
          </div>
        </div>

        {/* QR Code graphic */}
        <div className="mt-4 flex items-center justify-between pt-3 border-t border-white/20 text-[11px] text-teal-100">
          <div>
            <p className="font-semibold">Simpan tiket ini untuk tunjukkan ke petugas Posyandu.</p>
            <p className="text-[10px] text-teal-200">No. KK: {registration.child?.kk_number}</p>
          </div>
          <div className="p-2 bg-white rounded-lg shadow-sm">
            <QrCode className="h-10 w-10 text-slate-800" />
          </div>
        </div>
      </div>

      {/* Modal Actions */}
      <div className="mt-6 flex items-center justify-end gap-3">
        <Button variant="outline" onClick={handlePrint} className="gap-2">
          <Printer className="h-4 w-4" /> Cetak Tiket
        </Button>
        <Button onClick={onClose} className="bg-teal-600 hover:bg-teal-700">
          Tutup
        </Button>
      </div>
    </Dialog>
  );
}
