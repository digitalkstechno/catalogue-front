export type AuditActivityType =
  | 'CREATED'
  | 'UPDATED'
  | 'DELETED'
  | 'CANCELLED'
  | 'REFUNDED'
  | 'REPLIED'
  | 'INTERNAL NOTE'
  | 'CLOSED'
  | 'REOPENED'
  | 'STATUS CHANGED';

export interface AuditLogEntry {
  id: string;
  userName: string;
  userEmail: string;
  userInitials: string;
  module: string;
  activity: AuditActivityType;
  details: string;
  dateLabel: string;
  timeLabel: string;
  createdAtIso: string;
}

const STORAGE_KEY = 'texloom_audit_logs_v1';
export const AUDIT_LOG_EVENT = 'texloom:audit-log-added';

function getInitials(name: string): string {
  const cleaned = name.replace(/\(.*?\)/g, '').trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'AD';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function formatAuditDateTime(date: Date): {
  dateLabel: string;
  timeLabel: string;
} {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();

  const timeLabel = date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });

  return {
    dateLabel: `${day}/${month}/${year}`,
    timeLabel,
  };
}

export const INITIAL_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: 'LOG-2026-0901',
    userName: 'Vikram Mehta',
    userEmail: 'vikram.mehta@texloom.in',
    userInitials: 'VM',
    module: 'SUBSCRIPTION',
    activity: 'UPDATED',
    details:
      'Subscription "SUB-2026-0141" (Shree Laxmi Weaves) was updated by Vikram Mehta: plan changed from "Growth Pro" to "Enterprise Mill", billingCycle changed from "Quarterly" to "Yearly", status confirmed as "Active"',
    dateLabel: '28/11/2026',
    timeLabel: '3:38:27 PM',
    createdAtIso: '2026-11-28T15:38:27.000Z',
  },
  {
    id: 'LOG-2026-0902',
    userName: 'Vikram Mehta',
    userEmail: 'vikram.mehta@texloom.in',
    userInitials: 'VM',
    module: 'SUBSCRIPTION',
    activity: 'CREATED',
    details:
      'Subscription "SUB-2026-0142" (Surat Silk Emporium) for plan "Growth Pro" (Quarterly) was assigned manually by Vikram Mehta',
    dateLabel: '28/11/2026',
    timeLabel: '3:36:18 PM',
    createdAtIso: '2026-11-28T15:36:18.000Z',
  },
  {
    id: 'LOG-2026-0903',
    userName: 'Neha Kapoor',
    userEmail: 'neha.kapoor@texloom.in',
    userInitials: 'NK',
    module: 'PAYMENT',
    activity: 'REFUNDED',
    details:
      'Payment "TXN-2026-0415" (Ratanpur Looms Pvt Ltd) was updated by Neha Kapoor: status changed from "Success" to "Refunded", refundedAmount changed from "₹0" to "₹5,899"',
    dateLabel: '28/11/2026',
    timeLabel: '3:27:01 PM',
    createdAtIso: '2026-11-28T15:27:01.000Z',
  },
  {
    id: 'LOG-2026-0904',
    userName: 'Aarav Shah',
    userEmail: 'aarav.shah@texloom.in',
    userInitials: 'AS',
    module: 'SUPPORT',
    activity: 'INTERNAL NOTE',
    details:
      'Ticket "TKT-2026-0303" (Shree Laxmi Weaves) received an internal note by Aarav Shah: "Checked Enterprise Mill SKU quota. Bulk CSV worker batch size needs chunking at 500 rows."',
    dateLabel: '28/11/2026',
    timeLabel: '2:18:45 PM',
    createdAtIso: '2026-11-28T14:18:45.000Z',
  },
  {
    id: 'LOG-2026-0905',
    userName: 'Rajesh Varma',
    userEmail: 'rajesh.varma@textiles.com',
    userInitials: 'RV',
    module: 'PRODUCT',
    activity: 'UPDATED',
    details:
      'Product "Banarasi Katan Silk Brocade" (SKU-BNR-01) was updated by Rajesh Varma: unitPrice changed from "₹1,750" to "₹1,850", stock changed from "420 m" to "580 m"',
    dateLabel: '28/11/2026',
    timeLabel: '1:42:10 PM',
    createdAtIso: '2026-11-28T13:42:10.000Z',
  },
  {
    id: 'LOG-2026-0906',
    userName: 'Rajesh Varma',
    userEmail: 'rajesh.varma@textiles.com',
    userInitials: 'RV',
    module: 'CATEGORY',
    activity: 'CREATED',
    details:
      'Category "Banarasi Brocade" was created by Rajesh Varma (visibleOnStorefront: true, status: Active)',
    dateLabel: '28/11/2026',
    timeLabel: '12:15:33 PM',
    createdAtIso: '2026-11-28T12:15:33.000Z',
  },
  {
    id: 'LOG-2026-0907',
    userName: 'Vikram Mehta',
    userEmail: 'vikram.mehta@texloom.in',
    userInitials: 'VM',
    module: 'PAYMENT',
    activity: 'CREATED',
    details:
      'Offline Payment "TXN-2026-0412" (Navrang Textile Mills, ₹50,000 via Bank Transfer) was recorded & approved by Vikram Mehta',
    dateLabel: '28/11/2026',
    timeLabel: '11:05:09 AM',
    createdAtIso: '2026-11-28T11:05:09.000Z',
  },
];

export function readAuditLogs(): AuditLogEntry[] {
  if (typeof window === 'undefined') return INITIAL_AUDIT_LOGS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_AUDIT_LOGS));
      return INITIAL_AUDIT_LOGS;
    }
    const parsed = JSON.parse(raw) as AuditLogEntry[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_AUDIT_LOGS;
  } catch {
    return INITIAL_AUDIT_LOGS;
  }
}

export interface RecordAuditLogInput {
  userName?: string;
  userEmail?: string;
  module: string;
  activity: AuditActivityType;
  details: string;
}

export function recordAuditLog({
  userName = 'Vikram Mehta',
  userEmail,
  module,
  activity,
  details,
}: RecordAuditLogInput): AuditLogEntry {
  const cleanName = userName.replace(/\s*\(.*?\)\s*/g, '').trim() || 'Admin';
  const resolvedEmail =
    userEmail ||
    (cleanName.toLowerCase().includes('rajesh')
      ? 'rajesh.varma@textiles.com'
      : `${cleanName.toLowerCase().replace(/\s+/g, '.')}@texloom.in`);

  const now = new Date();
  const { dateLabel, timeLabel } = formatAuditDateTime(now);

  const entry: AuditLogEntry = {
    id: `LOG-${Date.now()}-${Math.floor(100 + Math.random() * 899)}`,
    userName: cleanName,
    userEmail: resolvedEmail,
    userInitials: getInitials(cleanName),
    module: module.toUpperCase(),
    activity,
    details,
    dateLabel,
    timeLabel,
    createdAtIso: now.toISOString(),
  };

  if (typeof window !== 'undefined') {
    const existing = readAuditLogs();
    const updated = [entry, ...existing].slice(0, 250);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage quota errors
    }
    window.dispatchEvent(new CustomEvent(AUDIT_LOG_EVENT, { detail: entry }));
  }

  return entry;
}

export function getActivityBadgeClasses(activity: AuditActivityType): string {
  switch (activity) {
    case 'CREATED':
    case 'REOPENED':
      return 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]';
    case 'UPDATED':
    case 'REPLIED':
    case 'STATUS CHANGED':
      return 'bg-[#EEF2FF] text-[#4338CA] border-[#C7D2FE]';
    case 'DELETED':
    case 'CANCELLED':
    case 'REFUNDED':
    case 'CLOSED':
      return 'bg-[#FFF1F2] text-[#BE123C] border-[#FECDD3]';
    case 'INTERNAL NOTE':
      return 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]';
    default:
      return 'bg-[#F1F5F9] text-[#475569] border-[#E2E8F0]';
  }
}
