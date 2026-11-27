export const REPORT_CATEGORIES = [
  'Fake SMS or phishing',
  'Portal slow or down',
  'Suspicious login',
  'Data leak',
  'Other',
] as const;

export type ReportCategory = (typeof REPORT_CATEGORIES)[number];

export const REPORT_SERVICES = [
  'Tax portal',
  'Complaint portal',
  'Utility billing',
  'Other',
] as const;

export type ReportService = (typeof REPORT_SERVICES)[number];

export const PRIORITY_LEVELS = ['High', 'Medium', 'Low'] as const;
export type PriorityLevel = (typeof PRIORITY_LEVELS)[number];

export const REPORT_STATUSES = ['New', 'Reviewing', 'Resolved'] as const;
export type ReportStatus = (typeof REPORT_STATUSES)[number];

export type AnalystDecision = 'agree' | 'changed';

export interface ReportRow {
  id: string;
  created_at: string;
  category: string;
  service: string;
  description: string;
  severity: number;
  priority: PriorityLevel | string;
  status: ReportStatus | string;
  ai_category: string | null;
  ai_risk_score: number | null;
  ai_priority: PriorityLevel | string | null;
  ai_indicators: string[] | null;
  ai_explanation: string | null;
  ai_action: string | null;
  ai_confidence: number | string | null;
  analyst_decision: AnalystDecision | string | null;
  analyst_priority: PriorityLevel | string | null;
}

export function computeStartingPriority(category: string, severity: number): PriorityLevel {
  if (category === 'Data leak' || severity === 4 || severity === 5) {
    return 'High';
  }
  if (severity === 3 || category === 'Suspicious login') {
    return 'Medium';
  }
  return 'Low';
}

export function getEffectivePriority(report: Pick<ReportRow, 'analyst_priority' | 'ai_priority' | 'priority'>): PriorityLevel {
  const raw = report.analyst_priority || report.ai_priority || report.priority || 'Low';
  if (raw === 'High' || raw === 'Medium' || raw === 'Low') {
    return raw;
  }
  return 'Low';
}

export function hasAiAnalysis(report: Partial<ReportRow>): boolean {
  return Boolean(
    report.ai_category ||
      report.ai_risk_score !== null && report.ai_risk_score !== undefined ||
      report.ai_priority ||
      report.ai_explanation ||
      report.ai_action ||
      (Array.isArray(report.ai_indicators) && report.ai_indicators.length > 0)
  );
}
