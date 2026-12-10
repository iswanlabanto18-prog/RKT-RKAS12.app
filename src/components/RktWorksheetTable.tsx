import React, { useMemo, useState } from 'react';
import { Download, Edit3, Plus, Search, Trash2 } from 'lucide-react';
import { IndicatorLevel, ProgressStatus, RktItem, SchoolWorkspace } from '../types/rkt';
import { downloadRktCsv } from '../utils/exportCsv';

interface RktWorksheetTableProps {
  workspace: SchoolWorkspace;
  items: RktItem[];
  isLoading: boolean;
  indicatorFilter: string;
  onChangeIndicatorFilter: (val: string) => void;
  onAddNew: () => void;
  onEditItem: (item: RktItem) => void;
  onDeleteItem: (item: RktItem) => void;
  onChangeStatus: (item: RktItem, status: ProgressStatus) => void;
}

type CostFilter = 'all' | 'costed' | 'non_costed';

function getLevelColor(level: IndicatorLevel): string {
  switch (level) {
    case 'Kurang':
      return 'text-red-700 font-semibold';
    case 'Sedang':
      return 'text-amber-700 font-semibold';
    case 'Baik':
      return 'text-emerald-700 font-semibold';
    default:
      return 'text-slate-600 font-medium';
  }
}

export const RktWorksheetTable: React.FC<RktWorksheetTableProps> = ({
  workspace,
  items,
  isLoading,
  indicatorFilter,
  onChangeIndicatorFilter,
  onAddNew,
  onEditItem,
  onDeleteItem,
  onChangeStatus,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [costFilter, setCostFilter] = useState<CostFilter>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | ProgressStatus>('all');

  const indicatorOptions = useMemo(() => {
    const unique = new Set<string>();
    items.forEach((i) => unique.add(i.indicator));
    return Array.from(unique);
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items
      .slice()
      .sort((a, b) => a.orderNo - b.orderNo)
      .filter((item) => {
        if (indicatorFilter !== 'all' && item.indicator !== indicatorFilter) {
          return false;
        }
        if (costFilter === 'costed' && item.costedActivities.length === 0) {
          return false;
        }
        if (costFilter === 'non_costed' && item.nonCostedActivities.length === 0) {
          return false;
        }
        if (statusFilter !== 'all' && item.progressStatus !== statusFilter) {
          return false;
        }
        if (!q) return true;

        const haystack = [
          item.indicator,
          item.issueSummary,
          item.rootCause,
          item.improvementActivity,
          item.arkasNote,
          ...item.costedActivities,
          ...item.nonCostedActivities,
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(q);
      });
  }, [items, indicatorFilter, costFilter, statusFilter, searchQuery]);

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div className="flex-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari indikator, akar masalah, atau kegiatan ARKAS..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-colors"
              />
            </div>

            <select
              aria-label="Filter Indikator"
              value={indicatorFilter}
              onChange={(e) => onChangeIndicatorFilter(e.target.value)}
              className="px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-600 max-w-xs truncate"
            >
              <option value="all">Semua Indikator ({items.length})</option>
              {indicatorOptions.map((ind) => (
                <option key={ind} value={ind}>
                  {ind}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter Status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | ProgressStatus)}
              className="px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="all">Semua Status</option>
              <option value="Belum Dimulai">Belum Dimulai</option>
              <option value="Berjalan">Berjalan</option>
              <option value="Selesai">Selesai</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => downloadRktCsv(workspace, items)}
              className="px-3.5 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              Unduh CSV
            </button>
            <button
              type="button"
              onClick={onAddNew}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Tambah Kegiatan
            </button>
          </div>
        </div>

        {/* Segmented Filter Control for Biaya */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setCostFilter('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                costFilter === 'all'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Semua Rincian
            </button>
            <button
              type="button"
              onClick={() => setCostFilter('costed')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                costFilter === 'costed'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Membutuhkan Biaya (Ya)
            </button>
            <button
              type="button"
              onClick={() => setCostFilter('non_costed')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                costFilter === 'non_costed'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Tanpa Biaya (Tidak)
            </button>
          </div>

          <div className="text-xs text-slate-500 font-mono tabular-nums">
            Menampilkan {filteredItems.length} dari {items.length} baris RKT
          </div>
        </div>
      </div>

      {/* Main Data Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {isLoading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3, 4].map((row) => (
              <div
                key={row}
                className="h-14 bg-slate-100 rounded-lg animate-pulse"
              />
            ))}
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <h3 className="text-base font-semibold text-slate-900">
              Tidak ada baris RKT yang cocok
            </h3>
            <p className="text-sm text-slate-500 max-w-md mx-auto">
              Ubah kata kunci pencarian atau filter indikator, atau tambahkan baris kegiatan benahi baru ke dalam lembar kerja.
            </p>
            <div className="pt-2 flex items-center justify-center gap-3">
              {(searchQuery || indicatorFilter !== 'all' || costFilter !== 'all' || statusFilter !== 'all') && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    onChangeIndicatorFilter('all');
                    setCostFilter('all');
                    setStatusFilter('all');
                  }}
                  className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  Atur Ulang Filter
                </button>
              )}
              <button
                type="button"
                onClick={onAddNew}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Tambah Kegiatan
              </button>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[1080px]">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-700">
                  <th className="py-3.5 px-4 w-14 text-center">No</th>
                  <th className="py-3.5 px-4 w-[21%]">Identifikasi</th>
                  <th className="py-3.5 px-4 w-[18%]">Akar Masalah</th>
                  <th className="py-3.5 px-4 w-[17%]">Kegiatan Benahi</th>
                  <th className="py-3.5 px-4 w-[28%]">Penjelasan Implementasi Kegiatan</th>
                  <th className="py-3.5 px-4 w-[16%] text-right">Status &amp; Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm align-top">
                {filteredItems.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-4 px-4 text-center font-mono tabular-nums font-semibold text-slate-700">
                      {item.orderNo}
                    </td>

                    <td className="py-4 px-4 space-y-1.5">
                      <div className="font-semibold text-slate-900">
                        {item.indicator}
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                        {item.indicatorScore && (
                          <>
                            <span className="font-mono tabular-nums">{item.indicatorScore}</span>
                            <span aria-hidden="true">·</span>
                          </>
                        )}
                        <span className={getLevelColor(item.indicatorLevel)}>
                          {item.indicatorLevel}
                        </span>
                      </div>
                      <p className="text-slate-700 text-xs leading-relaxed">
                        {item.issueSummary}
                      </p>
                    </td>

                    <td className="py-4 px-4 text-xs text-slate-700 leading-relaxed">
                      {item.rootCause}
                    </td>

                    <td className="py-4 px-4 space-y-1.5">
                      <div className="font-medium text-slate-900 text-xs leading-relaxed">
                        {item.improvementActivity}
                      </div>
                      {item.timeline && (
                        <div className="text-xs text-slate-500 font-mono tabular-nums">
                          Jadwal: {item.timeline}
                        </div>
                      )}
                    </td>

                    <td className="py-4 px-4 space-y-3 text-xs">
                      {item.costedActivities.length > 0 && costFilter !== 'non_costed' && (
                        <div className="space-y-1">
                          <div className="font-semibold text-blue-800">
                            Biaya: Ya (Terkait ARKAS)
                          </div>
                          <ul className="list-disc pl-4 space-y-1 text-slate-700 leading-relaxed">
                            {item.costedActivities.map((act, idx) => (
                              <li key={idx}>{act}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {item.nonCostedActivities.length > 0 && costFilter !== 'costed' && (
                        <div
                          className={`space-y-1 ${
                            item.costedActivities.length > 0 && costFilter === 'all'
                              ? 'pt-2 border-t border-slate-100'
                              : ''
                          }`}
                        >
                          <div className="font-semibold text-slate-700">
                            Biaya: Tidak (Non-Anggaran)
                          </div>
                          <ul className="list-disc pl-4 space-y-1 text-slate-600 leading-relaxed">
                            {item.nonCostedActivities.map((act, idx) => (
                              <li key={idx}>{act}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </td>

                    <td className="py-4 px-4 text-right space-y-2.5">
                      <select
                        aria-label={`Status kegiatan ${item.orderNo}`}
                        value={item.progressStatus}
                        onChange={(e) => onChangeStatus(item, e.target.value as ProgressStatus)}
                        className="w-full px-2.5 py-1.5 text-xs font-medium bg-white border border-slate-200 rounded-md text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
                      >
                        <option value="Belum Dimulai">Belum Dimulai</option>
                        <option value="Berjalan">Berjalan</option>
                        <option value="Selesai">Selesai</option>
                      </select>

                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => onEditItem(item)}
                          title="Edit baris kegiatan"
                          className="p-1.5 text-slate-600 hover:text-blue-700 hover:bg-blue-50 rounded-md transition-colors"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteItem(item)}
                          title="Hapus baris kegiatan"
                          className="p-1.5 text-slate-500 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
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
