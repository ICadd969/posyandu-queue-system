'use client';

import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { dataService } from '@/services/dataService';
import { useToast } from '@/components/ui/toast';
import { Stethoscope } from 'lucide-react';

export default function PendataanPemeriksaanPage() {
  const toast = useToast();
  const queryClient = useQueryClient();

  const { data: participants = [] } = useQuery({
    queryKey: ['participants'],
    queryFn: () => dataService.getParticipants(),
  });

  const [participantId, setParticipantId] = useState('');
  const [examDate, setExamDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [weightKg, setWeightKg] = useState('');
  const [heightCm, setHeightCm] = useState('');
  const [bloodPressure, setBloodPressure] = useState('');
  const [temperatureC, setTemperatureC] = useState('');
  const [clinicalNotes, setClinicalNotes] = useState('');
  const [complaints, setComplaints] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!participantId) {
      toast.error('Pilih Peserta', 'Silakan pilih peserta terlebih dahulu.');
      return;
    }

    setLoading(true);
    try {
      await dataService.createExamination({
        participant_id: participantId,
        exam_date: examDate,
        weight_kg: weightKg ? Number(weightKg) : null,
        height_cm: heightCm ? Number(heightCm) : null,
        blood_pressure: bloodPressure,
        temperature_c: temperatureC ? Number(temperatureC) : null,
        clinical_notes: clinicalNotes,
        complaints: complaints || '-',
      });
      toast.success('Pemeriksaan Disimpan', 'Data pemeriksaan berhasil dicatat ke Turso.');
      setWeightKg('');
      setHeightCm('');
      setBloodPressure('');
      setTemperatureC('');
      setClinicalNotes('');
      setComplaints('');
      await queryClient.invalidateQueries({ queryKey: ['examinations'] });
    } catch (err: any) {
      toast.error('Gagal Menyimpan', err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-5">
      <div>
        <h1 className="text-xl font-black text-white flex items-center gap-2">
          <Stethoscope className="h-5 w-5 text-sky-400" /> Pendataan / Pemeriksaan Kesehatan
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Catat hasil pengukuran berat badan, tinggi badan, tekanan darah, suhu, dan keterangan klinis.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl bg-[#111b2e] border border-slate-800/90 p-6 space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Peserta *</label>
            <select
              value={participantId}
              onChange={e => setParticipantId(e.target.value)}
              required
              className="w-full h-10 rounded-xl bg-[#0b1322] border border-slate-700/80 px-3 text-xs text-white focus:outline-none focus:border-sky-500"
            >
              <option value="">-- Pilih Peserta --</option>
              {participants.map(p => (
                <option key={p.id} value={p.id}>
                  {p.full_name} ({p.category} - {p.nik})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Tanggal Pemeriksaan *</label>
            <input
              type="date"
              value={examDate}
              onChange={e => setExamDate(e.target.value)}
              required
              className="w-full h-10 rounded-xl bg-[#0b1322] border border-slate-700/80 px-3 text-xs text-white focus:outline-none focus:border-sky-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">BB (kg)</label>
            <input
              type="number"
              step="0.1"
              value={weightKg}
              onChange={e => setWeightKg(e.target.value)}
              placeholder="70"
              className="w-full h-10 rounded-xl bg-[#0b1322] border border-slate-700/80 px-3 text-xs text-white focus:outline-none focus:border-sky-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">TB (cm)</label>
            <input
              type="number"
              step="0.1"
              value={heightCm}
              onChange={e => setHeightCm(e.target.value)}
              placeholder="165"
              className="w-full h-10 rounded-xl bg-[#0b1322] border border-slate-700/80 px-3 text-xs text-white focus:outline-none focus:border-sky-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">TD (mmHg)</label>
            <input
              value={bloodPressure}
              onChange={e => setBloodPressure(e.target.value)}
              placeholder="120/80"
              className="w-full h-10 rounded-xl bg-[#0b1322] border border-slate-700/80 px-3 text-xs text-white focus:outline-none focus:border-sky-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Suhu (°C)</label>
            <input
              type="number"
              step="0.1"
              value={temperatureC}
              onChange={e => setTemperatureC(e.target.value)}
              placeholder="36.5"
              className="w-full h-10 rounded-xl bg-[#0b1322] border border-slate-700/80 px-3 text-xs text-white focus:outline-none focus:border-sky-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">
            Keterangan Klinis
          </label>
          <input
            value={clinicalNotes}
            onChange={e => setClinicalNotes(e.target.value)}
            placeholder="Contoh: UK: 24M | LILA: 25 cm atau Hb: 12 g/dL"
            className="w-full h-10 rounded-xl bg-[#0b1322] border border-slate-700/80 px-3 text-xs text-white focus:outline-none focus:border-sky-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">
            Catatan / Keluhan
          </label>
          <input
            value={complaints}
            onChange={e => setComplaints(e.target.value)}
            placeholder="Contoh: mual, pusing atau -"
            className="w-full h-10 rounded-xl bg-[#0b1322] border border-slate-700/80 px-3 text-xs text-white focus:outline-none focus:border-sky-500"
          />
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition-colors"
          >
            {loading ? 'Menyimpan...' : 'Simpan Pemeriksaan'}
          </button>
        </div>
      </form>
    </div>
  );
}
