import { StatusVariant } from '@/types';

export type NotificationChannel = 'In-app' | 'Email' | 'SMS' | 'WhatsApp';

export type NotificationStatus =
  | 'Draft'
  | 'Scheduled'
  | 'Sending'
  | 'Sent'
  | 'Failed';

export type AudienceSegmentType =
  | 'All Clients'
  | 'By Plan'
  | 'By Status'
  | 'Renewal Window'
  | 'Selected Tenants';

export interface ChannelComplianceMeta {
  channel: NotificationChannel;
  configured: boolean;
  consentRequired: boolean;
  providerTemplate: string;
  rateLimitNote: string;
  optedOutCount: number;
}

export const CHANNEL_COMPLIANCE_LIST: ChannelComplianceMeta[] = [
  {
    channel: 'In-app',
    configured: true,
    consentRequired: false,
    providerTemplate: 'Native Dashboard Banner (No DLT/Meta template needed)',
    rateLimitNote: 'Up to 10,000 alerts/min · No opt-out restriction',
    optedOutCount: 0,
  },
  {
    channel: 'Email',
    configured: true,
    consentRequired: true,
    providerTemplate: 'AWS SES Verified Template (TXL_ANNOUNCEMENT_V2)',
    rateLimitNote: 'Max 500 emails/min · Unsubscribed users skipped',
    optedOutCount: 1,
  },
  {
    channel: 'WhatsApp',
    configured: true,
    consentRequired: true,
    providerTemplate: 'Meta Utility Approved (texloom_platform_notice)',
    rateLimitNote: '250 msgs/sec tier · Opted-in business numbers only',
    optedOutCount: 1,
  },
  {
    channel: 'SMS',
    configured: false,
    consentRequired: true,
    providerTemplate: 'DLT Header pending verification (TXLOOM)',
    rateLimitNote: 'Provider gateway not configured — consent/opt-out enforced',
    optedOutCount: 2,
  },
];

export interface AudienceSelection {
  segmentType: AudienceSegmentType | '';
  planFilter?: string;
  statusFilter?: string;
  renewalWindow?: string;
  selectedTenantIds?: string[];
  estimatedRecipients: number;
  consentedRecipients: number;
  optedOutExcluded: number;
}

export interface DeliverySummaryCounters {
  sent: number;
  delivered: number;
  failed: number;
  opened?: number;
}

export interface NotificationCampaignRecord {
  id: string;
  title: string;
  message: string;
  channels: NotificationChannel[];
  audience: AudienceSelection;
  scheduledAt?: string;
  scheduleLabel: string;
  status: NotificationStatus;
  deliverySummary: DeliverySummaryCounters;
  createdBy: string;
  createdAt: string;
  lastTestSentTo?: string;
}

export const NOTIFICATION_STATUSES: NotificationStatus[] = [
  'Draft',
  'Scheduled',
  'Sending',
  'Sent',
  'Failed',
];

export const AUDIENCE_SEGMENT_OPTIONS: AudienceSegmentType[] = [
  'All Clients',
  'By Plan',
  'By Status',
  'Renewal Window',
  'Selected Tenants',
];

export const RENEWAL_WINDOW_OPTIONS = [
  'Expiring in 7 Days',
  'Expiring in 15 Days',
  'Expiring in 30 Days',
  'Past Due (Grace Window)',
];

export function getNotificationStatusVariant(
  status: NotificationStatus
): StatusVariant {
  switch (status) {
    case 'Sent':
      return 'green';
    case 'Scheduled':
      return 'blue';
    case 'Sending':
      return 'amber';
    case 'Failed':
      return 'red';
    case 'Draft':
    default:
      return 'slate';
  }
}

export function formatAudienceSummary(audience: AudienceSelection): string {
  switch (audience.segmentType) {
    case 'All Clients':
      return 'All Active & Trial Clients';
    case 'By Plan':
      return `Plan: ${audience.planFilter || 'Selected Plan'}`;
    case 'By Status':
      return `Status: ${audience.statusFilter || 'Selected Status'}`;
    case 'Renewal Window':
      return `Renewal: ${audience.renewalWindow || 'Upcoming'}`;
    case 'Selected Tenants': {
      const count = audience.selectedTenantIds?.length || 0;
      return `Selected Tenants (${count})`;
    }
    default:
      return 'Unspecified Audience';
  }
}

export function estimateAudienceCounts(
  segmentType: AudienceSegmentType | '',
  selectedTenantCount: number,
  channels: NotificationChannel[]
): { estimated: number; consented: number; excluded: number } {
  let estimated = 0;
  if (segmentType === 'All Clients') estimated = 148;
  else if (segmentType === 'By Plan') estimated = 46;
  else if (segmentType === 'By Status') estimated = 32;
  else if (segmentType === 'Renewal Window') estimated = 19;
  else if (segmentType === 'Selected Tenants')
    estimated = Math.max(selectedTenantCount, 0);

  const hasConsentChannel = channels.some(
    (c) => c === 'Email' || c === 'WhatsApp' || c === 'SMS'
  );
  const excluded =
    hasConsentChannel && estimated > 4 ? Math.max(1, Math.round(estimated * 0.06)) : 0;
  const consented = Math.max(0, estimated - excluded);
  return { estimated, consented, excluded };
}

export const INITIAL_NOTIFICATIONS: NotificationCampaignRecord[] = [
  {
    id: 'NTF-2026-0801',
    title: 'GST Invoice & TDS Compliance Reminder (Q3)',
    message:
      'Dear partner, please verify your company GSTIN under Billing Settings before 30 Nov to ensure automated B2B tax credit reconciliation on upcoming renewals.',
    channels: ['In-app', 'Email'],
    audience: {
      segmentType: 'All Clients',
      estimatedRecipients: 148,
      consentedRecipients: 141,
      optedOutExcluded: 7,
    },
    scheduleLabel: 'Sent Immediately · 26 Nov 2026, 10:15 AM',
    status: 'Sent',
    deliverySummary: {
      sent: 141,
      delivered: 138,
      failed: 3,
      opened: 112,
    },
    createdBy: 'Vikram Mehta (Super Admin)',
    createdAt: '26 Nov 2026',
  },
  {
    id: 'NTF-2026-0802',
    title: 'Enterprise Mill Renewal Window Alert (7 Days)',
    message:
      'Your Enterprise Mill subscription renews within the next 7 days. Please keep auto-pay mandate funded or complete NEFT settlement to prevent service interruption.',
    channels: ['In-app', 'Email', 'WhatsApp'],
    audience: {
      segmentType: 'Renewal Window',
      renewalWindow: 'Expiring in 7 Days',
      estimatedRecipients: 19,
      consentedRecipients: 18,
      optedOutExcluded: 1,
    },
    scheduledAt: '2026-12-01T09:30',
    scheduleLabel: 'Scheduled · 01 Dec 2026, 09:30 AM',
    status: 'Scheduled',
    deliverySummary: {
      sent: 0,
      delivered: 0,
      failed: 0,
    },
    createdBy: 'Vikram Mehta (Super Admin)',
    createdAt: '28 Nov 2026',
  },
  {
    id: 'NTF-2026-0803',
    title: 'New WhatsApp Swatch-Book Broadcast v2.4 Release',
    message:
      'Now share multi-color textile variant catalogues directly with buyer groups in one click with custom rate visibility controls.',
    channels: ['In-app', 'WhatsApp'],
    audience: {
      segmentType: 'By Plan',
      planFilter: 'Growth Pro',
      estimatedRecipients: 46,
      consentedRecipients: 43,
      optedOutExcluded: 3,
    },
    scheduleLabel: 'Sending in Progress (Batch 2/3)',
    status: 'Sending',
    deliverySummary: {
      sent: 31,
      delivered: 29,
      failed: 0,
      opened: 18,
    },
    createdBy: 'Neha Kapoor (Billing Ops)',
    createdAt: '28 Nov 2026',
  },
  {
    id: 'NTF-2026-0804',
    title: 'Past-Due Grace Period Final Escalation',
    message:
      'Your TexLoom subscription is currently in Past Due status. Clear your pending invoice within 48 hours to retain storefront sharing access.',
    channels: ['Email', 'WhatsApp'],
    audience: {
      segmentType: 'By Status',
      statusFilter: 'Past Due',
      estimatedRecipients: 12,
      consentedRecipients: 12,
      optedOutExcluded: 0,
    },
    scheduleLabel: 'Draft (Not Scheduled)',
    status: 'Draft',
    deliverySummary: {
      sent: 0,
      delivered: 0,
      failed: 0,
    },
    createdBy: 'Vikram Mehta (Super Admin)',
    createdAt: '28 Nov 2026',
  },
  {
    id: 'NTF-2026-0805',
    title: 'Festive Maintenance Window SMS Alert',
    message:
      'Scheduled server index optimization on Sunday 02:00 AM - 02:30 AM IST. Storefront uptime remains unaffected.',
    channels: ['SMS'],
    audience: {
      segmentType: 'Selected Tenants',
      selectedTenantIds: ['TEN-101', 'TEN-102', 'TEN-105'],
      estimatedRecipients: 3,
      consentedRecipients: 2,
      optedOutExcluded: 1,
    },
    scheduleLabel: 'Attempted · 25 Nov 2026, 06:00 PM',
    status: 'Failed',
    deliverySummary: {
      sent: 2,
      delivered: 0,
      failed: 2,
    },
    createdBy: 'Aarav Shah (Tech Support)',
    createdAt: '25 Nov 2026',
  },
];
