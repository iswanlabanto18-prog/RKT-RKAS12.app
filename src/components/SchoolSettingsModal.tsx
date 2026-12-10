import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { RKT_LIMITS, SchoolWorkspace } from '../types/rkt';

interface SchoolSettingsModalProps {
  isOpen: boolean;
  workspace: SchoolWorkspace;
  onClose: () => void;
  onSave: (updated: SchoolWorkspace) => Promise<void>;
}

export const SchoolSettingsModal: React.FC<SchoolSettingsModalProps> = ({
  isOpen,
  workspace,
  onClose,
  onSave,
}) => {
  const [schoolName, setSchoolName] = useState(workspace.schoolName);
  const [npsn, setNpsn] = useState(workspace.npsn);
  const [academicYear, setAcademicYear] = useState(workspace.academicYear);
  const [location, setLocation] = useState(workspace.location);
  const [signatureDate, setSignatureDate] = useState(workspace.signatureDate);
  const [principalName, setPrincipalName] = useState(workspace.principalName);
  const [principalNip, setPrincipalNip] = useState(workspace.principalNip);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setSchoolName(workspace.schoolName);
    setNpsn(workspace.npsn);
    setAcademicYear(workspace.academicYear);
    setLocation(workspace.location);
    setSignatureDate(workspace.signatureDate);
    setPrincipalName(workspace.principalName);
    setPrincipalNip(workspace.principalNip);
    setErrorMsg(null);
  }, [isOpen, workspace]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (schoolName.trim().length < RKT_LIMITS.schoolName.min) {
      setErrorMsg('Nama Satuan Pendidikan minimal 3 karakter.');
      return;
    }
    if (!RKT_LIMITS.npsn.pattern.test(npsn.trim())) {
      setErrorMsg('NPSN harus terdiri dari tepat 8 digit angka.');
      return;
    }
    if (principalName.trim().length < RKT_LIMITS.principalName.min) {
      setErrorMsg('Nama Kepala Sekolah minimal 3 karakter.');
      return;
    }

    setSaving(true);
    try {
      await onSave({
        ...workspace,
        schoolName: schoolName.trim().slice(0, RKT_LIMITS.schoolName.max),
        npsn: npsn.trim(),
        academicYear: academicYear.trim().slice(0, RKT_LIMITS.academicYear.max),
        location: location.trim().slice(0, RKT_LIMITS.location.max),
        signatureDate: signatureDate.trim().slice(0, RKT_LIMITS.signatureDate.max),
        principalName: principalName.trim().slice(0, RKT_LIMITS.principalName.max),
        principalNip: principalNip.trim().slice(0, RKT_LIMITS.principalNip.max),
      });
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal memperbarui identitas sekolah.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="school-settings-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 id="school-settings-title" className="text-base font-semibold text-slate-900">
            Identitas Satuan Pendidikan &amp; Pengesahan
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg transition-colors"
            aria-label="Tutup"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-sm">
          {errorMsg && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 font-medium">
              {errorMsg}
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Nama Satuan Pendidikan
            </label>
            <input
              type="text"
              value={schoolName}
              maxLength={RKT_LIMITS.schoolName.max}
              onChange={(e) => setSchoolName(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                NPSN (8 Digit)
              </label>
              <input
                type="text"
                value={npsn}
                maxLength={8}
                onChange={(e) => setNpsn(e.target.value.replace(/\D/g, ''))}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Tahun Perencanaan
              </label>
              <input
                type="text"
                value={academicYear}
                maxLength={RKT_LIMITS.academicYear.max}
                onChange={(e) => setAcademicYear(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Lokasi Penetapan
              </label>
              <input
                type="text"
                value={location}
                maxLength={RKT_LIMITS.location.max}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Tanggal Pengesahan
              </label>
              <input
                type="text"
                value={signatureDate}
                maxLength={RKT_LIMITS.signatureDate.max}
                onChange={(e) => setSignatureDate(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Nama Kepala Sekolah
              </label>
              <input
                type="text"
                value={principalName}
                maxLength={RKT_LIMITS.principalName.max}
                onChange={(e) => setPrincipalName(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                NIP Kepala Sekolah (Opsional)
              </label>
              <input
                type="text"
                value={principalNip}
                maxLength={RKT_LIMITS.principalNip.max}
                onChange={(e) => setPrincipalNip(e.target.value)}
                placeholder="Kosongkan jika belum diisi"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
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
              {saving ? 'Menyimpan...' : 'Simpan Identitas'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
