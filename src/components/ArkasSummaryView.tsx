import React, { useMemo } from 'react';
import { Download, Edit3 } from 'lucide-react';
import { RktItem, SchoolWorkspace } from '../types/rkt';
import { downloadArkasCsv } from '../utils/exportCsv';

interface ArkasSummaryViewProps {
  workspace: SchoolWorkspace;
  items: RktItem[];
  onEditItem: (item: RktItem) => void;
}

export const ArkasSummaryView: React.FC<ArkasSummaryViewProps> = ({
  workspace,
  items,
  onEditItem,
}) => {
  const costedItems = useMemo(
    () =>
      items
        .slice()
        .sort((a, b) => a.orderNo - b.orderNo)
        .filter((item) => item.costedActivities.length > 0),
    [items]
  );

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <h2 className="text-lg font-semibold text-slate-900">
            Rekapitulasi Kegiatan Membutuhkan Biaya (ARKAS)
          </h2>
          <p className="text-sm text-slate-600">
            Daftar turunan kegiatan benahi yang ditandai membutuhkan biaya (&ldquo;Ya&rdquo;) sebagai dasar penyusunan rincian belanja pada 4. Lembar Kerja ARKAS.
          </p>
        </div>

        <button
          type="button"
          onClick={() => downloadArkasCsv(workspace, items)}
          className="px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-2"
        >
          <Download className="w-4 h-4" />
          Ekspor Rekap ARKAS (CSV)
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {costedItems.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Belum ada kegiatan RKT yang ditandai membutuhkan biaya (ARKAS).
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[920px]">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-700">
                  <th className="py-3.5 px-4 w-16 text-center">No RKT</th>
                  <th className="py-3.5 px-4 w-[20%]">Indikator Prioritas</th>
                  <th className="py-3.5 px-4 w-[20%]">Kegiatan Benahi</th>
                  <th className="py-3.5 px-4 w-[28%]">Rincian Implementasi Berbiaya</th>
                  <th className="py-3.5 px-4 w-[20%]">Referensi Kegiatan ARKAS</th>
                  <th className="py-3.5 px-4 w-20 text-right">Edit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs align-top">
                {costedItems.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-4 px-4 text-center font-mono tabular-nums font-semibold text-slate-700">
                      {item.orderNo}
                    </td>
                    <td className="py-4 px-4 space-y-1">
                      <div className="font-semibold text-slate-900">{item.indicator}</div>
                      {item.indicatorScore && (
                        <div className="text-slate-500 font-mono tabular-nums">
                          {item.indicatorScore} · {item.indicatorLevel}
                        </div>
                      )}
                    </td>
                    <td className="py-4 px-4 space-y-1">
                      <div className="font-medium text-slate-900">{item.improvementActivity}</div>
                      {item.timeline && (
                        <div className="text-slate-500 font-mono tabular-nums">
                          {item.timeline}
                        </div>
                      )}
                    </td>
                    <td className="py-4 px-4">
                      <ul className="list-disc pl-4 space-y-1 text-slate-700 leading-relaxed">
                        {item.costedActivities.map((act, idx) => (
                          <li key={idx}>{act}</li>
                        ))}
                      </ul>
                    </td>
                    <td className="py-4 px-4 text-slate-800 leading-relaxed font-medium">
                      {item.arkasNote || 'Sesuai rincian kegiatan di atas'}
                    </td>
                    <td className="py-4 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => onEditItem(item)}
                        className="p-1.5 text-slate-600 hover:text-blue-700 hover:bg-blue-50 rounded-md transition-colors"
                        title="Ubah rincian ARKAS"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
