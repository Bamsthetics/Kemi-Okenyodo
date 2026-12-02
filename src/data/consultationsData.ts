export const CONSULTATION_ENGAGEMENT_TYPES = [
  'Security & Justice Sector Reform Advisory',
  'Gender, Women, Peace & Security (WPS) Strategy',
  'Election Security & Conflict Risk Assessment',
  'Keynote Speaking, Board & Executive Training',
] as const;

export type ConsultationEngagementType = (typeof CONSULTATION_ENGAGEMENT_TYPES)[number];

export const CONSULTATION_STATUSES = [
  'New',
  'In Review',
  'Scheduled',
  'Archived',
] as const;

export type ConsultationStatus = (typeof CONSULTATION_STATUSES)[number];

export interface ConsultationRecord {
  id: number;
  full_name: string;
  organization: string;
  work_email: string;
  engagement_type: string;
  timeline_region: string;
  mandate_overview: string;
  status: ConsultationStatus;
  created_at: string;
}

export interface PracticeAreaDetail {
  index: string;
  title: ConsultationEngagementType;
  summary: string;
  typicalScope: string;
}

export const PRACTICE_AREAS: PracticeAreaDetail[] = [
  {
    index: '01',
    title: 'Security & Justice Sector Reform Advisory',
    summary:
      'Strategic institutional design, statutory compliance reviews, police accountability frameworks, and citizen-centered justice delivery for ministries, development partners, and oversight bodies.',
    typicalScope: 'Policy diagnostics · Statutory reform · Civilian oversight design',
  },
  {
    index: '02',
    title: 'Gender, Women, Peace & Security (WPS) Strategy',
    summary:
      'National and sub-national WPS action plans, gender-responsive security sector policies, institutional inclusion audits, and survivor-centered protection architecture.',
    typicalScope: 'WPS frameworks · Institutional gender audits · Leadership pipelines',
  },
  {
    index: '03',
    title: 'Election Security & Conflict Risk Assessment',
    summary:
      'Pre-election security threat mapping, gender-based electoral violence mitigation, early warning systems, and multi-agency coordination briefs for electoral cycles.',
    typicalScope: 'Threat assessments · Early warning desks · Civic-security liaison',
  },
  {
    index: '04',
    title: 'Keynote Speaking, Board & Executive Training',
    summary:
      'High-level policy keynotes, diplomatic roundtables, governance board advisory, and tailored executive briefings on public safety, rule of law, and women’s leadership.',
    typicalScope: 'Keynotes · Diplomatic briefings · Board & executive retreats',
  },
];

const CONSULTATIONS_STORAGE_KEY = 'kemi_admin_consultations';

export function isValidConsultationStatus(value: unknown): value is ConsultationStatus {
  return (
    typeof value === 'string' &&
    (CONSULTATION_STATUSES as readonly string[]).includes(value)
  );
}

export function normalizeConsultationRow(row: Record<string, unknown>): ConsultationRecord {
  const rawStatus = typeof row.status === 'string' ? row.status : 'New';
  const status: ConsultationStatus = isValidConsultationStatus(rawStatus) ? rawStatus : 'New';
  return {
    id: Number(row.id) || Date.now(),
    full_name: String(row.full_name ?? '').trim(),
    organization: String(row.organization ?? '').trim(),
    work_email: String(row.work_email ?? '').trim(),
    engagement_type: String(row.engagement_type ?? CONSULTATION_ENGAGEMENT_TYPES[0]).trim(),
    timeline_region: String(row.timeline_region ?? '').trim(),
    mandate_overview: String(row.mandate_overview ?? '').trim(),
    status,
    created_at: String(row.created_at ?? new Date().toISOString()),
  };
}

export function getStoredConsultations(): ConsultationRecord[] {
  try {
    const raw = localStorage.getItem(CONSULTATIONS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
      .map(normalizeConsultationRow)
      .sort((a, b) => (b.created_at || '').localeCompare(a.created_at || ''));
  } catch {
    return [];
  }
}

export function saveStoredConsultations(records: ConsultationRecord[]): void {
  try {
    localStorage.setItem(CONSULTATIONS_STORAGE_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage quota or private mode errors
  }
}
