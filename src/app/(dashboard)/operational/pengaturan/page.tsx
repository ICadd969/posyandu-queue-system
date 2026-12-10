'use client';

import React, { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { dataService } from '@/services/dataService';
import { useToast } from '@/components/ui/toast';
import { Settings } from 'lucide-react';

export default function PengaturanPage() {
  const toast = useToast();
  const queryClient = useQueryClient();

  const { data: settings } = useQuery({
    queryKey: ['settings'],
    queryFn: () => dataService.getSettings(),
  });

  const [appName, setAppName] = useState('SIDIPAKE');
  const [appSubtitle, setAppSubtitle] = useState('Sistem Digital Posyandu Kecubung');
  const [kelurahan, setKelurahan] = useState('Kel. Karang Tengah');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (settings) {
      setAppName(settings.app_name);
      setAppSubtitle(settings.app_subtitle);
      setKelurahan(settings.kelurahan);
    }
  }, [settings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await dataService.updateSettings({
        app_name: appName,
        app_subtitle: appSubtitle,
        kelurahan,
      });
      toast.success('Pengaturan Disimpan', 'Identitas Posyandu berhasil diperbarui.');
      await queryClient.invalidateQueries({ queryKey: ['settings'] });
    } catch (err: any) {
      toast.error('Gagal Menyimpan', err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-xl space-y-5">
      <div>
        <h1 className="text-xl font-black text-white flex items-center gap-2">
          <Settings className="h-5 w-5 text-sky-400" /> Pengaturan Sistem
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Ubah nama aplikasi, nama Posyandu, dan kelurahan yang tampil di sidebar &amp; header.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="rounded-2xl bg-[#111b2e] border border-slate-800/90 p-6 space-y-4"
      >
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">Nama Aplikasi</label>
          <input
            value={appName}
            onChange={e => setAppName(e.target.value)}
            required
            className="w-full h-10 rounded-xl bg-[#0b1322] border border-slate-700/80 px-3 text-xs text-white focus:outline-none focus:border-sky-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">Nama Posyandu / Subjudul</label>
          <input
            value={appSubtitle}
            onChange={e => setAppSubtitle(e.target.value)}
            required
            className="w-full h-10 rounded-xl bg-[#0b1322] border border-slate-700/80 px-3 text-xs text-white focus:outline-none focus:border-sky-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">Kelurahan</label>
          <input
            value={kelurahan}
            onChange={e => setKelurahan(e.target.value)}
            required
            className="w-full h-10 rounded-xl bg-[#0b1322] border border-slate-700/80 px-3 text-xs text-white focus:outline-none focus:border-sky-500"
          />
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition-colors"
          >
            {saving ? 'Menyimpan...' : 'Simpan Pengaturan'}
          </button>
        </div>
      </form>
    </div>
  );
}
