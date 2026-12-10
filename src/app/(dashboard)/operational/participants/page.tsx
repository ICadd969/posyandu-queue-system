'use client';

import React, { useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { dataService } from '@/services/dataService';
import { QueueStatus, Registration } from '@/types';
import { useToast } from '@/components/ui/toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { QueueTicketModal } from '@/components/common/QueueTicketModal';
import { formatDate, getStatusBadgeVariant } from '@/lib/utils';
import {
  ArrowUpDown,
  Filter,
  QrCode,
  Search,
  Users,
} from 'lucide-react';

export default function OperationalParticipantsPage() {
  const toast = useToast();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [selectedScheduleId, setSelectedScheduleId] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [sortField, setSortField] = useState<'queue_number' | 'created_at' | 'child_name'>('created_at');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  const [selectedTicket, setSelectedTicket] = useState<Registration | null>(null);

  const { data: schedules = [] } = useQuery({
    queryKey: ['schedules'],
    queryFn: () => dataService.getSchedules(),
  });

  // Fetch all registrations enriched
  const { data: allRegistrations = [] } = useQuery({
    queryKey: ['registrations', 'participants', selectedScheduleId, search],
    queryFn: () =>
      dataService.getRegistrations(
        undefined,
        selectedScheduleId === 'all' ? undefined : selectedScheduleId,
        search
      ),
  });

  // Filter by status
  const filteredRegistrations = useMemo(() => {
    let result = [...allRegistrations];
    if (selectedStatus !== 'all') {
      result = result.filter(r => r.status === selectedStatus);
    }

    // Sorting
    return result.sort((a, b) => {
      if (sortField === 'queue_number') {
        const numA = parseInt(a.queue_number.replace(/\D/g, ''), 10) || 0;
        const numB = parseInt(b.queue_number.replace(/\D/g, ''), 10) || 0;
        return sortOrder === 'asc' ? numA - numB : numB - numA;
      } else if (sortField === 'child_name') {
        const nameA = a.child?.full_name || '';
        const nameB = b.child?.full_name || '';
        return sortOrder === 'asc' ? nameA.localeCompare(nameB) : nameB.localeCompare(nameA);
      } else {
        const dateA = new Date(a.created_at).getTime();
        const dateB = new Date(b.created_at).getTime();
        return sortOrder === 'asc' ? dateA - dateB : dateB - dateA;
      }
    });
  }, [allRegistrations, selectedStatus, sortField, sortOrder]);

  // Pagination calculation
  const totalPages = Math.ceil(filteredRegistrations.length / pageSize) || 1;
  const paginatedRegistrations = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredRegistrations.slice(start, start + pageSize);
  }, [filteredRegistrations, currentPage, pageSize]);

  const toggleSort = (field: 'queue_number' | 'created_at' | 'child_name') => {
    if (sortField === field) {
      setSortOrder(prev => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const handleStatusChange = async (id: string, status: QueueStatus) => {
    try {
      await dataService.updateRegistrationStatus(id, status);
      toast.success('Status Diperbarui', `Status antrian berhasil diubah ke ${status}.`);
      await queryClient.invalidateQueries({ queryKey: ['registrations'] });
      await queryClient.invalidateQueries({ queryKey: ['stats'] });
      await queryClient.invalidateQueries({ queryKey: ['schedules'] });
    } catch (err: any) {
      toast.error('Gagal', err.message);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-4 border-b border-slate-200">
        <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
          <Users className="h-7 w-7 text-teal-600" /> Data Peserta & Pendaftaran Antrian
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Cari peserta berdasarkan Nama Orang Tua, Nama Anak, Nomor KK, atau Nomor Antrian.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <Card className="border-slate-200 shadow-sm">
        <CardContent className="p-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Multi-field Search Input */}
            <div className="md:col-span-1">
              <label className="block text-xs font-bold text-slate-700 mb-1">Pencarian Peserta</label>
              <Input
                placeholder="Cari Orang Tua, Anak, KK, No. Antrian..."
                value={search}
                onChange={e => {
                  setSearch(e.target.value);
                  setCurrentPage(1);
                }}
                icon={<Search className="h-4 w-4" />}
              />
            </div>

            {/* Filter Schedule */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Filter Sesi Posyandu</label>
              <select
                value={selectedScheduleId}
                onChange={e => {
                  setSelectedScheduleId(e.target.value);
                  setCurrentPage(1);
                }}
                className="flex h-10 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 shadow-sm"
              >
                <option value="all">Semua Sesi Posyandu</option>
                {schedules.map(sched => (
                  <option key={sched.id} value={sched.id}>
                    {sched.title}
                  </option>
                ))}
              </select>
            </div>

            {/* Filter Status */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Filter Status Antrian</label>
              <select
                value={selectedStatus}
                onChange={e => {
                  setSelectedStatus(e.target.value);
                  setCurrentPage(1);
                }}
                className="flex h-10 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 shadow-sm"
              >
                <option value="all">Semua Status</option>
                <option value="Waiting">Menunggu (Waiting)</option>
                <option value="Completed">Selesai (Completed)</option>
                <option value="Cancelled">Dibatalkan (Cancelled)</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Participants Table */}
      <Card className="border-slate-200 shadow-sm">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>
                  <button
                    onClick={() => toggleSort('queue_number')}
                    className="flex items-center gap-1 font-bold text-slate-700 hover:text-teal-600"
                  >
                    No. Antrian <ArrowUpDown className="h-3.5 w-3.5" />
                  </button>
                </TableHead>
                <TableHead>
                  <button
                    onClick={() => toggleSort('child_name')}
                    className="flex items-center gap-1 font-bold text-slate-700 hover:text-teal-600"
                  >
                    Data Anak & Usia <ArrowUpDown className="h-3.5 w-3.5" />
                  </button>
                </TableHead>
                <TableHead>Orang Tua & KK / Alamat</TableHead>
                <TableHead>Jadwal Posyandu</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Tiket / Akses</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedRegistrations.length > 0 ? (
                paginatedRegistrations.map(reg => (
                  <TableRow key={reg.id}>
                    <TableCell className="font-black text-teal-700 text-base">
                      {reg.queue_number}
                    </TableCell>
                    <TableCell>
                      <div className="font-bold text-slate-900 text-sm">{reg.child?.full_name}</div>
                      <div className="text-xs text-teal-700 font-semibold">
                        {reg.child?.gender} • {reg.child?.age?.formatted}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="font-semibold text-slate-800 text-xs">
                        {reg.parent?.full_name || reg.child?.parent_name}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        KK: {reg.child?.kk_number} (RT {reg.child?.rt}/RW {reg.child?.rw})
                      </div>
                    </TableCell>
                    <TableCell className="text-xs text-slate-600">
                      <div>{reg.schedule?.title}</div>
                      <div className="text-[11px] text-slate-400">
                        {formatDate(reg.schedule?.activity_date || '')}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusBadgeVariant(reg.status)}>
                        {reg.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedTicket(reg)}
                        className="h-8 text-xs gap-1 border-slate-300"
                      >
                        <QrCode className="h-3.5 w-3.5 text-teal-600" /> Tiket
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-12 text-slate-500 text-xs italic">
                    Tidak ada data peserta yang cocok dengan pencarian / filter.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between p-4 border-t border-slate-200">
              <span className="text-xs text-slate-500">
                Menampilkan Halaman <strong className="text-slate-800">{currentPage}</strong> dari{' '}
                <strong className="text-slate-800">{totalPages}</strong> (Total {filteredRegistrations.length} Peserta)
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  className="h-8 text-xs"
                >
                  Sebelumnya
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  className="h-8 text-xs"
                >
                  Selanjutnya
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Ticket Modal */}
      <QueueTicketModal
        isOpen={!!selectedTicket}
        onClose={() => setSelectedTicket(null)}
        registration={selectedTicket}
      />
    </div>
  );
}
