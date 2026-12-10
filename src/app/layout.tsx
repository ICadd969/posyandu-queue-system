import type { Metadata } from 'next';
import './globals.css';
import { ClientProviders } from '@/components/providers/ClientProviders';

export const metadata: Metadata = {
  title: 'SIDIPAKE — Sistem Digital Posyandu',
  description: 'Sistem Digital Posyandu Terpadu - Pendataan Peserta, Pemeriksaan Kesehatan, & Laporan Posyandu.',
  keywords: ['SIDIPAKE', 'Posyandu', 'Sistem Digital Posyandu', 'Pemeriksaan Balita', 'Ibu Hamil', 'Lansia'],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="h-full dark">
      <body className="h-full bg-[#0b1322] text-slate-100 flex flex-col font-sans antialiased">
        <ClientProviders>{children}</ClientProviders>
      </body>
    </html>
  );
}
