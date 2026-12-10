import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { IndicatorLevel, ProgressStatus, RKT_LIMITS, RktItem } from '../types/rkt';

interface RktItemModalProps {
  isOpen: boolean;
  editingItem: RktItem | null;
  nextOrderNo: number;
  onClose: () => void;
  onSave: (draft: Omit<RktItem, 'id' | 'ownerId' | 'workspaceId'> & { id?: string }) => Promise<void>;
}

const INDICATOR_PRESETS = [
  'Kemampuan Literasi',
  'Kemampuan Numerasi',
  'Iklim Keamanan Satuan Pendidikan',
  'Karakter Peserta Didik',
  'Iklim Kebinekaan',
  'Kualitas Pembelajaran',
  'Sarana Prasarana & Akses Teknologi Pembelajaran',
  'Operasional Rutin Pendukung Layanan',
];

export const RktItemModal: React.FC<RktItemModalProps> = ({
  isOpen,
  editingItem,
  nextOrderNo,
  onClose,
  onSave,
}) => {
  const [orderNo, setOrderNo] = useState(nextOrderNo);
  const [indicator, setIndicator] = useState('Kemampuan Literasi');
  const [indicatorScore, setIndicatorScore] = useState('');
  const [indicatorLevel, setIndicatorLevel] = useState<IndicatorLevel>('Sedang');
  const [issueSummary, setIssueSummary] = useState('');
  const [rootCause, setRootCause] = useState('');
  const [improvementActivity, setImprovementActivity] = useState('');
  const [costedText, setCostedText] = useState('');
  const [nonCostedText, setNonCostedText] = useState('');
  const [arkasNote, setArkasNote] = useState('');
  const [timeline, setTimeline] = useState('');
  const [progressStatus, setProgressStatus] = useState<ProgressStatus>('Belum Dimulai');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (editingItem) {
      setOrderNo(editingItem.orderNo);
      setIndicator(editingItem.indicator);
      setIndicatorScore(editingItem.indicatorScore);
      setIndicatorLevel(editingItem.indicatorLevel);
      setIssueSummary(editingItem.issueSummary);
      setRootCause(editingItem.rootCause);
      setImprovementActivity(editingItem.improvementActivity);
      setCostedText(editingItem.costedActivities.join('\n'));
      setNonCostedText(editingItem.nonCostedActivities.join('\n'));
      setArkasNote(editingItem.arkasNote);
      setTimeline(editingItem.timeline);
      setProgressStatus(editingItem.progressStatus);
    } else {
      setOrderNo(nextOrderNo);
      setIndicator('Kemampuan Literasi');
      setIndicatorScore('Capaian 2025: ');
      setIndicatorLevel('Sedang');
      setIssueSummary('');
      setRootCause('');
      setImprovementActivity('');
      setCostedText('');
      setNonCostedText('');
      setArkasNote('');
      setTimeline('Jan – Des 2027');
      setProgressStatus('Belum Dimulai');
    }
    setErrorMsg(null);
  }, [isOpen, editingItem, nextOrderNo]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const trimmedIndicator = indicator.trim();
    const trimmedIssue = issueSummary.trim();
    const trimmedRoot = rootCause.trim();
    const trimmedBenahi = improvementActivity.trim();

    if (trimmedIndicator.length < RKT_LIMITS.indicator.min) {
      setErrorMsg('Nama indikator minimal 2 karakter.');
      return;
    }
    if (trimmedIssue.length < RKT_LIMITS.issueSummary.min) {
      setErrorMsg('Ringkasan identifikasi masalah wajib diisi.');
      return;
    }
    if (trimmedRoot.length < RKT_LIMITS.rootCause.min) {
      setErrorMsg('Akar masalah wajib diisi.');
      return;
    }
    if (trimmedBenahi.length < RKT_LIMITS.improvementActivity.min) {
      setErrorMsg('Kegiatan benahi wajib diisi.');
      return;
    }

    const costedActivities = costedText
      .split('\n')
      .map((s) => s.trim().slice(0, RKT_LIMITS.activityItemMax))
      .filter(Boolean)
      .slice(0, RKT_LIMITS.activityListMax);

    const nonCostedActivities = nonCostedText
      .split('\n')
      .map((s) => s.trim().slice(0, RKT_LIMITS.activityItemMax))
      .filter(Boolean)
      .slice(0, RKT_LIMITS.activityListMax);

    if (costedActivities.length === 0 && nonCostedActivities.length === 0) {
      setErrorMsg('Isi minimal satu rincian implementasi kegiatan (berbiaya atau tanpa biaya).');
      return;
    }

    setSaving(true);
    try {
      await onSave({
        id: editingItem?.id,
        orderNo: Math.max(1, Math.min(500, Number(orderNo) || 1)),
        indicator: trimmedIndicator.slice(0, RKT_LIMITS.indicator.max),
        indicatorScore: indicatorScore.trim().slice(0, RKT_LIMITS.indicatorScore.max),
        indicatorLevel,
        issueSummary: trimmedIssue.slice(0, RKT_LIMITS.issueSummary.max),
        rootCause: trimmedRoot.slice(0, RKT_LIMITS.rootCause.max),
        improvementActivity: trimmedBenahi.slice(0, RKT_LIMITS.improvementActivity.max),
        costedActivities,
        nonCostedActivities,
        arkasNote: arkasNote.trim().slice(0, RKT_LIMITS.arkasNote.max),
        timeline: timeline.trim().slice(0, RKT_LIMITS.timeline.max),
        progressStatus,
      });
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal menyimpan data kegiatan.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rkt-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between shrink-0">
          <h2 id="rkt-modal-title" className="text-base font-semibold text-slate-900">
            {editingItem ? `Edit Baris RKT #${editingItem.orderNo}` : 'Tambah Baris Kegiatan RKT'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg transition-colors"
            aria-label="Tutup dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5 text-sm">
          {errorMsg && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 font-medium">
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                No Urut
              </label>
              <input
                type="number"
                min={1}
                max={500}
                value={orderNo}
                onChange={(e) => setOrderNo(Number(e.target.value))}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Indikator Prioritas
              </label>
              <input
                list="indicator-presets"
                value={indicator}
                maxLength={RKT_LIMITS.indicator.max}
                onChange={(e) => setIndicator(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                required
              />
              <datalist id="indicator-presets">
                {INDICATOR_PRESETS.map((p) => (
                  <option key={p} value={p} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Kategori Capaian
              </label>
              <select
                value={indicatorLevel}
                onChange={(e) => setIndicatorLevel(e.target.value as IndicatorLevel)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="Kurang">Kurang</option>
                <option value="Sedang">Sedang</option>
                <option value="Baik">Baik</option>
                <option value="Operasional">Operasional</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Skor / Keterangan Capaian
              </label>
              <input
                type="text"
                value={indicatorScore}
                maxLength={RKT_LIMITS.indicatorScore.max}
                onChange={(e) => setIndicatorScore(e.target.value)}
                placeholder="mis. Capaian 2025: 10,81%"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Jadwal Pelaksanaan
              </label>
              <input
                type="text"
                value={timeline}
                maxLength={RKT_LIMITS.timeline.max}
                onChange={(e) => setTimeline(e.target.value)}
                placeholder="mis. Feb – Des 2027"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Status Pelaksanaan
              </label>
              <select
                value={progressStatus}
                onChange={(e) => setProgressStatus(e.target.value as ProgressStatus)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="Belum Dimulai">Belum Dimulai</option>
                <option value="Berjalan">Berjalan</option>
                <option value="Selesai">Selesai</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Identifikasi (Ringkasan Permasalahan Layanan)
            </label>
            <textarea
              rows={2}
              value={issueSummary}
              maxLength={RKT_LIMITS.issueSummary.max}
              onChange={(e) => setIssueSummary(e.target.value)}
              placeholder="Contoh: Kemampuan literasi peserta didik masih kurang (10,81%)"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Akar Masalah
              </label>
              <textarea
                rows={3}
                value={rootCause}
                maxLength={RKT_LIMITS.rootCause.max}
                onChange={(e) => setRootCause(e.target.value)}
                placeholder="Akar penyebab masalah dari Rapor Pendidikan atau EDS"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Kegiatan Benahi
              </label>
              <textarea
                rows={3}
                value={improvementActivity}
                maxLength={RKT_LIMITS.improvementActivity.max}
                onChange={(e) => setImprovementActivity(e.target.value)}
                placeholder="Nama program/kegiatan untuk menyelesaikan akar masalah"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-200">
            <div>
              <label className="block text-xs font-semibold text-blue-800 mb-1">
                Implementasi Membutuhkan Biaya (Ya) — 1 baris per butir
              </label>
              <textarea
                rows={4}
                value={costedText}
                onChange={(e) => setCostedText(e.target.value)}
                placeholder="Masukkan setiap rincian kegiatan berbiaya pada baris baru..."
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 text-xs leading-relaxed"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Implementasi Tanpa Biaya (Tidak) — 1 baris per butir
              </label>
              <textarea
                rows={4}
                value={nonCostedText}
                onChange={(e) => setNonCostedText(e.target.value)}
                placeholder="Masukkan kegiatan pembiasaan atau monitoring tanpa biaya pada baris baru..."
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 text-xs leading-relaxed"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Ringkasan Kegiatan ARKAS Terkait
            </label>
            <input
              type="text"
              value={arkasNote}
              maxLength={RKT_LIMITS.arkasNote.max}
              onChange={(e) => setArkasNote(e.target.value)}
              placeholder="Contoh: Peningkatan kompetensi guru untuk memperkuat literasi & pengadaan buku nonteks"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              {saving ? 'Menyimpan...' : 'Simpan Kegiatan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
