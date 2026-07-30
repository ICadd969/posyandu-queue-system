import type { Metadata } from 'next';
import './globals.css';
import { ClientProviders } from '@/components/providers/ClientProviders';

export const metadata: Metadata = {
  title: 'Posyandu Queue Management System | Digital Registration',
  description: 'Sistem Administrasi Antrian Digital Posyandu Terpadu - Pendaftaran Praktis, Otomatisasi Nomor Antrian, & Bebas Birokrasi.',
  keywords: ['Posyandu', 'Queue Management', 'Antrian Posyandu', 'Pendaftaran Balita', 'Kesehatan Anak'],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="h-full">
      <body className="h-full bg-slate-50 text-slate-900 flex flex-col font-sans">
        <ClientProviders>{children}</ClientProviders>
      </body>
    </html>
  );
}
