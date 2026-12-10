import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Examination } from '@/types';

export interface ReportPdfParams {
  examinations: Examination[];
  subReportLabel: string;
  subReportKey: string;
  category: string;
  monthLabel: string;
  year: string;
  counts: {
    totalParticipants: number;
    totalExaminations: number;
    balita: number;
    ibuHamil: number;
    remaja: number;
    lansia: number;
  };
}

function formatShortDate(isoDate: string): string {
  if (!isoDate) return '-';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function getReportColumnsAndRows(
  examinations: Examination[],
  subReportKey: string,
  category: string
): { head: string[]; body: string[][] } {
  const effectiveType =
    subReportKey !== 'all' ? subReportKey : category !== 'all' ? category : 'all';

  if (effectiveType === 'Balita' || effectiveType === 'balita') {
    return {
      head: ['No', 'Nama Balita', 'NIK', 'Tanggal', 'BB (kg)', 'TB (cm)', 'Keterangan Klinis (LK / Gizi / Stunting)', 'Catatan'],
      body: examinations.map((e, i) => [
        String(i + 1),
        e.participant?.full_name || '-',
        e.participant?.nik || '-',
        formatShortDate(e.exam_date),
        e.weight_kg !== null ? String(e.weight_kg) : '-',
        e.height_cm !== null ? String(e.height_cm) : '-',
        e.clinical_notes || '-',
        e.complaints || '-',
      ]),
    };
  }

  if (effectiveType === 'Ibu Hamil' || effectiveType === 'kehamilan') {
    return {
      head: ['No', 'Nama Ibu Hamil', 'NIK', 'Tanggal', 'BB (kg)', 'TD (mmHg)', 'Keterangan Klinis (UK / LILA / Hb)', 'Keluhan'],
      body: examinations.map((e, i) => [
        String(i + 1),
        e.participant?.full_name || '-',
        e.participant?.nik || '-',
        formatShortDate(e.exam_date),
        e.weight_kg !== null ? String(e.weight_kg) : '-',
        e.blood_pressure || '-',
        e.clinical_notes || '-',
        e.complaints || '-',
      ]),
    };
  }

  if (effectiveType === 'imunisasi' || effectiveType === 'vitamin_a' || effectiveType === 'pmt') {
    return {
      head: ['No', 'Nama Balita', 'NIK', 'Tanggal', 'BB / TB', 'Detail Layanan / Keterangan', 'Catatan'],
      body: examinations.map((e, i) => [
        String(i + 1),
        e.participant?.full_name || '-',
        e.participant?.nik || '-',
        formatShortDate(e.exam_date),
        `${e.weight_kg ?? '-'} kg / ${e.height_cm ?? '-'} cm`,
        e.clinical_notes || '-',
        e.complaints || '-',
      ]),
    };
  }

  if (effectiveType === 'Remaja' || effectiveType === 'Lansia') {
    return {
      head: ['No', `Nama ${effectiveType}`, 'NIK', 'Tanggal', 'BB / TB', 'TD / Suhu', 'Keterangan Klinis', 'Keluhan'],
      body: examinations.map((e, i) => [
        String(i + 1),
        e.participant?.full_name || '-',
        e.participant?.nik || '-',
        formatShortDate(e.exam_date),
        `${e.weight_kg ?? '-'} kg / ${e.height_cm ?? '-'} cm`,
        `${e.blood_pressure || '-'}${e.temperature_c ? ` (${e.temperature_c}°C)` : ''}`,
        e.clinical_notes || '-',
        e.complaints || '-',
      ]),
    };
  }

  return {
    head: ['No', 'Nama Peserta', 'NIK', 'Kategori', 'Tanggal', 'BB / TB', 'TD / Suhu', 'Keterangan Klinis', 'Catatan'],
    body: examinations.map((e, i) => [
      String(i + 1),
      e.participant?.full_name || '-',
      e.participant?.nik || '-',
      e.participant?.category || '-',
      formatShortDate(e.exam_date),
      `${e.weight_kg ?? '-'} kg / ${e.height_cm ?? '-'} cm`,
      `${e.blood_pressure || '-'}${e.temperature_c ? ` (${e.temperature_c}°C)` : ''}`,
      e.clinical_notes || '-',
      e.complaints || '-',
    ]),
  };
}

export function exportReportPdf(params: ReportPdfParams): void {
  const { examinations, subReportLabel, subReportKey, category, monthLabel, year, counts } = params;

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 14;

  const drawHeader = () => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(29, 78, 216); // Blue
    doc.text('POSYANDU KECUBUNG RW.07', pageWidth / 2, 14, { align: 'center' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(51, 65, 85);
    doc.text(
      'Kelurahan Karang Tengah, Kecamatan Karang Tengah, Kota Tangerang',
      pageWidth / 2,
      19.5,
      { align: 'center' }
    );

    // Teal-blue horizontal divider
    doc.setDrawColor(13, 148, 136);
    doc.setLineWidth(0.8);
    doc.line(marginX, 23, pageWidth - marginX, 23);
  };

  drawHeader();

  // Report Title
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(0, 0, 0);
  doc.text('LAPORAN POSYANDU', pageWidth / 2, 31, { align: 'center' });

  const periodeText = `BULAN ${monthLabel.toUpperCase()} ${year === 'all' ? 'SEMUA TAHUN' : year}`;
  const kategoriText = category === 'all' ? 'Semua Kategori' : category;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(
    `Periode: ${periodeText} | Kategori: ${kategoriText} | Jenis: ${subReportLabel}`,
    pageWidth / 2,
    36.5,
    { align: 'center' }
  );

  // Summary box
  doc.setDrawColor(203, 213, 225);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(marginX, 40, pageWidth - marginX * 2, 13, 1.5, 1.5, 'FD');

  doc.setFontSize(8);
  doc.setTextColor(15, 23, 42);
  doc.text(
    `Total Peserta: ${counts.totalParticipants}   |   Total Pemeriksaan: ${counts.totalExaminations}   |   Balita: ${counts.balita}   |   Ibu Hamil: ${counts.ibuHamil}   |   Remaja: ${counts.remaja}   |   Lansia: ${counts.lansia}`,
    pageWidth / 2,
    47.5,
    { align: 'center' }
  );

  const { head, body } = getReportColumnsAndRows(examinations, subReportKey, category);

  autoTable(doc, {
    startY: 57,
    margin: { top: 28, left: marginX, right: marginX, bottom: 20 },
    head: [head],
    body: body.length > 0 ? body : [['-', 'Tidak ada data pemeriksaan pada periode/filter ini', '', '', '', '', '']],
    theme: 'grid',
    headStyles: {
      fillColor: [13, 148, 136],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 7.5,
      halign: 'left',
    },
    bodyStyles: {
      textColor: [0, 0, 0],
      fontSize: 7.5,
      cellPadding: 2,
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    didDrawPage: data => {
      if (data.pageNumber > 1) {
        drawHeader();
      }
    },
  });

  // Signature block at the end of report
  const finalY = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 120;
  let sigY = finalY + 12;
  if (sigY + 38 > pageHeight - 14) {
    doc.addPage();
    drawHeader();
    sigY = 34;
  }

  const todayFormatted = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const sigX = pageWidth - marginX - 60;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(0, 0, 0);
  doc.text(`Tangerang, ${todayFormatted}`, sigX, sigY);
  doc.text('Operator Posyandu Kecubung', sigX, sigY + 5);
  doc.text('( __________________________ )', sigX, sigY + 25);
  doc.setFont('helvetica', 'bold');
  doc.text('Operator Posyandu', sigX + 12, sigY + 30);

  // Page numbers
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(`Halaman ${i} dari ${totalPages}`, pageWidth - marginX, pageHeight - 8, {
      align: 'right',
    });
  }

  const safePeriod = `${monthLabel}_${year}`.replace(/\s+/g, '_');
  const safeCat = kategoriText.replace(/\s+/g, '_');
  doc.save(`Laporan_Posyandu_${safeCat}_${safePeriod}.pdf`);
}
