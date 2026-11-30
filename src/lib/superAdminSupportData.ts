import { StatusVariant } from '@/types';

export type TicketCategory =
  | 'Technical'
  | 'Billing'
  | 'Account'
  | 'Feature Request'
  | 'Other';

export type TicketPriority = 'Low' | 'Normal' | 'High' | 'Urgent';

export type TicketStatus =
  | 'Open'
  | 'In Progress'
  | 'Waiting for Client'
  | 'Resolved'
  | 'Closed';

export interface TicketAttachment {
  name: string;
  sizeLabel: string;
  type: string;
}

export interface TicketCommunicationItem {
  id: string;
  kind: 'reply' | 'internal_note' | 'system';
  author: string;
  roleLabel: string;
  timestamp: string;
  message: string;
  attachment?: TicketAttachment;
}

export interface SupportTicketRecord {
  ticketId: string;
  clientId: string;
  clientName: string;
  raisedBy: string;
  subject: string;
  category: TicketCategory;
  priority: TicketPriority;
  description: string;
  attachment?: TicketAttachment;
  assignedTo: string;
  status: TicketStatus;
  resolutionNote: string;
  linkedSubscriptionId?: string;
  linkedTransactionId?: string;
  createdAt: string;
  communications: TicketCommunicationItem[];
}

export const TICKET_CATEGORIES: TicketCategory[] = [
  'Technical',
  'Billing',
  'Account',
  'Feature Request',
  'Other',
];

export const TICKET_PRIORITIES: TicketPriority[] = [
  'Low',
  'Normal',
  'High',
  'Urgent',
];

export const TICKET_STATUSES: TicketStatus[] = [
  'Open',
  'In Progress',
  'Waiting for Client',
  'Resolved',
  'Closed',
];

export const SUPPORT_ADMIN_OWNERS: string[] = [
  'Unassigned',
  'Vikram Mehta (Super Admin)',
  'Neha Kapoor (Billing Ops)',
  'Aarav Shah (Tech Support)',
  'Riya Patel (Success Lead)',
];

export const MAX_ATTACHMENT_BYTES = 5 * 1024 * 1024; // 5 MB
export const ALLOWED_ATTACHMENT_EXTENSIONS = [
  '.pdf',
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
  '.txt',
];

export function validateTicketAttachment(file: File): {
  valid: boolean;
  error?: string;
  attachment?: TicketAttachment;
} {
  const lower = file.name.toLowerCase();
  const hasAllowedExt = ALLOWED_ATTACHMENT_EXTENSIONS.some((ext) =>
    lower.endsWith(ext)
  );
  if (!hasAllowedExt) {
    return {
      valid: false,
      error: `Unsupported file type. Allowed: ${ALLOWED_ATTACHMENT_EXTENSIONS.join(', ')}`,
    };
  }
  if (file.size > MAX_ATTACHMENT_BYTES) {
    return {
      valid: false,
      error: 'File exceeds 5 MB maximum attachment limit.',
    };
  }

  const sizeKb = Math.max(1, Math.round(file.size / 1024));
  const sizeLabel =
    sizeKb >= 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`;

  return {
    valid: true,
    attachment: {
      name: file.name,
      sizeLabel,
      type: file.type || 'application/octet-stream',
    },
  };
}

export function getTicketPriorityVariant(priority: TicketPriority): StatusVariant {
  switch (priority) {
    case 'Urgent':
      return 'red';
    case 'High':
      return 'amber';
    case 'Normal':
      return 'blue';
    case 'Low':
      return 'slate';
    default:
      return 'blue';
  }
}

export function getTicketStatusVariant(status: TicketStatus): StatusVariant {
  switch (status) {
    case 'Open':
      return 'blue';
    case 'In Progress':
      return 'amber';
    case 'Waiting for Client':
      return 'slate';
    case 'Resolved':
      return 'green';
    case 'Closed':
      return 'slate';
    default:
      return 'blue';
  }
}

export const INITIAL_SUPPORT_TICKETS: SupportTicketRecord[] = [
  {
    ticketId: 'TKT-2026-0301',
    clientId: 'TEN-103',
    clientName: 'Kashi Banarasi House',
    raisedBy: 'Devendra Mishra',
    subject: 'UPI auto-debit failed during monthly Starter Plan renewal',
    category: 'Billing',
    priority: 'Urgent',
    description:
      'Our recurring UPI mandate returned an error this morning. Please verify the failed charge and help us clear the overdue invoice before storefront lock.',
    attachment: {
      name: 'upi-mandate-error-screenshot.png',
      sizeLabel: '420 KB',
      type: 'image/png',
    },
    assignedTo: 'Neha Kapoor (Billing Ops)',
    status: 'In Progress',
    resolutionNote: '',
    linkedSubscriptionId: 'SUB-2026-0143',
    linkedTransactionId: 'TXN-2026-0413',
    createdAt: '2026-11-28 09:40 IST',
    communications: [
      {
        id: 'MSG-101',
        kind: 'reply',
        author: 'Neha Kapoor (Billing Ops)',
        roleLabel: 'Billing Ops',
        timestamp: '2026-11-28 10:05 IST',
        message:
          'Hi Devendra, we verified the gateway webhook (ERR_INSUFFICIENT_FUNDS). Your 7-day grace period is active until 29 Nov; please retry via NetBanking or share a fresh NEFT UTR.',
      },
      {
        id: 'MSG-102',
        kind: 'internal_note',
        author: 'Neha Kapoor (Billing Ops)',
        roleLabel: 'Internal Note',
        timestamp: '2026-11-28 10:08 IST',
        message:
          'Linked SUB-2026-0143 and TXN-2026-0413. Monitor grace expiry tomorrow before auto-suspend runs.',
      },
    ],
  },
  {
    ticketId: 'TKT-2026-0302',
    clientId: 'TEN-102',
    clientName: 'Surat Silk Emporium',
    raisedBy: 'Harshad Patel',
    subject: 'GSTIN missing on quarterly proforma PDF download',
    category: 'Billing',
    priority: 'High',
    description:
      'Need our updated Gujarat GSTIN 24AAECS8821K1Z2 reflected on invoice INV-2026-9120 before accounts processes the NEFT payout.',
    assignedTo: 'Vikram Mehta (Super Admin)',
    status: 'Waiting for Client',
    resolutionNote: '',
    linkedSubscriptionId: 'SUB-2026-0142',
    linkedTransactionId: 'TXN-2026-0414',
    createdAt: '2026-11-27 17:15 IST',
    communications: [
      {
        id: 'MSG-103',
        kind: 'reply',
        author: 'Vikram Mehta (Super Admin)',
        roleLabel: 'Super Admin',
        timestamp: '2026-11-27 18:02 IST',
        message:
          'Updated your tenant billing GSTIN profile and regenerated INV-2026-9120. Please confirm once downloaded from Payments & Invoices.',
      },
    ],
  },
  {
    ticketId: 'TKT-2026-0303',
    clientId: 'TEN-101',
    clientName: 'Shree Laxmi Weaves',
    raisedBy: 'Rajesh Varma',
    subject: 'Bulk CSV import timing out above 1,200 fabric SKUs',
    category: 'Technical',
    priority: 'High',
    description:
      'Uploading our new winter jacquard catalogue (1,450 rows with image URLs) stops around row 1,100 with a 504 timeout.',
    attachment: {
      name: 'jacquard-batch-log.txt',
      sizeLabel: '18 KB',
      type: 'text/plain',
    },
    assignedTo: 'Aarav Shah (Tech Support)',
    status: 'Open',
    resolutionNote: '',
    linkedSubscriptionId: 'SUB-2026-0141',
    createdAt: '2026-11-28 11:20 IST',
    communications: [
      {
        id: 'MSG-104',
        kind: 'internal_note',
        author: 'Aarav Shah (Tech Support)',
        roleLabel: 'Internal Note',
        timestamp: '2026-11-28 11:35 IST',
        message:
          'Checked Enterprise Mill SKU quota (Unlimited). Likely worker batch size needs chunking at 500 rows.',
      },
    ],
  },
  {
    ticketId: 'TKT-2026-0304',
    clientId: 'TEN-104',
    clientName: 'Narmada Cotton Corp',
    raisedBy: 'Kiran Desai',
    subject: 'Request custom WhatsApp watermark template on trial portal',
    category: 'Feature Request',
    priority: 'Normal',
    description:
      'Can we add our cotton mill logo badge at the bottom-right corner of shared catalogue lookbook cards before converting from trial?',
    assignedTo: 'Riya Patel (Success Lead)',
    status: 'Open',
    resolutionNote: '',
    linkedSubscriptionId: 'SUB-2026-0144',
    createdAt: '2026-11-26 14:50 IST',
    communications: [],
  },
  {
    ticketId: 'TKT-2026-0305',
    clientId: 'TEN-105',
    clientName: 'Navrang Textile Mills',
    raisedBy: 'Suresh Agrawal',
    subject: 'Reconcile first NEFT tranche and unlock extra 10 sub-user seats',
    category: 'Account',
    priority: 'Normal',
    description:
      'We transferred ₹50,000 via HDFC NEFT for our Custom Wholesale plan and need the additional sub-user seats activated.',
    assignedTo: 'Vikram Mehta (Super Admin)',
    status: 'Resolved',
    resolutionNote:
      'Reconciled NEFT_HDFC_552100 on TXN-2026-0412 and enabled unlimited sub-user seats under Custom Wholesale.',
    linkedSubscriptionId: 'SUB-2026-0145',
    linkedTransactionId: 'TXN-2026-0412',
    createdAt: '2026-11-24 10:00 IST',
    communications: [
      {
        id: 'MSG-105',
        kind: 'reply',
        author: 'Vikram Mehta (Super Admin)',
        roleLabel: 'Super Admin',
        timestamp: '2026-11-24 12:15 IST',
        message:
          'First NEFT tranche reconciled and sub-user seats unlocked. Marked resolved.',
      },
    ],
  },
  {
    ticketId: 'TKT-2026-0306',
    clientId: 'TEN-107',
    clientName: 'Ratanpur Looms Pvt Ltd',
    raisedBy: 'Prakash Kulkarni',
    subject: 'Confirm refund settlement timeline for cancelled Growth Pro plan',
    category: 'Other',
    priority: 'Low',
    description:
      'Following account consolidation, checking whether refund RFND_9081223 has reflected on our corporate card statement.',
    assignedTo: 'Neha Kapoor (Billing Ops)',
    status: 'Closed',
    resolutionNote:
      'Confirmed PayU refund settlement RFND_9081223 (₹5,899) credited back to corporate instrument.',
    linkedSubscriptionId: 'SUB-2026-0147',
    linkedTransactionId: 'TXN-2026-0415',
    createdAt: '2026-11-20 15:10 IST',
    communications: [
      {
        id: 'MSG-106',
        kind: 'reply',
        author: 'Neha Kapoor (Billing Ops)',
        roleLabel: 'Billing Ops',
        timestamp: '2026-11-21 11:00 IST',
        message:
          'PayU webhook confirmed refund settlement. Closing ticket per confirmation.',
      },
    ],
  },
];
