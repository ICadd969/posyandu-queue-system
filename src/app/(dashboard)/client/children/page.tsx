'use client';

import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/features/auth/AuthProvider';
import { dataService } from '@/services/dataService';
import { Child } from '@/types';
import { useToast } from '@/components/ui/toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ChildFormModal } from '@/components/common/ChildFormModal';
import { formatDate } from '@/lib/utils';
import { Baby, Calendar, Edit2, Plus, Trash2, User } from 'lucide-react';

export default function ClientChildrenPage() {
  const { user } = useAuth();
  const toast = useToast();
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingChild, setEditingChild] = useState<Child | null>(null);

  const { data: children = [] } = useQuery({
    queryKey: ['children', user?.id],
    queryFn: () => dataService.getChildren(user?.id),
    enabled: !!user?.id,
  });

  const refreshChildren = async () => {
    await queryClient.invalidateQueries({ queryKey: ['children'] });
    await queryClient.invalidateQueries({ queryKey: ['registrations'] });
  };

  const handleCreateOrUpdate = async (data: any) => {
    try {
      if (editingChild) {
        await dataService.updateChild(editingChild.id, data);
        toast.success('Data Berhasil Diperbarui', `Data ${data.full_name} telah diperbarui.`);
      } else {
        await dataService.createChild({
          ...data,
          parent_id: user?.id || '',
        });
        toast.success('Anak Berhasil Ditambahkan', `Data ${data.full_name} berhasil disimpan.`);
      }
      await refreshChildren();
    } catch (err: any) {
      toast.error('Gagal Menyimpan', err.message || 'Terjadi kesalahan');
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (confirm(`Apakah Anda yakin ingin menghapus data anak ${name}?`)) {
      try {
        await dataService.deleteChild(id);
        toast.success('Data Dihapus', `Data anak ${name} berhasil dihapus.`);
        await refreshChildren();
      } catch (err: any) {
        toast.error('Gagal Menghapus', err.message);
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Baby className="h-7 w-7 text-teal-600" /> Data Anak / Balita
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Kelola profil anak-anak Anda untuk kemudahan pendaftaran Posyandu. Usia dikalkulasi secara otomatis dari tanggal lahir.
          </p>
        </div>

        <Button
          onClick={() => {
            setEditingChild(null);
            setIsModalOpen(true);
          }}
          className="bg-teal-600 hover:bg-teal-700 gap-1.5 shadow-md"
        >
          <Plus className="h-4 w-4" /> Tambah Anak Baru
        </Button>
      </div>

      {/* Children Grid */}
      {children.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {children.map(child => (
            <Card key={child.id} className="border-slate-200 shadow-sm hover:border-teal-300 transition-all">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-2xl bg-teal-100 text-teal-700 flex items-center justify-center font-bold">
                      <Baby className="h-5 w-5" />
                    </div>
                    <div>
                      <CardTitle className="text-base font-bold text-slate-900">{child.full_name}</CardTitle>
                      <p className="text-xs text-slate-500">{child.gender}</p>
                    </div>
                  </div>
                  <Badge className="bg-teal-50 text-teal-800 border-teal-200 font-bold">
                    {child.age?.formatted}
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="space-y-2 text-xs text-slate-600 border-t border-slate-100 pt-3 mt-1">
                <div className="flex justify-between">
                  <span className="text-slate-400">Tanggal Lahir:</span>
                  <span className="font-semibold text-slate-800">{formatDate(child.birth_date)}</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-slate-400">No. Kartu Keluarga (KK):</span>
                  <span className="font-semibold text-slate-800">{child.kk_number}</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-slate-400">RT / RW:</span>
                  <span className="font-semibold text-slate-800">RT {child.rt} / RW {child.rw}</span>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 mt-3">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setEditingChild(child);
                      setIsModalOpen(true);
                    }}
                    className="h-8 text-xs gap-1"
                  >
                    <Edit2 className="h-3.5 w-3.5" /> Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(child.id, child.full_name)}
                    className="h-8 text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-50 gap-1"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Hapus
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="text-center p-12 border-dashed border-slate-300">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center mb-4">
            <Baby className="h-6 w-6" />
          </div>
          <h3 className="text-base font-bold text-slate-900">Belum Ada Data Anak</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
            Tambahkan data anak Anda untuk dapat mendaftarkan anak ke jadwal Posyandu mendatang.
          </p>
          <Button
            onClick={() => {
              setEditingChild(null);
              setIsModalOpen(true);
            }}
            className="mt-4 bg-teal-600 hover:bg-teal-700 gap-1 text-xs"
          >
            <Plus className="h-4 w-4" /> Tambah Anak Pertama
          </Button>
        </Card>
      )}

      {/* Child Form Modal */}
      <ChildFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateOrUpdate}
        initialData={editingChild}
        title={editingChild ? 'Edit Data Anak' : 'Tambah Data Anak Baru'}
      />
    </div>
  );
}
