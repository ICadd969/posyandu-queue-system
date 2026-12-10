'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { dataService } from '@/services/dataService';
import { Gender, ParticipantCategory } from '@/types';
import { useToast } from '@/components/ui/toast';
import { UserPlus } from 'lucide-react';

export default function PendaftaranPesertaPage() {
  const toast = useToast();
  const router = useRouter();
  const queryClient = useQueryClient();

  const [nik, setNik] = useState('');
  const [fullName, setFullName] = useState('');
  const [category, setCategory] = useState<ParticipantCategory>('Balita');
  const [gender, setGender] = useState<Gender>('Laki-laki');
  const [birthDate, setBirthDate] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [rt, setRt] = useState('001');
  const [rw, setRw] = useState('001');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await dataService.createParticipant({
        nik,
        full_name: fullName,
        category,
        gender,
        birth_date: birthDate,
        phone,
        address,
        rt,
        rw,
      });
      toast.success('Peserta Terdaftar', `${fullName} berhasil ditambahkan.`);
      await queryClient.invalidateQueries({ queryKey: ['participants'] });
      router.push('/operational/peserta');
    } catch (err: any) {
      toast.error('Gagal Mendaftar', err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-5">
      <div>
        <h1 className="text-xl font-black text-white flex items-center gap-2">
          <UserPlus className="h-5 w-5 text-sky-400" /> Pendaftaran Peserta Posyandu
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Daftarkan peserta baru kategori Balita, Ibu Hamil, Remaja, atau Lansia.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl bg-[#111b2e] border border-slate-800/90 p-6 space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">NIK *</label>
            <input
              value={nik}
              onChange={e => setNik(e.target.value)}
              placeholder="16 digit NIK"
              required
              className="w-full h-10 rounded-xl bg-[#0b1322] border border-slate-700/80 px-3 text-xs text-white focus:outline-none focus:border-sky-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Nama Lengkap *</label>
            <input
              value={fullName}
              onChange={e => setFullName(e.target.value)}
              placeholder="Nama lengkap peserta"
              required
              className="w-full h-10 rounded-xl bg-[#0b1322] border border-slate-700/80 px-3 text-xs text-white focus:outline-none focus:border-sky-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Kategori *</label>
            <select
              value={category}
              onChange={e => setCategory(e.target.value as ParticipantCategory)}
              className="w-full h-10 rounded-xl bg-[#0b1322] border border-slate-700/80 px-3 text-xs text-white focus:outline-none focus:border-sky-500"
            >
              <option value="Balita">Balita</option>
              <option value="Ibu Hamil">Ibu Hamil</option>
              <option value="Remaja">Remaja</option>
              <option value="Lansia">Lansia</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Jenis Kelamin *</label>
            <select
              value={gender}
              onChange={e => setGender(e.target.value as Gender)}
              className="w-full h-10 rounded-xl bg-[#0b1322] border border-slate-700/80 px-3 text-xs text-white focus:outline-none focus:border-sky-500"
            >
              <option value="Laki-laki">Laki-laki</option>
              <option value="Perempuan">Perempuan</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Tanggal Lahir *</label>
            <input
              type="date"
              value={birthDate}
              onChange={e => setBirthDate(e.target.value)}
              required
              className="w-full h-10 rounded-xl bg-[#0b1322] border border-slate-700/80 px-3 text-xs text-white focus:outline-none focus:border-sky-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">No. HP / WhatsApp</label>
            <input
              value={phone}
              onChange={e => setPhone(e.target.value)}
              placeholder="0812..."
              className="w-full h-10 rounded-xl bg-[#0b1322] border border-slate-700/80 px-3 text-xs text-white focus:outline-none focus:border-sky-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">RT</label>
            <input
              value={rt}
              onChange={e => setRt(e.target.value)}
              className="w-full h-10 rounded-xl bg-[#0b1322] border border-slate-700/80 px-3 text-xs text-white focus:outline-none focus:border-sky-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">RW</label>
            <input
              value={rw}
              onChange={e => setRw(e.target.value)}
              className="w-full h-10 rounded-xl bg-[#0b1322] border border-slate-700/80 px-3 text-xs text-white focus:outline-none focus:border-sky-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">Alamat</label>
          <input
            value={address}
            onChange={e => setAddress(e.target.value)}
            placeholder="Alamat lengkap"
            className="w-full h-10 rounded-xl bg-[#0b1322] border border-slate-700/80 px-3 text-xs text-white focus:outline-none focus:border-sky-500"
          />
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition-colors"
          >
            {loading ? 'Menyimpan...' : 'Simpan Peserta'}
          </button>
        </div>
      </form>
    </div>
  );
}
