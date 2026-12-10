import { RktItem, SchoolWorkspace } from '../types/rkt';

function escapeCsvCell(value: string): string {
  const safe = value.replace(/"/g, '""');
  return `"${safe}"`;
}

export function downloadRktCsv(workspace: SchoolWorkspace, items: RktItem[]): void {
  const headers = [
    'No',
    'Indikator Prioritas',
    'Capaian Rapor Pendidikan',
    'Level Capaian',
    'Identifikasi Masalah',
    'Akar Masalah',
    'Kegiatan Benahi',
    'Penjelasan Implementasi (Membutuhkan Biaya - Ya)',
    'Penjelasan Implementasi (Tanpa Biaya - Tidak)',
    'Kegiatan ARKAS',
    'Jadwal Pelaksanaan',
    'Status Pelaksanaan',
  ];

  const rows = items
    .slice()
    .sort((a, b) => a.orderNo - b.orderNo)
    .map((item) => [
      String(item.orderNo),
      item.indicator,
      item.indicatorScore,
      item.indicatorLevel,
      item.issueSummary,
      item.rootCause,
      item.improvementActivity,
      item.costedActivities.map((c) => `• ${c}`).join('\n'),
      item.nonCostedActivities.map((c) => `• ${c}`).join('\n'),
      item.arkasNote,
      item.timeline,
      item.progressStatus,
    ]);

  const metaRows = [
    ['LEMBAR RENCANA KERJA TAHUNAN (RKT)', workspace.academicYear],
    ['Nama Satuan', workspace.schoolName],
    ['NPSN', workspace.npsn],
    ['Kepala Sekolah', workspace.principalName],
    ['Tanggal Penetapan', `${workspace.location}, ${workspace.signatureDate}`],
    [],
    headers,
    ...rows,
  ];

  const csvContent =
    '\uFEFF' + metaRows.map((row) => row.map((cell) => escapeCsvCell(cell)).join(',')).join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `RKT_${workspace.npsn}_${workspace.academicYear}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadArkasCsv(workspace: SchoolWorkspace, items: RktItem[]): void {
  const costedItems = items
    .slice()
    .sort((a, b) => a.orderNo - b.orderNo)
    .filter((item) => item.costedActivities.length > 0);

  const headers = [
    'No RKT',
    'Indikator Prioritas',
    'Kegiatan Benahi',
    'Rincian Implementasi Berbiaya',
    'Kegiatan ARKAS',
    'Jadwal',
    'Status',
  ];

  const rows = costedItems.map((item) => [
    String(item.orderNo),
    item.indicator,
    item.improvementActivity,
    item.costedActivities.map((c) => `• ${c}`).join('\n'),
    item.arkasNote || '-',
    item.timeline || '-',
    item.progressStatus,
  ]);

  const metaRows = [
    ['REKAP KEGIATAN ARKAS DARI RKT', workspace.academicYear],
    ['Nama Satuan', workspace.schoolName],
    ['NPSN', workspace.npsn],
    [],
    headers,
    ...rows,
  ];

  const csvContent =
    '\uFEFF' + metaRows.map((row) => row.map((cell) => escapeCsvCell(cell)).join(',')).join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Rekap_ARKAS_${workspace.npsn}_${workspace.academicYear}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
