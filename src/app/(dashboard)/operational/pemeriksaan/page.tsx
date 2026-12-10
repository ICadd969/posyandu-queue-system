'use client';

import React, { useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { dataService } from '@/services/dataService';
import { Examination, ParticipantCategory } from '@/types';
import { useToast } from '@/components/ui/toast';
import { Edit2, Eye, Stethoscope, Trash2, X } from 'lucide-react';

export default function PendataanPemeriksaanPage() {
  const toast = useToast();
  const queryClient = useQueryClient();

  const { data: participants = [] } = useQuery({
    queryKey: ['participants'],
    queryFn: () => dataService.getParticipants(),
  });

  const { data: examinations = [] } = useQuery({
    queryKey: ['examinations', 'all'],
    queryFn: () => dataService.getExaminations(),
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

  // Structured Posyandu fields per category
  const [balitaService, setBalitaService] = useState('rutin');
  const [headCircumference, setHeadCircumference] = useState('');
  const [nutritionStatus, setNutritionStatus] = useState('Normal');
  const [immunizationType, setImmunizationType] = useState('');
  const [vitaminADose, setVitaminADose] = useState('Kapsul Merah (200.000 IU)');
  const [pmtType, setPmtType] = useState('');

  const [gestationalAge, setGestationalAge] = useState('');
  const [lilaCm, setLilaCm] = useState('');
  const [hbLevel, setHbLevel] = useState('');
  const [ttdStatus, setTtdStatus] = useState('Diberikan');

  const [bloodSugar, setBloodSugar] = useState('');
  const [cholesterol, setCholesterol] = useState('');
  const [uricAcid, setUricAcid] = useState('');

  const [editingExam, setEditingExam] = useState<Examination | null>(null);
  const [viewingExam, setViewingExam] = useState<Examination | null>(null);

  const selectedParticipant = useMemo(
    () => participants.find(p => p.id === participantId),
    [participants, participantId]
  );

  const activeCategory: ParticipantCategory | undefined =
    editingExam?.participant?.category || selectedParticipant?.category;

  const resetForm = () => {
    setEditingExam(null);
    setParticipantId('');
    setExamDate(new Date().toISOString().split('T')[0]);
    setWeightKg('');
    setHeightCm('');
    setBloodPressure('');
    setTemperatureC('');
    setClinicalNotes('');
    setComplaints('');
    setBalitaService('rutin');
    setHeadCircumference('');
    setNutritionStatus('Normal');
    setImmunizationType('');
    setPmtType('');
    setGestationalAge('');
    setLilaCm('');
    setHbLevel('');
    setBloodSugar('');
    setCholesterol('');
    setUricAcid('');
  };

  const buildStructuredClinicalNotes = (): string => {
    if (clinicalNotes.trim()) return clinicalNotes.trim();
    if (!activeCategory) return '';

    if (activeCategory === 'Balita') {
      const parts: string[] = [];
      if (headCircumference) parts.push(`LK: ${headCircumference} cm`);
      if (nutritionStatus) parts.push(`Gizi: ${nutritionStatus}`);
      if (balitaService === 'imunisasi' && immunizationType) {
        parts.push(`Imunisasi: ${immunizationType}`);
      } else if (balitaService === 'vitamin_a') {
        parts.push(`Vit A: ${vitaminADose}`);
      } else if (balitaService === 'pmt' && pmtType) {
        parts.push(`PMT: ${pmtType}`);
      }
      return parts.join(' | ');
    }

    if (activeCategory === 'Ibu Hamil') {
      const parts: string[] = [];
      if (gestationalAge) parts.push(`UK: ${gestationalAge}M`);
      if (lilaCm) parts.push(`LILA: ${lilaCm} cm`);
      if (hbLevel) parts.push(`Hb: ${hbLevel} g/dL`);
      return parts.join(' | ');
    }

    if (activeCategory === 'Remaja') {
      const parts: string[] = [];
      if (hbLevel) parts.push(`Hb: ${hbLevel} g/dL`);
      if (ttdStatus) parts.push(`TTD: ${ttdStatus}`);
      return parts.join(' | ');
    }

    if (activeCategory === 'Lansia') {
      const parts: string[] = [];
      if (bloodSugar) parts.push(`Gula: ${bloodSugar}`);
      if (cholesterol) parts.push(`Kol: ${cholesterol}`);
      if (uricAcid) parts.push(`AU: ${uricAcid} mg/dL`);
      return parts.join(' | ');
    }

    return '';
  };

  const handleEditClick = (exam: Examination) => {
    setEditingExam(exam);
    setParticipantId(exam.participant_id);
    setExamDate(exam.exam_date);
    setWeightKg(exam.weight_kg !== null ? String(exam.weight_kg) : '');
    setHeightCm(exam.height_cm !== null ? String(exam.height_cm) : '');
    setBloodPressure(exam.blood_pressure || '');
    setTemperatureC(exam.temperature_c !== null ? String(exam.temperature_c) : '');
    setClinicalNotes(exam.clinical_notes || '');
    setComplaints(exam.complaints || '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (exam: Examination) => {
    if (!confirm(`Hapus hasil pemeriksaan ${exam.participant?.full_name} (${exam.exam_date})?`)) {
      return;
    }
    try {
      await dataService.deleteExamination(exam.id);
      toast.success('Pemeriksaan Dihapus', 'Data pemeriksaan berhasil dihapus.');
      await queryClient.invalidateQueries({ queryKey: ['examinations'] });
    } catch (err: any) {
      toast.error('Gagal Menghapus', err.message);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingExam && !participantId) {
      toast.error('Pilih Peserta', 'Silakan pilih peserta terlebih dahulu.');
      return;
    }

    const finalClinicalNotes = buildStructuredClinicalNotes();
    setLoading(true);
    try {
      if (editingExam) {
        await dataService.updateExamination(editingExam.id, {
          exam_date: examDate,
          weight_kg: weightKg ? Number(weightKg) : null,
          height_cm: heightCm ? Number(heightCm) : null,
          blood_pressure: bloodPressure,
          temperature_c: temperatureC ? Number(temperatureC) : null,
          clinical_notes: finalClinicalNotes,
          complaints: complaints || '-',
        });
        toast.success('Pemeriksaan Diperbarui', 'Perubahan hasil pemeriksaan telah disimpan.');
      } else {
        await dataService.createExamination({
          participant_id: participantId,
          exam_date: examDate,
          weight_kg: weightKg ? Number(weightKg) : null,
          height_cm: heightCm ? Number(heightCm) : null,
          blood_pressure: bloodPressure,
          temperature_c: temperatureC ? Number(temperatureC) : null,
          clinical_notes: finalClinicalNotes,
          complaints: complaints || '-',
        });
        toast.success('Pemeriksaan Disimpan', 'Data pemeriksaan berhasil dicatat ke Turso.');
      }
      resetForm();
      await queryClient.invalidateQueries({ queryKey: ['examinations'] });
    } catch (err: any) {
      toast.error('Gagal Menyimpan', err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="max-w-3xl space-y-5">
        <div>
          <h1 className="text-xl font-black text-white flex items-center gap-2">
            <Stethoscope className="h-5 w-5 text-sky-400" />
            {editingExam ? 'Edit Hasil Pemeriksaan' : 'Pendataan / Pemeriksaan Kesehatan'}
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Form pemeriksaan otomatis menyesuaikan kategori peserta (Balita, Ibu Hamil, Remaja, Lansia) agar selaras dengan Laporan Pemeriksaan.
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
                disabled={!!editingExam}
                required
                className="w-full h-10 rounded-xl bg-[#0b1322] border border-slate-700/80 px-3 text-xs text-white focus:outline-none focus:border-sky-500 disabled:opacity-60"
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

          {/* Pengukuran Fisik Umum */}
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
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">TB / PB (cm)</label>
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

          {/* Field Spesifik Kategori (sesuai Laporan Pemeriksaan) */}
          {!editingExam && activeCategory === 'Balita' && (
            <div className="p-4 rounded-xl bg-[#0b1322]/70 border border-slate-800 space-y-3">
              <div className="text-xs font-bold text-emerald-400">Detail Pemeriksaan Balita</div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Jenis Layanan Balita</label>
                  <select
                    value={balitaService}
                    onChange={e => setBalitaService(e.target.value)}
                    className="w-full h-9 rounded-lg bg-[#111b2e] border border-slate-700 px-2.5 text-xs text-white"
                  >
                    <option value="rutin">Pemeriksaan Rutin Balita</option>
                    <option value="imunisasi">Imunisasi Balita</option>
                    <option value="vitamin_a">Pemberian Vitamin A</option>
                    <option value="pmt">PMT Balita</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Lingkar Kepala (cm)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={headCircumference}
                    onChange={e => setHeadCircumference(e.target.value)}
                    placeholder="46"
                    className="w-full h-9 rounded-lg bg-[#111b2e] border border-slate-700 px-2.5 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Status Gizi / Stunting</label>
                  <select
                    value={nutritionStatus}
                    onChange={e => setNutritionStatus(e.target.value)}
                    className="w-full h-9 rounded-lg bg-[#111b2e] border border-slate-700 px-2.5 text-xs text-white"
                  >
                    <option value="Normal">Normal</option>
                    <option value="Gizi Kurang">Gizi Kurang</option>
                    <option value="Gizi Buruk">Gizi Buruk</option>
                    <option value="Stunting">Stunting</option>
                  </select>
                </div>
              </div>

              {balitaService === 'imunisasi' && (
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Jenis Imunisasi</label>
                  <input
                    value={immunizationType}
                    onChange={e => setImmunizationType(e.target.value)}
                    placeholder="Contoh: Polio 2 / DPT-HB-Hib / Campak MR"
                    className="w-full h-9 rounded-lg bg-[#111b2e] border border-slate-700 px-2.5 text-xs text-white"
                  />
                </div>
              )}

              {balitaService === 'vitamin_a' && (
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Dosis Vitamin A</label>
                  <select
                    value={vitaminADose}
                    onChange={e => setVitaminADose(e.target.value)}
                    className="w-full h-9 rounded-lg bg-[#111b2e] border border-slate-700 px-2.5 text-xs text-white"
                  >
                    <option value="Kapsul Biru (100.000 IU)">Kapsul Biru (100.000 IU - 6-11 Bln)</option>
                    <option value="Kapsul Merah (200.000 IU)">Kapsul Merah (200.000 IU - 1-5 Thn)</option>
                  </select>
                </div>
              )}

              {balitaService === 'pmt' && (
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Jenis PMT Balita</label>
                  <input
                    value={pmtType}
                    onChange={e => setPmtType(e.target.value)}
                    placeholder="Contoh: Biskuit Balita / Susu / Telur"
                    className="w-full h-9 rounded-lg bg-[#111b2e] border border-slate-700 px-2.5 text-xs text-white"
                  />
                </div>
              )}
            </div>
          )}

          {!editingExam && activeCategory === 'Ibu Hamil' && (
            <div className="p-4 rounded-xl bg-[#0b1322]/70 border border-slate-800 space-y-3">
              <div className="text-xs font-bold text-pink-400">Detail Pemeriksaan Kehamilan</div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Usia Kehamilan (Minggu)</label>
                  <input
                    type="number"
                    value={gestationalAge}
                    onChange={e => setGestationalAge(e.target.value)}
                    placeholder="24"
                    className="w-full h-9 rounded-lg bg-[#111b2e] border border-slate-700 px-2.5 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">LILA (cm)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={lilaCm}
                    onChange={e => setLilaCm(e.target.value)}
                    placeholder="25"
                    className="w-full h-9 rounded-lg bg-[#111b2e] border border-slate-700 px-2.5 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Hb (g/dL)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={hbLevel}
                    onChange={e => setHbLevel(e.target.value)}
                    placeholder="11.5"
                    className="w-full h-9 rounded-lg bg-[#111b2e] border border-slate-700 px-2.5 text-xs text-white"
                  />
                </div>
              </div>
            </div>
          )}

          {!editingExam && activeCategory === 'Remaja' && (
            <div className="p-4 rounded-xl bg-[#0b1322]/70 border border-slate-800 space-y-3">
              <div className="text-xs font-bold text-sky-400">Detail Pemeriksaan Remaja</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Hb (g/dL)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={hbLevel}
                    onChange={e => setHbLevel(e.target.value)}
                    placeholder="12"
                    className="w-full h-9 rounded-lg bg-[#111b2e] border border-slate-700 px-2.5 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Tablet Tambah Darah (TTD)</label>
                  <select
                    value={ttdStatus}
                    onChange={e => setTtdStatus(e.target.value)}
                    className="w-full h-9 rounded-lg bg-[#111b2e] border border-slate-700 px-2.5 text-xs text-white"
                  >
                    <option value="Diberikan">Diberikan</option>
                    <option value="Tidak Diberikan">Tidak Diberikan</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {!editingExam && activeCategory === 'Lansia' && (
            <div className="p-4 rounded-xl bg-[#0b1322]/70 border border-slate-800 space-y-3">
              <div className="text-xs font-bold text-amber-400">Detail Pemeriksaan Lansia</div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Gula Darah (mg/dL)</label>
                  <input
                    type="number"
                    value={bloodSugar}
                    onChange={e => setBloodSugar(e.target.value)}
                    placeholder="120"
                    className="w-full h-9 rounded-lg bg-[#111b2e] border border-slate-700 px-2.5 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Kolesterol (mg/dL)</label>
                  <input
                    type="number"
                    value={cholesterol}
                    onChange={e => setCholesterol(e.target.value)}
                    placeholder="87"
                    className="w-full h-9 rounded-lg bg-[#111b2e] border border-slate-700 px-2.5 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Asam Urat (mg/dL)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={uricAcid}
                    onChange={e => setUricAcid(e.target.value)}
                    placeholder="60"
                    className="w-full h-9 rounded-lg bg-[#111b2e] border border-slate-700 px-2.5 text-xs text-white"
                  />
                </div>
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Keterangan Klinis {editingExam ? '' : '(Opsional jika sudah isi detail di atas)'}
            </label>
            <input
              value={clinicalNotes}
              onChange={e => setClinicalNotes(e.target.value)}
              placeholder="Akan terisi otomatis dari detail kategori, atau ketik manual"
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

          <div className="pt-2 flex items-center justify-end gap-3">
            {editingExam && (
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors"
              >
                Batal Edit
              </button>
            )}
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition-colors"
            >
              {loading
                ? 'Menyimpan...'
                : editingExam
                ? 'Simpan Perubahan'
                : 'Simpan Pemeriksaan'}
            </button>
          </div>
        </form>
      </div>

      {/* Daftar Hasil Pemeriksaan (Lihat, Edit, Hapus) */}
      <div className="rounded-2xl bg-[#111b2e] border border-slate-800/90 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-800/80">
          <h2 className="text-sm font-bold text-white">Daftar Hasil Pemeriksaan ({examinations.length})</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800/80 text-[10px] font-bold uppercase tracking-wider text-slate-400 bg-[#0d1526]">
                <th className="py-3 px-4">No</th>
                <th className="py-3 px-4">Nama Peserta</th>
                <th className="py-3 px-4">Kategori</th>
                <th className="py-3 px-4">Tanggal</th>
                <th className="py-3 px-4">BB / TB</th>
                <th className="py-3 px-4">TD / Suhu</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-xs">
              {examinations.map((exam, idx) => (
                <tr key={exam.id} className="hover:bg-slate-800/30">
                  <td className="py-3 px-4 text-slate-400">{idx + 1}</td>
                  <td className="py-3 px-4 font-bold text-white">{exam.participant?.full_name}</td>
                  <td className="py-3 px-4 text-sky-400 font-semibold">{exam.participant?.category}</td>
                  <td className="py-3 px-4 text-slate-300">{exam.exam_date}</td>
                  <td className="py-3 px-4 text-slate-200">
                    {exam.weight_kg ? `${exam.weight_kg} kg` : '-'}
                    {exam.height_cm ? ` / ${exam.height_cm} cm` : ''}
                  </td>
                  <td className="py-3 px-4 text-slate-200">
                    {exam.blood_pressure || '-'}
                    {exam.temperature_c ? ` (${exam.temperature_c}°C)` : ''}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setViewingExam(exam)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-sky-400 hover:bg-slate-800"
                        title="Lihat Detail"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleEditClick(exam)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-amber-400 hover:bg-slate-800"
                        title="Edit"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(exam)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800"
                        title="Hapus"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Lihat Detail */}
      {viewingExam && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#111b2e] border border-slate-700 p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white">Detail Hasil Pemeriksaan</h3>
              <button
                onClick={() => setViewingExam(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Nama Peserta:</span>
                <span className="font-bold text-white">{viewingExam.participant?.full_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">NIK:</span>
                <span className="text-slate-200 font-mono">{viewingExam.participant?.nik}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Kategori:</span>
                <span className="text-sky-400 font-semibold">{viewingExam.participant?.category}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Tanggal:</span>
                <span className="text-slate-200">{viewingExam.exam_date}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">BB / TB:</span>
                <span className="text-slate-200">
                  {viewingExam.weight_kg ?? '-'} kg / {viewingExam.height_cm ?? '-'} cm
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">TD / Suhu:</span>
                <span className="text-slate-200">
                  {viewingExam.blood_pressure || '-'} ({viewingExam.temperature_c ?? '-'} °C)
                </span>
              </div>
              <div className="pt-2 border-t border-slate-800">
                <span className="text-slate-400 block mb-1">Keterangan Klinis:</span>
                <span className="text-slate-200">{viewingExam.clinical_notes || '-'}</span>
              </div>
              <div>
                <span className="text-slate-400 block mb-1">Catatan / Keluhan:</span>
                <span className="text-slate-200">{viewingExam.complaints || '-'}</span>
              </div>
            </div>
            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setViewingExam(null)}
                className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
