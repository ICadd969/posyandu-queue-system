'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { dataService } from '@/services/dataService';
import { useToast } from '@/components/ui/toast';
import { Search, Trash2, UserPlus, Users } from 'lucide-react';

export default function DataPesertaPage() {
  const toast = useToast();
  const queryClient = useQueryClient();
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');

  const { data: participants = [] } = useQuery({
    queryKey: ['participants', category, search],
    queryFn: () => dataService.getParticipants(category, search),
  });

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Hapus peserta ${name}?`)) return;
    try {
      await dataService.deleteParticipant(id);
      toast.success('Peserta Dihapus', `${name} telah dihapus.`);
      await queryClient.invalidateQueries({ queryKey: ['participants'] });
      await queryClient.invalidateQueries({ queryKey: ['examinations'] });
    } catch (err: any) {
      toast.error('Gagal Menghapus', err.message);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-white flex items-center gap-2">
            <Users className="h-5 w-5 text-sky-400" /> Data Peserta Posyandu
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Daftar seluruh peserta aktif berdasarkan kategori.
          </p>
        </div>

        <Link
          href="/operational/pendaftaran"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition-colors"
        >
          <UserPlus className="h-3.5 w-3.5" /> Tambah Peserta
        </Link>
      </div>

      <div className="rounded-2xl bg-[#111b2e] border border-slate-800/90 p-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="relative">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Cari nama atau NIK..."
            className="w-full h-10 rounded-xl bg-[#0b1322] border border-slate-700/80 pl-9 pr-3 text-xs text-white focus:outline-none focus:border-sky-500"
          />
        </div>
        <select
          value={category}
          onChange={e => setCategory(e.target.value)}
          className="w-full h-10 rounded-xl bg-[#0b1322] border border-slate-700/80 px-3 text-xs text-white focus:outline-none focus:border-sky-500"
        >
          <option value="all">Semua Kategori</option>
          <option value="Balita">Balita</option>
          <option value="Ibu Hamil">Ibu Hamil</option>
          <option value="Remaja">Remaja</option>
          <option value="Lansia">Lansia</option>
        </select>
      </div>

      <div className="rounded-2xl bg-[#111b2e] border border-slate-800/90 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800/80 text-[10px] font-bold uppercase tracking-wider text-slate-400 bg-[#0d1526]">
                <th className="py-3 px-4">No</th>
                <th className="py-3 px-4">Nama Peserta</th>
                <th className="py-3 px-4">NIK</th>
                <th className="py-3 px-4">Kategori</th>
                <th className="py-3 px-4">Gender</th>
                <th className="py-3 px-4">RT/RW</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-xs">
              {participants.map((p, idx) => (
                <tr key={p.id} className="hover:bg-slate-800/30">
                  <td className="py-3 px-4 text-slate-400">{idx + 1}</td>
                  <td className="py-3 px-4 font-bold text-white">{p.full_name}</td>
                  <td className="py-3 px-4 text-slate-400 font-mono text-[11px]">{p.nik}</td>
                  <td className="py-3 px-4 text-sky-400 font-semibold">{p.category}</td>
                  <td className="py-3 px-4 text-slate-300">{p.gender}</td>
                  <td className="py-3 px-4 text-slate-400">
                    RT {p.rt} / RW {p.rw}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => handleDelete(p.id, p.full_name)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800"
                      title="Hapus"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
