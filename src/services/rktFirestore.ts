import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { RKT_LIMITS, RktItem, SchoolWorkspace } from '../types/rkt';

function sanitizeString(val: string, maxLen: number): string {
  return val.trim().slice(0, maxLen);
}

function sanitizeActivityList(list: string[]): string[] {
  return list
    .map((s) => sanitizeString(s, RKT_LIMITS.activityItemMax))
    .filter((s) => s.length > 0)
    .slice(0, RKT_LIMITS.activityListMax);
}

export function sanitizeWorkspacePayload(ws: SchoolWorkspace, ownerId: string) {
  const cleanNpsn = ws.npsn.replace(/\D/g, '').slice(0, 8).padEnd(8, '0');
  return {
    ownerId,
    schoolName: sanitizeString(ws.schoolName, RKT_LIMITS.schoolName.max) || 'SMA NEGERI 14 KOTA TIDORE KEPULAUAN',
    npsn: RKT_LIMITS.npsn.pattern.test(cleanNpsn) ? cleanNpsn : '69830665',
    academicYear: sanitizeString(ws.academicYear, RKT_LIMITS.academicYear.max) || '2027',
    location: sanitizeString(ws.location, RKT_LIMITS.location.max) || 'Oba Selatan',
    signatureDate: sanitizeString(ws.signatureDate, RKT_LIMITS.signatureDate.max) || '08 Desember 2026',
    principalName: sanitizeString(ws.principalName, RKT_LIMITS.principalName.max) || 'Kepala Sekolah',
    principalNip: sanitizeString(ws.principalNip, RKT_LIMITS.principalNip.max),
    seededTemplate: Boolean(ws.seededTemplate),
  };
}

export function sanitizeRktItemPayload(item: RktItem, ownerId: string, workspaceId: string) {
  return {
    ownerId,
    workspaceId,
    orderNo: Math.max(1, Math.min(500, Math.round(Number(item.orderNo) || 1))),
    indicator: sanitizeString(item.indicator, RKT_LIMITS.indicator.max) || 'Indikator Prioritas',
    indicatorScore: sanitizeString(item.indicatorScore, RKT_LIMITS.indicatorScore.max),
    indicatorLevel: item.indicatorLevel,
    issueSummary: sanitizeString(item.issueSummary, RKT_LIMITS.issueSummary.max) || 'Ringkasan identifikasi',
    rootCause: sanitizeString(item.rootCause, RKT_LIMITS.rootCause.max) || 'Akar masalah',
    improvementActivity: sanitizeString(item.improvementActivity, RKT_LIMITS.improvementActivity.max) || 'Kegiatan benahi',
    costedActivities: sanitizeActivityList(item.costedActivities),
    nonCostedActivities: sanitizeActivityList(item.nonCostedActivities),
    arkasNote: sanitizeString(item.arkasNote, RKT_LIMITS.arkasNote.max),
    timeline: sanitizeString(item.timeline, RKT_LIMITS.timeline.max),
    progressStatus: item.progressStatus,
  };
}

export async function ensureUserProfile(user: User): Promise<void> {
  const userRef = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      await setDoc(userRef, {
        uid: user.uid,
        displayName: sanitizeString(user.displayName || user.email || 'Operator Sekolah', 160),
        email: sanitizeString(user.email || '', 200),
        role: 'operator',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}`);
  }
}

export async function fetchUserWorkspaceAndItems(
  uid: string
): Promise<{ workspace: SchoolWorkspace | null; items: RktItem[] }> {
  const wsPath = 'workspaces';
  try {
    const wsQuery = query(collection(db, wsPath), where('ownerId', '==', uid), limit(10));
    const wsSnap = await getDocs(wsQuery);
    if (wsSnap.empty) {
      return { workspace: null, items: [] };
    }
    const wsDoc = wsSnap.docs[0];
    const wsData = wsDoc.data() as Omit<SchoolWorkspace, 'id'>;
    const workspace: SchoolWorkspace = {
      id: wsDoc.id,
      ...wsData,
    };

    const itemsPath = `workspaces/${wsDoc.id}/rktItems`;
    const itemsQuery = query(collection(db, itemsPath), where('ownerId', '==', uid), limit(100));
    const itemsSnap = await getDocs(itemsQuery);
    const items: RktItem[] = itemsSnap.docs
      .map((d) => ({
        id: d.id,
        ...(d.data() as Omit<RktItem, 'id'>),
      }))
      .sort((a, b) => a.orderNo - b.orderNo);

    return { workspace, items };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, wsPath);
  }
}

export async function seedWorkspaceToCloud(
  uid: string,
  workspaceDraft: SchoolWorkspace,
  itemsDraft: RktItem[]
): Promise<{ workspace: SchoolWorkspace; items: RktItem[] }> {
  const workspaceId = `ws_${uid.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48)}`;
  const wsRef = doc(db, 'workspaces', workspaceId);
  const wsPayload = sanitizeWorkspacePayload({ ...workspaceDraft, seededTemplate: true }, uid);

  try {
    const batch = writeBatch(db);
    batch.set(wsRef, {
      ...wsPayload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const syncedItems: RktItem[] = itemsDraft.map((item, idx) => {
      const itemId = `rkt_${String(idx + 1).padStart(2, '0')}_${Date.now().toString(36).slice(-4)}`;
      const itemRef = doc(db, 'workspaces', workspaceId, 'rktItems', itemId);
      const itemPayload = sanitizeRktItemPayload(
        { ...item, orderNo: idx + 1 },
        uid,
        workspaceId
      );
      batch.set(itemRef, {
        ...itemPayload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return {
        id: itemId,
        ...itemPayload,
      };
    });

    await batch.commit();
    return {
      workspace: { id: workspaceId, ...wsPayload },
      items: syncedItems,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `workspaces/${workspaceId}`);
  }
}

export async function updateCloudWorkspace(
  uid: string,
  workspace: SchoolWorkspace
): Promise<SchoolWorkspace> {
  const wsRef = doc(db, 'workspaces', workspace.id);
  const payload = sanitizeWorkspacePayload(workspace, uid);
  try {
    await updateDoc(wsRef, {
      schoolName: payload.schoolName,
      npsn: payload.npsn,
      academicYear: payload.academicYear,
      location: payload.location,
      signatureDate: payload.signatureDate,
      principalName: payload.principalName,
      principalNip: payload.principalNip,
      seededTemplate: payload.seededTemplate,
      updatedAt: serverTimestamp(),
    });
    return { ...workspace, ...payload };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `workspaces/${workspace.id}`);
  }
}

export async function createCloudRktItem(
  uid: string,
  workspaceId: string,
  item: RktItem
): Promise<RktItem> {
  const itemId = item.id.replace(/[^a-zA-Z0-9_-]/g, '') || `rkt_${Date.now()}`;
  const itemRef = doc(db, 'workspaces', workspaceId, 'rktItems', itemId);
  const payload = sanitizeRktItemPayload(item, uid, workspaceId);
  try {
    await setDoc(itemRef, {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { id: itemId, ...payload };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `workspaces/${workspaceId}/rktItems/${itemId}`);
  }
}

export async function updateCloudRktItem(
  uid: string,
  workspaceId: string,
  item: RktItem
): Promise<RktItem> {
  const itemRef = doc(db, 'workspaces', workspaceId, 'rktItems', item.id);
  const payload = sanitizeRktItemPayload(item, uid, workspaceId);
  try {
    await updateDoc(itemRef, {
      orderNo: payload.orderNo,
      indicator: payload.indicator,
      indicatorScore: payload.indicatorScore,
      indicatorLevel: payload.indicatorLevel,
      issueSummary: payload.issueSummary,
      rootCause: payload.rootCause,
      improvementActivity: payload.improvementActivity,
      costedActivities: payload.costedActivities,
      nonCostedActivities: payload.nonCostedActivities,
      arkasNote: payload.arkasNote,
      timeline: payload.timeline,
      progressStatus: payload.progressStatus,
      updatedAt: serverTimestamp(),
    });
    return { ...item, ...payload };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `workspaces/${workspaceId}/rktItems/${item.id}`);
  }
}

export async function deleteCloudRktItem(
  workspaceId: string,
  itemId: string
): Promise<void> {
  const itemRef = doc(db, 'workspaces', workspaceId, 'rktItems', itemId);
  try {
    await deleteDoc(itemRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `workspaces/${workspaceId}/rktItems/${itemId}`);
  }
}
