import React, { useState } from 'react';
import { Printer } from 'lucide-react';
import { RKT_OFFICIAL_GUIDELINES } from '../data/rktTemplate';
import { RktItem, SchoolWorkspace } from '../types/rkt';

interface OfficialPrintPreviewProps {
  workspace: SchoolWorkspace;
  items: RktItem[];
}

export const OfficialPrintPreview: React.FC<OfficialPrintPreviewProps> = ({
  workspace,
  items,
}) => {
  const [includeExampleRow, setIncludeExampleRow] = useState(true);

  const sortedItems = items.slice().sort((a, b) => a.orderNo - b.orderNo);

  return (
    <div className="space-y-4">
      {/* Screen-only print bar */}
      <div className="no-print bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="space-y-0.5">
          <h2 className="text-sm font-semibold text-slate-900">
            Pratinjau Dokumen Resmi Lembar Kerja RKT (Format A4 Lanskap)
          </h2>
          <p className="text-xs text-slate-500">
            Format disusun sesuai standar Kemendikbudristek lengkap dengan kolom IRB, status biaya ARKAS, dan pengesahan Kepala Sekolah.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 shrink-0">
          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={includeExampleRow}
              onChange={(e) => setIncludeExampleRow(e.target.checked)}
              className="rounded border-slate-300 text-blue-700 focus:ring-blue-600"
            />
            Tampilkan baris [CONTOH]
          </label>
          <button
            type="button"
            onClick={() => window.print()}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-2"
          >
            <Printer className="w-4 h-4" />
            Cetak / Simpan PDF
          </button>
        </div>
      </div>

      {/* Printable Official Worksheet */}
      <div className="print-only-container bg-white border border-slate-300 rounded-xl p-6 sm:p-8 text-black overflow-x-auto">
        <div className="min-w-[980px] space-y-4">
          {/* Official Header */}
          <div className="flex items-start justify-between gap-6">
            <div className="space-y-2 flex-1">
              <h1 className="text-center text-base font-bold underline tracking-wide uppercase">
                LEMBAR RENCANA KERJA TAHUNAN (RKT)
              </h1>
              <ul className="text-[11px] leading-snug space-y-0.5 text-slate-900">
                {RKT_OFFICIAL_GUIDELINES.map((line, i) => (
                  <li key={i}>- {line}</li>
                ))}
              </ul>
            </div>

            {/* Official Ministry & IRB Emblem Representation */}
            <div className="flex items-center gap-3 shrink-0 pt-1">
              <div className="w-11 h-11 rounded-full border-2 border-sky-700 flex items-center justify-center bg-sky-50 text-sky-900 font-bold text-[8px] text-center leading-tight p-1">
                TUT WURI HANDAYANI
              </div>
              <div className="text-xs font-bold leading-tight text-slate-900 border-l border-slate-300 pl-3">
                <div>Identifikasi</div>
                <div>Refleksi</div>
                <div>Benahi</div>
              </div>
            </div>
          </div>

          {/* School Identity Box */}
          <table className="w-full border-collapse border border-black text-xs">
            <tbody>
              <tr>
                <td className="border border-black px-3 py-1 font-medium w-44 bg-white">
                  Nama Satuan
                </td>
                <td className="border border-black px-3 py-1 text-center font-bold bg-[#E2D9C8] tracking-wide">
                  {workspace.schoolName}
                </td>
              </tr>
              <tr>
                <td className="border border-black px-3 py-1 font-medium w-44 bg-white">
                  NPSN
                </td>
                <td className="border border-black px-3 py-1 text-center font-bold font-mono tabular-nums bg-[#E2D9C8]">
                  {workspace.npsn}
                </td>
              </tr>
            </tbody>
          </table>

          {/* Main RKT Matrix */}
          <table className="w-full border-collapse border border-black text-[11px] leading-snug">
            <thead>
              <tr className="bg-white align-top">
                <th className="border border-black px-2 py-2 text-left font-normal w-8">No</th>
                <th className="border border-black px-2 py-2 text-left font-normal w-[22%]">
                  <div>Identifikasi</div>
                  <div>Nama indikator yang menjadi prioritas perbaikan layanan di tahun mendatang</div>
                </th>
                <th className="border border-black px-2 py-2 text-left font-normal w-[19%]">
                  <div>Akar Masalah</div>
                  <div>
                    Identifikasi akar masalah dari indikator yang ingin diperbaiki (dapat ditinjau dari indikator Rapor Pendidikan atau penyebab lain yang menurut Anda relevan)
                  </div>
                </th>
                <th className="border border-black px-2 py-2 text-left font-normal w-[17%]">
                  <div>Kegiatan Benahi</div>
                  <div>Kegiatan untuk menyelesaikan akar masalah</div>
                </th>
                <th className="border border-black px-2 py-2 text-left font-normal w-[28%]">
                  <div>Penjelasan Implementasi Kegiatan</div>
                  <div>Rincian kegiatan yang lebih spesifik sebagai turunan dari kegiatan benahi.</div>
                </th>
                <th className="border border-black px-2 py-2 text-left font-normal w-[11%]">
                  <div>Apakah Kegiatan Membutuhkan Biaya?</div>
                  <div>Diisi dengan &quot;Ya&quot; / &quot;Tidak&quot;.</div>
                </th>
              </tr>
            </thead>
            <tbody>
              {includeExampleRow && (
                <>
                  <tr className="bg-slate-100/70 italic align-top">
                    <td className="border border-black px-2 py-1.5" rowSpan={2}></td>
                    <td className="border border-black px-2 py-1.5" rowSpan={2}>
                      [CONTOH] Kemampuan Literasi
                    </td>
                    <td className="border border-black px-2 py-1.5" rowSpan={2}>
                      [CONTOH] Kompetensi membaca teks sastra
                    </td>
                    <td className="border border-black px-2 py-1.5" rowSpan={2}>
                      [CONTOH] Peningkatan kompetensi guru dalam hal literasi melalui PMM
                    </td>
                    <td className="border border-black px-2 py-1.5">
                      [CONTOH] Diskusi mingguan guru terkait modul literasi di PMM
                    </td>
                    <td className="border border-black px-2 py-1.5 text-center">
                      [CONTOH] Ya
                    </td>
                  </tr>
                  <tr className="bg-slate-100/70 italic align-top">
                    <td className="border border-black px-2 py-1.5">
                      [CONTOH] Guru melakukan kegiatan sharing pengetahuan di komunitas belajar (1x sebulan)
                    </td>
                    <td className="border border-black px-2 py-1.5 text-center">
                      [CONTOH] Tidak
                    </td>
                  </tr>
                </>
              )}

              {sortedItems.map((item) => {
                const hasCosted = item.costedActivities.length > 0;
                const hasNonCosted = item.nonCostedActivities.length > 0;
                const rowSpan = hasCosted && hasNonCosted ? 2 : 1;

                return (
                  <React.Fragment key={item.id}>
                    <tr className="align-top">
                      <td
                        className="border border-black px-2 py-2 text-center font-mono tabular-nums"
                        rowSpan={rowSpan}
                      >
                        {item.orderNo}
                      </td>
                      <td className="border border-black px-2 py-2 italic" rowSpan={rowSpan}>
                        <div>
                          {item.indicator}
                          {item.indicatorScore ? ` (${item.indicatorScore} – ${item.indicatorLevel})` : ''}
                        </div>
                        <div>{item.issueSummary}</div>
                      </td>
                      <td className="border border-black px-2 py-2 italic" rowSpan={rowSpan}>
                        {item.rootCause}
                      </td>
                      <td className="border border-black px-2 py-2 italic" rowSpan={rowSpan}>
                        {item.improvementActivity}
                      </td>

                      {hasCosted ? (
                        <>
                          <td className="border border-black px-2 py-2 italic">
                            <ul className="list-disc pl-4 space-y-1">
                              {item.costedActivities.map((act, idx) => (
                                <li key={idx}>{act}</li>
                              ))}
                            </ul>
                          </td>
                          <td className="border border-black px-2 py-2 text-center italic">
                            Ya
                          </td>
                        </>
                      ) : (
                        <>
                          <td className="border border-black px-2 py-2 italic">
                            <ul className="list-disc pl-4 space-y-1">
                              {item.nonCostedActivities.map((act, idx) => (
                                <li key={idx}>{act}</li>
                              ))}
                            </ul>
                          </td>
                          <td className="border border-black px-2 py-2 text-center italic">
                            Tidak
                          </td>
                        </>
                      )}
                    </tr>

                    {hasCosted && hasNonCosted && (
                      <tr className="align-top">
                        <td className="border border-black px-2 py-2 italic">
                          <ul className="list-disc pl-4 space-y-1">
                            {item.nonCostedActivities.map((act, idx) => (
                              <li key={idx}>{act}</li>
                            ))}
                          </ul>
                        </td>
                        <td className="border border-black px-2 py-2 text-center italic">
                          Tidak
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>

          <div className="text-right text-[11px] italic text-slate-700 pr-24">
            Silakan tambahkan baris sesuai kebutuhan
          </div>

          {/* Closing Statement & Signature Block */}
          <div className="space-y-6 pt-2 text-xs">
            <p className="leading-relaxed">
              Dokumen Rencana Kerja Tahunan (RKT) ini telah disusun berdasarkan tahapan Perencanaan Berbasis Data (PBD) dengan menggunakan data Rapor Pendidikan dan data dari sumber lain yang relevan. Proses penyusunan RKT ini telah dilakukan secara kolaboratif bersama komite sekolah, warga sekolah dan pihak lain yang relevan untuk memperbaiki kualitas layanan pendidikan.
            </p>

            <div className="flex justify-end pr-16">
              <div className="text-center space-y-14 min-w-[260px]">
                <div className="space-y-0.5">
                  <div>
                    {workspace.location}, {workspace.signatureDate}
                  </div>
                  <div>Mengetahui,</div>
                  <div>Kepala {workspace.schoolName}</div>
                </div>

                <div>
                  <div className="font-bold underline">{workspace.principalName}</div>
                  <div>NIP. {workspace.principalNip || ''}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
