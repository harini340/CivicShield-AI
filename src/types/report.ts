export const CATEGORY_GROUPS = [
  {
    id: 'scams-phishing',
    heading: 'SCAMS AND PHISHING',
    items: [
      {
        value: 'Fake SMS or phishing',
        example: 'Tax refund link asking for OTP',
        quickExamples: [
          'Received an SMS claiming a tax refund is ready and asking for an OTP on an unknown link.',
          'Got a text saying my utility connection will be cut unless I verify via a shortened URL.',
          'Phishing email using a civic department logo asking me to re-enter login details.',
        ],
        colorBar: 'bg-amber-500',
        colorText: 'text-amber-300',
        colorDot: 'bg-amber-400',
      },
      {
        value: 'Fake website or app',
        example: 'A look-alike government portal',
        quickExamples: [
          'Found a look-alike website copying the official portal layout with a slightly different domain.',
          'Saw a third-party mobile app impersonating the city certificate service.',
          'Search ad led to an unofficial clone site charging extra fees for a free civic form.',
        ],
        colorBar: 'bg-orange-500',
        colorText: 'text-orange-300',
        colorDot: 'bg-orange-400',
      },
      {
        value: 'Payment or UPI fraud',
        example: 'Fee payment on a fake page',
        quickExamples: [
          'Paid a portal fee on a fake checkout page and the transaction went to an unknown account.',
          'QR code on a fake notice redirected to a personal UPI handle instead of the treasury.',
          'Card payment page looked altered and charged multiple times without issuing a receipt.',
        ],
        colorBar: 'bg-rose-500',
        colorText: 'text-rose-300',
        colorDot: 'bg-rose-400',
      },
      {
        value: 'Impersonation call or message',
        example: 'Caller pretends to be an officer',
        quickExamples: [
          'Caller pretended to be a tax department officer threatening a penalty unless paid today.',
          'Received a WhatsApp message from an account posing as municipal support asking for verification.',
          'Automated voice call claimed my ID record was flagged and asked to press 1 for an officer.',
        ],
        colorBar: 'bg-yellow-500',
        colorText: 'text-yellow-300',
        colorDot: 'bg-yellow-400',
      },
    ],
  },
  {
    id: 'accounts-access',
    heading: 'ACCOUNTS AND ACCESS',
    items: [
      {
        value: 'Suspicious login',
        example: 'Login alert from another city',
        quickExamples: [
          'Received a sign-in alert from another city at a time when nobody used this account.',
          'Multiple failed login notifications appeared for the portal account overnight.',
          'Unrecognized device session listed in account login activity.',
        ],
        colorBar: 'bg-sky-500',
        colorText: 'text-sky-300',
        colorDot: 'bg-sky-400',
      },
      {
        value: 'Account takeover',
        example: 'Password changed by someone else',
        quickExamples: [
          'Password and recovery email were changed without my permission and I am locked out.',
          'Someone accessed the citizen account and submitted applications I did not authorize.',
          'Two-factor settings were modified by an unknown session earlier today.',
        ],
        colorBar: 'bg-indigo-500',
        colorText: 'text-indigo-300',
        colorDot: 'bg-indigo-400',
      },
      {
        value: 'Unauthorized access to records',
        example: 'Staff viewing files they should not',
        quickExamples: [
          'Another user’s private documents appeared inside my portal dashboard after logging in.',
          'Observed an internal account accessing citizen records unrelated to its department.',
          'Direct document URL opened another applicant’s file without authentication.',
        ],
        colorBar: 'bg-red-500',
        colorText: 'text-red-300',
        colorDot: 'bg-red-400',
      },
    ],
  },
  {
    id: 'service-problems',
    heading: 'SERVICE PROBLEMS',
    items: [
      {
        value: 'Portal slow or down',
        example: 'Errors for everyone since morning',
        quickExamples: [
          'Portal has been returning 503 timeout errors for all users since this morning.',
          'Login and submission pages take several minutes to load and fail before completing.',
          'Payment confirmation step hangs indefinitely across multiple devices and networks.',
        ],
        colorBar: 'bg-cyan-500',
        colorText: 'text-cyan-300',
        colorDot: 'bg-cyan-400',
      },
      {
        value: 'Website defaced',
        example: 'Page content changed or replaced',
        quickExamples: [
          'The public homepage banner was replaced with unauthorized text and strange links.',
          'Help page content appears altered and redirects visitors to an external site.',
          'Unexpected popup message appears on the portal landing page before login.',
        ],
        colorBar: 'bg-purple-500',
        colorText: 'text-purple-300',
        colorDot: 'bg-purple-400',
      },
    ],
  },
  {
    id: 'data-systems',
    heading: 'DATA AND SYSTEMS',
    items: [
      {
        value: 'Data leak',
        example: 'Citizen records on a public link',
        quickExamples: [
          'Found a public link hosting downloadable spreadsheets of citizen portal records.',
          'An open web directory on the service subdomain exposes uploaded PDF documents.',
          'Database export from a public service appeared on a public forum or paste site.',
        ],
        colorBar: 'bg-red-600',
        colorText: 'text-red-300',
        colorDot: 'bg-red-500',
      },
      {
        value: 'Malware or ransomware',
        example: 'Files locked and ransom message',
        quickExamples: [
          'System files on a kiosk or office terminal are locked with a ransom note on screen.',
          'Portal download link served an executable file flagged by security software.',
          'Public Wi-Fi captive portal prompted to install an unknown certificate or software update.',
        ],
        colorBar: 'bg-fuchsia-500',
        colorText: 'text-fuchsia-300',
        colorDot: 'bg-fuchsia-400',
      },
      {
        value: 'Other',
        example: 'Another security or service issue',
        quickExamples: [
          'Noticed an unusual security warning or certificate error when opening the service.',
          'Observed suspicious activity on a civic service not covered by the listed categories.',
          'Reporting a potential privacy or technical flaw found during normal portal use.',
        ],
        colorBar: 'bg-slate-400',
        colorText: 'text-slate-300',
        colorDot: 'bg-slate-400',
      },
    ],
  },
] as const;

export type ReportCategory = (typeof CATEGORY_GROUPS)[number]['items'][number]['value'];

export interface CategoryMeta {
  value: ReportCategory;
  example: string;
  quickExamples: readonly string[];
  colorBar: string;
  colorText: string;
  colorDot: string;
}

export const ALL_CATEGORY_ITEMS: readonly CategoryMeta[] = CATEGORY_GROUPS.flatMap(
  (group): readonly CategoryMeta[] => group.items
);

export const REPORT_CATEGORIES: readonly ReportCategory[] = ALL_CATEGORY_ITEMS.map(
  (item) => item.value
);

export const REPORT_SERVICES = [
  'Tax portal',
  'Complaint portal',
  'Utility billing',
  'Property registration',
  'Certificates and ID services',
  'Public Wi-Fi',
  'Payment gateway',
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

const HIGH_PRIORITY_CATEGORIES = new Set<string>([
  'Data leak',
  'Malware or ransomware',
  'Unauthorized access to records',
  'Payment or UPI fraud',
]);

const MEDIUM_PRIORITY_CATEGORIES = new Set<string>([
  'Suspicious login',
  'Account takeover',
  'Fake website or app',
  'Impersonation call or message',
]);

export function computeStartingPriority(category: string, severity: number): PriorityLevel {
  if (HIGH_PRIORITY_CATEGORIES.has(category) || severity === 4 || severity === 5) {
    return 'High';
  }
  if (MEDIUM_PRIORITY_CATEGORIES.has(category) || severity === 3) {
    return 'Medium';
  }
  return 'Low';
}

export function getCategoryMeta(category: string): CategoryMeta {
  const found = ALL_CATEGORY_ITEMS.find((item) => item.value === category);
  if (found) return found;
  return ALL_CATEGORY_ITEMS[ALL_CATEGORY_ITEMS.length - 1];
}

export function getEffectivePriority(
  report: Pick<ReportRow, 'analyst_priority' | 'ai_priority' | 'priority'>
): PriorityLevel {
  const raw = report.analyst_priority || report.ai_priority || report.priority || 'Low';
  if (raw === 'High' || raw === 'Medium' || raw === 'Low') {
    return raw;
  }
  return 'Low';
}

export function hasAiAnalysis(report: Partial<ReportRow>): boolean {
  return Boolean(
    report.ai_category ||
      (report.ai_risk_score !== null && report.ai_risk_score !== undefined) ||
      report.ai_priority ||
      report.ai_explanation ||
      report.ai_action ||
      (Array.isArray(report.ai_indicators) && report.ai_indicators.length > 0)
  );
}
