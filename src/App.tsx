/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  Building2,
  Cloud,
  CloudUpload,
  FileSpreadsheet,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Printer,
  RotateCcw,
  Settings,
  Wallet,
  X,
} from 'lucide-react';
import { ArkasSummaryView } from './components/ArkasSummaryView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { OfficialPrintPreview } from './components/OfficialPrintPreview';
import { OverviewDashboard } from './components/OverviewDashboard';
import { RktItemModal } from './components/RktItemModal';
import { RktWorksheetTable } from './components/RktWorksheetTable';
import { SchoolSettingsModal } from './components/SchoolSettingsModal';
import { DEFAULT_RKT_ITEMS, DEFAULT_WORKSPACE } from './data/rktTemplate';
import { auth, googleProvider, testConnection } from './firebase';
import {
  createCloudRktItem,
  deleteCloudRktItem,
  ensureUserProfile,
  fetchUserWorkspaceAndItems,
  seedWorkspaceToCloud,
  updateCloudRktItem,
  updateCloudWorkspace,
} from './services/rktFirestore';
import { ProgressStatus, RktItem, SchoolWorkspace } from './types/rkt';

type ActiveTab = 'overview' | 'worksheet' | 'arkas' | 'print';

const LOCAL_STORAGE_KEY = 'rkt_sman14_tidore_local_v1';

interface LocalDraft {
  workspace: SchoolWorkspace;
  items: RktItem[];
}

function loadLocalDraft(): LocalDraft {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as LocalDraft;
      if (parsed && parsed.workspace && Array.isArray(parsed.items) && parsed.items.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fallback to default template
  }
  return {
    workspace: DEFAULT_WORKSPACE,
    items: DEFAULT_RKT_ITEMS,
  };
}

function saveLocalDraft(workspace: SchoolWorkspace, items: RktItem[]) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify({ workspace, items }));
  } catch {
    // Ignore storage quota errors
  }
}

function RktWorkspaceShell() {
  const initialLocal = React.useMemo(() => loadLocalDraft(), []);
  const [workspace, setWorkspace] = useState<SchoolWorkspace>(initialLocal.workspace);
  const [items, setItems] = useState<RktItem[]>(initialLocal.items);
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [indicatorFilter, setIndicatorFilter] = useState<string>('all');

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isCloudSynced, setIsCloudSynced] = useState(false);
  const [needsCloudSeed, setNeedsCloudSeed] = useState(false);
  const [isLoadingCloud, setIsLoadingCloud] = useState(false);
  const [isSeedingCloud, setIsSeedingCloud] = useState(false);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [itemModalOpen, setItemModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<RktItem | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [confirmDeleteItem, setConfirmDeleteItem] = useState<RktItem | null>(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);

  useEffect(() => {
    testConnection();
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);

      if (firebaseUser) {
        setIsLoadingCloud(true);
        try {
          await ensureUserProfile(firebaseUser);
          const { workspace: cloudWs, items: cloudItems } = await fetchUserWorkspaceAndItems(
            firebaseUser.uid
          );
          if (cloudWs) {
            setWorkspace(cloudWs);
            setItems(cloudItems);
            setIsCloudSynced(true);
            setNeedsCloudSeed(false);
          } else {
            setIsCloudSynced(false);
            setNeedsCloudSeed(true);
          }
        } catch (err) {
          setBannerMessage(
            err instanceof Error
              ? 'Gagal memuat data cloud; menampilkan data draf lokal.'
              : 'Gagal terhubung ke cloud.'
          );
        } finally {
          setIsLoadingCloud(false);
        }
      } else {
        setIsCloudSynced(false);
        setNeedsCloudSeed(false);
        const draft = loadLocalDraft();
        setWorkspace(draft.workspace);
        setItems(draft.items);
      }
    });

    return unsubscribe;
  }, []);

  // Persist local draft whenever unauthenticated or before cloud seed
  useEffect(() => {
    if (!isCloudSynced) {
      saveLocalDraft(workspace, items);
    }
  }, [workspace, items, isCloudSynced]);

  const handleSignIn = async () => {
    setBannerMessage(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setBannerMessage(
        err instanceof Error ? `Login dibatalkan atau gagal: ${err.message}` : 'Gagal masuk dengan Google.'
      );
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setBannerMessage('Anda keluar dari sesi cloud. Perubahan berikutnya tersimpan di perangkat ini.');
  };

  const handleSeedToCloud = async () => {
    if (!user) return;
    setIsSeedingCloud(true);
    setBannerMessage(null);
    try {
      const result = await seedWorkspaceToCloud(user.uid, workspace, items);
      setWorkspace(result.workspace);
      setItems(result.items);
      setIsCloudSynced(true);
      setNeedsCloudSeed(false);
      setBannerMessage('Seluruh lembar kerja RKT berhasil disimpan ke Cloud Firestore.');
    } catch (err) {
      setBannerMessage(
        err instanceof Error ? `Gagal menyimpan ke cloud: ${err.message}` : 'Gagal sinkronisasi cloud.'
      );
    } finally {
      setIsSeedingCloud(false);
    }
  };

  const handleSaveWorkspaceSettings = async (updated: SchoolWorkspace) => {
    if (user && isCloudSynced) {
      const saved = await updateCloudWorkspace(user.uid, updated);
      setWorkspace(saved);
    } else {
      setWorkspace(updated);
    }
    setBannerMessage('Identitas satuan pendidikan berhasil diperbarui.');
  };

  const handleSaveItem = async (
    draft: Omit<RktItem, 'id' | 'ownerId' | 'workspaceId'> & { id?: string }
  ) => {
    if (draft.id) {
      const existing = items.find((i) => i.id === draft.id);
      if (!existing) return;
      const updatedItem: RktItem = {
        ...existing,
        ...draft,
        id: existing.id,
      };
      if (user && isCloudSynced) {
        const saved = await updateCloudRktItem(user.uid, workspace.id, updatedItem);
        setItems((prev) => prev.map((i) => (i.id === saved.id ? saved : i)));
      } else {
        setItems((prev) => prev.map((i) => (i.id === updatedItem.id ? updatedItem : i)));
      }
    } else {
      const newId = `rkt_${Date.now().toString(36)}`;
      const newItem: RktItem = {
        ...draft,
        id: newId,
        ownerId: user?.uid || 'local-preview',
        workspaceId: workspace.id,
      };
      if (user && isCloudSynced) {
        const created = await createCloudRktItem(user.uid, workspace.id, newItem);
        setItems((prev) => [...prev, created]);
      } else {
        setItems((prev) => [...prev, newItem]);
      }
    }
  };

  const handleChangeStatus = async (item: RktItem, status: ProgressStatus) => {
    const updated = { ...item, progressStatus: status };
    setItems((prev) => prev.map((i) => (i.id === item.id ? updated : i)));
    if (user && isCloudSynced) {
      await updateCloudRktItem(user.uid, workspace.id, updated);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDeleteItem) return;
    const target = confirmDeleteItem;
    setConfirmDeleteItem(null);
    setItems((prev) => prev.filter((i) => i.id !== target.id));
    if (user && isCloudSynced) {
      await deleteCloudRktItem(workspace.id, target.id);
    }
  };

  const handleResetToDefaultTemplate = () => {
    setWorkspace(DEFAULT_WORKSPACE);
    setItems(DEFAULT_RKT_ITEMS);
    saveLocalDraft(DEFAULT_WORKSPACE, DEFAULT_RKT_ITEMS);
    setConfirmResetOpen(false);
    setBannerMessage('Data lembar kerja dikembalikan ke templat awal SMA Negeri 14 Kota Tidore Kepulauan.');
  };

  const navItems: { id: ActiveTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'overview', label: 'Ringkasan PBD', icon: LayoutDashboard },
    { id: 'worksheet', label: 'Lembar Kerja RKT', icon: FileSpreadsheet },
    { id: 'arkas', label: 'Rekap ARKAS', icon: Wallet },
    { id: 'print', label: 'Dokumen Resmi', icon: Printer },
  ];

  const activeTabTitle = navItems.find((n) => n.id === activeTab)?.label || 'Ringkasan PBD';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col lg:flex-row">
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden no-print"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`no-print fixed lg:sticky top-0 left-0 z-50 h-screen w-64 bg-white border-r border-slate-200 flex flex-col justify-between transition-transform duration-200 lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-5 space-y-6 overflow-y-auto">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-blue-700 text-white flex items-center justify-center font-bold text-xs shrink-0">
                RKT
              </div>
              <span className="font-display font-bold text-base text-slate-900 tracking-tight whitespace-nowrap">
                RKT Digital
              </span>
            </div>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden p-1 text-slate-500 hover:text-slate-900"
              aria-label="Tutup menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* School summary inside sidebar */}
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <Building2 className="w-3.5 h-3.5 shrink-0" />
              <span className="font-mono tabular-nums">NPSN {workspace.npsn}</span>
            </div>
            <div className="text-xs font-semibold text-slate-900 leading-snug">
              {workspace.schoolName}
            </div>
            <div className="text-xs text-slate-500">
              Tahun {workspace.academicYear} · {items.length} Kegiatan
            </div>
          </div>

          <nav className="space-y-1" aria-label="Navigasi Lembar Kerja">
            {navItems.map((nav) => {
              const Icon = nav.icon;
              const active = activeTab === nav.id;
              return (
                <button
                  key={nav.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(nav.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-blue-50 text-blue-800'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{nav.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="pt-4 border-t border-slate-200 space-y-1">
            <button
              type="button"
              onClick={() => {
                setSettingsOpen(true);
                setMobileMenuOpen(false);
              }}
              className="w-full flex items-center gap-3 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 rounded-lg transition-colors whitespace-nowrap"
            >
              <Settings className="w-4 h-4 shrink-0" />
              <span>Identitas Sekolah</span>
            </button>

            {!isCloudSynced && (
              <button
                type="button"
                onClick={() => {
                  setConfirmResetOpen(true);
                  setMobileMenuOpen(false);
                }}
                className="w-full flex items-center gap-3 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 rounded-lg transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4 shrink-0" />
                <span>Pulihkan Data Awal</span>
              </button>
            )}
          </div>
        </div>

        {/* Cloud Auth Footer inside Sidebar */}
        <div className="p-4 border-t border-slate-200 space-y-2.5 bg-white">
          {!authReady ? (
            <div className="text-xs text-slate-500">Memeriksa sesi...</div>
          ) : user ? (
            <div className="space-y-2">
              <div className="space-y-0.5">
                <div className="text-xs font-semibold text-slate-900 truncate">
                  {user.displayName || 'Operator Sekolah'}
                </div>
                <div className="text-xs text-slate-500 truncate">{user.email}</div>
                <div className="text-[11px] text-slate-600 flex items-center gap-1.5 pt-0.5">
                  <Cloud className="w-3.5 h-3.5 text-blue-700 shrink-0" />
                  <span>{isCloudSynced ? 'Tersinkron ke Cloud' : 'Mode Draf Lokal'}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                className="w-full px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5" />
                Keluar Akun
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="text-xs text-slate-500 leading-relaxed">
                Masuk dengan Google untuk menyimpan lembar kerja RKT ke database cloud.
              </div>
              <button
                type="button"
                onClick={handleSignIn}
                className="w-full px-3 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
              >
                <LogIn className="w-3.5 h-3.5" />
                Masuk dengan Google
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content Viewport */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar Contract: Breadcrumb Left — Primary Action Right */}
        <header className="no-print sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200 px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 rounded-lg"
              aria-label="Buka menu navigasi"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-slate-500 hidden sm:inline truncate">
                RKT {workspace.academicYear}
              </span>
              <span className="text-slate-300 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-slate-900 truncate">{activeTabTitle}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('print')}
              className="px-4 py-2 text-xs sm:text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-2"
            >
              <Printer className="w-4 h-4" />
              Cetak Dokumen RKT
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-[1320px] w-full mx-auto space-y-6">
          {/* Cloud Seed Banner when signed in without cloud workspace yet */}
          {user && needsCloudSeed && (
            <div className="no-print bg-blue-50 border border-blue-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="space-y-0.5">
                <div className="text-sm font-semibold text-slate-900">
                  Simpan Lembar Kerja ke Cloud Firestore
                </div>
                <p className="text-xs text-slate-600">
                  Akun Google Anda belum memiliki salinan data RKT di cloud. Simpan 16 baris data SMAN 14 Kota Tidore Kepulauan saat ini ke database pribadi Anda.
                </p>
              </div>
              <button
                type="button"
                disabled={isSeedingCloud}
                onClick={handleSeedToCloud}
                className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-2"
              >
                <CloudUpload className="w-4 h-4" />
                {isSeedingCloud ? 'Menyimpan ke Cloud...' : 'Simpan Data ke Cloud'}
              </button>
            </div>
          )}

          {bannerMessage && (
            <div className="no-print bg-white border border-slate-200 rounded-xl px-4 py-3 flex items-center justify-between gap-4 text-xs text-slate-700">
              <span>{bannerMessage}</span>
              <button
                type="button"
                onClick={() => setBannerMessage(null)}
                className="text-slate-400 hover:text-slate-700 shrink-0"
                aria-label="Tutup pemberitahuan"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {activeTab === 'overview' && (
            <OverviewDashboard
              workspace={workspace}
              items={items}
              onSelectIndicator={(indicator) => {
                setIndicatorFilter(indicator);
                setActiveTab('worksheet');
              }}
              onOpenWorksheet={() => setActiveTab('worksheet')}
              onOpenPrintPreview={() => setActiveTab('print')}
            />
          )}

          {activeTab === 'worksheet' && (
            <RktWorksheetTable
              workspace={workspace}
              items={items}
              isLoading={isLoadingCloud}
              indicatorFilter={indicatorFilter}
              onChangeIndicatorFilter={setIndicatorFilter}
              onAddNew={() => {
                setEditingItem(null);
                setItemModalOpen(true);
              }}
              onEditItem={(item) => {
                setEditingItem(item);
                setItemModalOpen(true);
              }}
              onDeleteItem={(item) => setConfirmDeleteItem(item)}
              onChangeStatus={handleChangeStatus}
            />
          )}

          {activeTab === 'arkas' && (
            <ArkasSummaryView
              workspace={workspace}
              items={items}
              onEditItem={(item) => {
                setEditingItem(item);
                setItemModalOpen(true);
              }}
            />
          )}

          {activeTab === 'print' && (
            <OfficialPrintPreview workspace={workspace} items={items} />
          )}
        </main>
      </div>

      {/* Add / Edit RKT Row Modal */}
      <RktItemModal
        isOpen={itemModalOpen}
        editingItem={editingItem}
        nextOrderNo={items.length > 0 ? Math.max(...items.map((i) => i.orderNo)) + 1 : 1}
        onClose={() => setItemModalOpen(false)}
        onSave={handleSaveItem}
      />

      {/* School Identity Modal */}
      <SchoolSettingsModal
        isOpen={settingsOpen}
        workspace={workspace}
        onClose={() => setSettingsOpen(false)}
        onSave={handleSaveWorkspaceSettings}
      />

      {/* Delete Confirmation Dialog */}
      {confirmDeleteItem && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-base font-semibold text-slate-900">
              Hapus Baris Kegiatan #{confirmDeleteItem.orderNo}?
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Kegiatan <span className="font-medium text-slate-900">{confirmDeleteItem.improvementActivity}</span> akan dihapus dari lembar kerja RKT Anda.
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteItem(null)}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg whitespace-nowrap shrink-0"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg whitespace-nowrap shrink-0"
              >
                Hapus Baris
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reset Template Confirmation Dialog */}
      {confirmResetOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-base font-semibold text-slate-900">
              Pulihkan Data Awal SMAN 14 Tidore Kepulauan?
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Seluruh perubahan lokal akan diganti kembali dengan 16 baris asli Lembar Kerja RKT SMA Negeri 14 Kota Tidore Kepulauan (NPSN 69830665).
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg whitespace-nowrap shrink-0"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleResetToDefaultTemplate}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg whitespace-nowrap shrink-0"
              >
                Pulihkan Data
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <RktWorkspaceShell />
    </ErrorBoundary>
  );
}
