import React, { useMemo } from 'react';
import { ArrowRight, BookOpen, Calculator, ShieldCheck, Sparkles, Users, GraduationCap, Monitor, Building2, ChevronDown, ChevronUp } from 'lucide-react';
import { RKT_OFFICIAL_GUIDELINES } from '../data/rktTemplate';
import { IndicatorLevel, RktItem, SchoolWorkspace } from '../types/rkt';

interface OverviewDashboardProps {
  workspace: SchoolWorkspace;
  items: RktItem[];
  onSelectIndicator: (indicator: string) => void;
  onOpenWorksheet: () => void;
  onOpenPrintPreview: () => void;
}

interface IndicatorSummary {
  indicator: string;
  score: string;
  level: IndicatorLevel;
  count: number;
  costedCount: number;
  completedCount: number;
}

function getIndicatorIcon(name: string) {
  const lower = name.toLowerCase();
  if (lower.includes('literasi')) return BookOpen;
  if (lower.includes('numerasi')) return Calculator;
  if (lower.includes('keamanan')) return ShieldCheck;
  if (lower.includes('karakter')) return Sparkles;
  if (lower.includes('kebinekaan')) return Users;
  if (lower.includes('pembelajaran')) return GraduationCap;
  if (lower.includes('sarana')) return Monitor;
  return Building2;
}

function getLevelTextClass(level: IndicatorLevel): string {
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

export const OverviewDashboard: React.FC<OverviewDashboardProps> = ({
  workspace,
  items,
  onSelectIndicator,
  onOpenWorksheet,
  onOpenPrintPreview,
}) => {
  const [showGuidelines, setShowGuidelines] = React.useState(false);

  const stats = useMemo(() => {
    const total = items.length;
    const withCost = items.filter((i) => i.costedActivities.length > 0).length;
    const withoutCost = items.filter((i) => i.nonCostedActivities.length > 0).length;
    const completed = items.filter((i) => i.progressStatus === 'Selesai').length;
    const running = items.filter((i) => i.progressStatus === 'Berjalan').length;
    return { total, withCost, withoutCost, completed, running };
  }, [items]);

  const indicatorGroups = useMemo(() => {
    const map = new Map<string, IndicatorSummary>();
    for (const item of items) {
      const existing = map.get(item.indicator);
      if (!existing) {
        map.set(item.indicator, {
          indicator: item.indicator,
          score: item.indicatorScore,
          level: item.indicatorLevel,
          count: 1,
          costedCount: item.costedActivities.length > 0 ? 1 : 0,
          completedCount: item.progressStatus === 'Selesai' ? 1 : 0,
        });
      } else {
        existing.count += 1;
        if (item.costedActivities.length > 0) existing.costedCount += 1;
        if (item.progressStatus === 'Selesai') existing.completedCount += 1;
      }
    }
    return Array.from(map.values());
  }, [items]);

  return (
    <div className="space-y-8">
      {/* Identity Banner */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="font-mono tabular-nums text-slate-700 font-medium">
              NPSN {workspace.npsn}
            </span>
            <span aria-hidden="true">·</span>
            <span>Tahun Perencanaan {workspace.academicYear}</span>
            <span aria-hidden="true">·</span>
            <span>Perencanaan Berbasis Data (PBD)</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight text-balance">
            {workspace.schoolName}
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Lembar Rencana Kerja Tahunan (RKT) disusun menggunakan kerangka Identifikasi, Refleksi, dan Benahi (IRB) berdasarkan capaian Rapor Pendidikan serta terhubung dengan rincian kegiatan ARKAS.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenWorksheet}
            className="px-4 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-2"
          >
            Kelola Lembar Kerja
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onOpenPrintPreview}
            className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            Pratinjau Cetak Resmi
          </button>
        </div>
      </section>

      {/* 4-Column KPI Strip */}
      <section aria-label="Ringkasan Metrik RKT" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1.5">
          <div className="text-xs font-medium text-slate-500">Total Baris Kegiatan</div>
          <div className="text-3xl font-bold font-mono tabular-nums text-slate-900">
            {stats.total}
          </div>
          <div className="text-xs text-slate-500">
            Mencakup {indicatorGroups.length} indikator prioritas
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1.5">
          <div className="text-xs font-medium text-slate-500">Kegiatan Berbiaya (ARKAS)</div>
          <div className="text-3xl font-bold font-mono tabular-nums text-blue-700">
            {stats.withCost}
          </div>
          <div className="text-xs text-slate-500">
            Membutuhkan rincian anggaran BOS/BOP
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1.5">
          <div className="text-xs font-medium text-slate-500">Implementasi Non-Biaya</div>
          <div className="text-3xl font-bold font-mono tabular-nums text-slate-900">
            {stats.withoutCost}
          </div>
          <div className="text-xs text-slate-500">
            Program pembiasaan &amp; penguatan internal
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1.5">
          <div className="text-xs font-medium text-slate-500">Status Pelaksanaan</div>
          <div className="text-3xl font-bold font-mono tabular-nums text-emerald-700">
            {stats.completed}/{stats.total}
          </div>
          <div className="text-xs text-slate-500">
            Selesai · {stats.running} sedang berjalan
          </div>
        </div>
      </section>

      {/* Priority Indicators Grid */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Prioritas Indikator Rapor Pendidikan &amp; Layanan
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Pilih indikator untuk menyaring daftar kegiatan benahi pada Lembar Kerja RKT.
            </p>
          </div>
          <span className="text-xs text-slate-500 font-mono tabular-nums">
            {indicatorGroups.length} Bidang Prioritas
          </span>
        </div>

        <div className="divide-y divide-slate-200">
          {indicatorGroups.map((group) => {
            const Icon = getIndicatorIcon(group.indicator);
            return (
              <button
                key={group.indicator}
                type="button"
                onClick={() => onSelectIndicator(group.indicator)}
                className="w-full px-6 py-4 text-left hover:bg-slate-50 transition-colors flex flex-col md:flex-row md:items-center md:justify-between gap-3 group"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="w-4 h-4 text-slate-700" />
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="text-sm font-semibold text-slate-900 group-hover:text-blue-700 transition-colors">
                      {group.indicator}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      {group.score && (
                        <>
                          <span className="font-mono tabular-nums text-slate-700">
                            {group.score}
                          </span>
                          <span aria-hidden="true">·</span>
                        </>
                      )}
                      <span className={getLevelTextClass(group.level)}>
                        Kategori: {group.level}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-6 shrink-0 pl-12 md:pl-0">
                  <div className="text-xs text-slate-600 font-mono tabular-nums">
                    {group.count} Kegiatan · {group.costedCount} ARKAS · {group.completedCount} Selesai
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-700 transition-colors" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Official Kemendikbudristek Guidelines */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <button
          type="button"
          onClick={() => setShowGuidelines((prev) => !prev)}
          className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-slate-50 transition-colors"
        >
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Petunjuk Resmi Pengisian Lembar Kerja RKT
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              6 ketentuan penyusunan prioritas perbaikan layanan dan integrasi Lembar Kerja ARKAS.
            </p>
          </div>
          {showGuidelines ? (
            <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
          )}
        </button>

        {showGuidelines && (
          <div className="px-6 pb-5 pt-2 border-t border-slate-200">
            <ul className="space-y-2.5 text-sm text-slate-700 list-disc pl-5">
              {RKT_OFFICIAL_GUIDELINES.map((line, index) => (
                <li key={index} className="leading-relaxed">
                  {line}
                </li>
              ))}
            </ul>
            <div className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-500">
              Penetapan dokumen: {workspace.location}, {workspace.signatureDate} · Kepala Satuan: {workspace.principalName}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
