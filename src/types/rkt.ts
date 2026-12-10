export type IndicatorLevel = 'Kurang' | 'Sedang' | 'Baik' | 'Operasional';

export type ProgressStatus = 'Belum Dimulai' | 'Berjalan' | 'Selesai';

export interface SchoolWorkspace {
  id: string;
  ownerId: string;
  schoolName: string;
  npsn: string;
  academicYear: string;
  location: string;
  signatureDate: string;
  principalName: string;
  principalNip: string;
  seededTemplate: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface RktItem {
  id: string;
  ownerId: string;
  workspaceId: string;
  orderNo: number;
  indicator: string;
  indicatorScore: string;
  indicatorLevel: IndicatorLevel;
  issueSummary: string;
  rootCause: string;
  improvementActivity: string;
  costedActivities: string[];
  nonCostedActivities: string[];
  arkasNote: string;
  timeline: string;
  progressStatus: ProgressStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ValidationLimits {
  schoolName: { min: number; max: number };
  npsn: { exact: number; pattern: RegExp };
  academicYear: { min: number; max: number };
  location: { min: number; max: number };
  signatureDate: { min: number; max: number };
  principalName: { min: number; max: number };
  principalNip: { max: number };
  indicator: { min: number; max: number };
  indicatorScore: { max: number };
  issueSummary: { min: number; max: number };
  rootCause: { min: number; max: number };
  improvementActivity: { min: number; max: number };
  arkasNote: { max: number };
  timeline: { max: number };
  activityItemMax: number;
  activityListMax: number;
}

// Synchronized verbatim with firebase-blueprint.json & firestore.rules
export const RKT_LIMITS: ValidationLimits = {
  schoolName: { min: 3, max: 200 },
  npsn: { exact: 8, pattern: /^[0-9]{8}$/ },
  academicYear: { min: 4, max: 10 },
  location: { min: 2, max: 120 },
  signatureDate: { min: 4, max: 60 },
  principalName: { min: 3, max: 160 },
  principalNip: { max: 50 },
  indicator: { min: 2, max: 200 },
  indicatorScore: { max: 40 },
  issueSummary: { min: 2, max: 400 },
  rootCause: { min: 2, max: 500 },
  improvementActivity: { min: 2, max: 300 },
  arkasNote: { max: 500 },
  timeline: { max: 80 },
  activityItemMax: 400,
  activityListMax: 15,
};
