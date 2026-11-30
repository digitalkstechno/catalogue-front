import { StatusVariant } from '@/types';

export type LimitStatus = 'Normal' | 'Near Limit' | 'Exceeded';
export type UsagePeriodPolicy = 'calendar_month' | 'subscription_anniversary';
export type CatalogueCountingMode = 'published_and_draft' | 'published_only';

export interface TemporaryCapacityBoost {
  id: string;
  extraUsers: number;
  extraProducts: number;
  extraCategories: number;
  extraCatalogues: number;
  extraStorageGb: number;
  extraOrdersInquiries: number;
  validUntil: string;
  reason: string;
  approvedBy: string;
  approvedAt: string;
}

export interface MonthlyUsageSnapshot {
  month: string;
  usersUsed: number;
  productsUsed: number;
  categoriesUsed: number;
  cataloguesPublished: number;
  cataloguesDraft: number;
  storageUsedGb: number;
  ordersInquiriesUsed: number;
  peakPercent: number;
}

export interface UsageActivityEvent {
  id: string;
  timestamp: string;
  type: 'warning' | 'capacity_approved' | 'threshold_alert' | 'monthly_reset';
  title: string;
  description: string;
  performedBy: string;
}

export interface TenantUsageRecord {
  tenantId: string;
  tenantName: string;
  tenantCity: string;
  gstin: string;
  ownerName: string;
  planId: string;
  planName: string;

  // Base Entitlements & Actual Usage
  usersUsed: number;
  usersAllowed: number;

  productsUsed: number;
  productsAllowed: number;

  categoriesUsed: number;
  categoriesAllowed: number;

  cataloguesPublished: number;
  cataloguesDraft: number;
  cataloguesAllowed: number;

  storageUsedGb: number;
  storageAllowedGb: number;
  storageImagesGb: number;
  storageVideosGb: number;
  storageDocsGb: number;

  ordersUsed: number;
  inquiriesUsed: number;
  ordersInquiriesAllowed: number;

  usagePeriodStart: string;
  usagePeriodEnd: string;
  usagePeriodLabel: string;
  nextResetDate: string;

  activeBoost?: TemporaryCapacityBoost;
  warningsSentCount: number;
  lastWarningAt?: string;
  history: MonthlyUsageSnapshot[];
  events: UsageActivityEvent[];
}

export interface UsageThresholdConfig {
  warningThresholdPercent: number;
  criticalThresholdPercent: number;
  usagePeriodPolicy: UsagePeriodPolicy;
  catalogueCountingMode: CatalogueCountingMode;
  cacheTtlMinutes: number;
}

export const DEFAULT_USAGE_THRESHOLD_CONFIG: UsageThresholdConfig = {
  warningThresholdPercent: 80,
  criticalThresholdPercent: 100,
  usagePeriodPolicy: 'calendar_month',
  catalogueCountingMode: 'published_and_draft',
  cacheTtlMinutes: 5,
};

export interface EffectiveQuotas {
  usersAllowed: number;
  productsAllowed: number;
  categoriesAllowed: number;
  cataloguesAllowed: number;
  storageAllowedGb: number;
  ordersInquiriesAllowed: number;
  cataloguesUsed: number;
  ordersInquiriesUsed: number;
}

export function getEffectiveQuotas(
  record: TenantUsageRecord,
  config: UsageThresholdConfig
): EffectiveQuotas {
  const boost = record.activeBoost;
  const cataloguesUsed =
    config.catalogueCountingMode === 'published_and_draft'
      ? record.cataloguesPublished + record.cataloguesDraft
      : record.cataloguesPublished;

  return {
    usersAllowed: record.usersAllowed + (boost?.extraUsers || 0),
    productsAllowed: record.productsAllowed + (boost?.extraProducts || 0),
    categoriesAllowed: record.categoriesAllowed + (boost?.extraCategories || 0),
    cataloguesAllowed: record.cataloguesAllowed + (boost?.extraCatalogues || 0),
    storageAllowedGb: Number(
      (record.storageAllowedGb + (boost?.extraStorageGb || 0)).toFixed(2)
    ),
    ordersInquiriesAllowed:
      record.ordersInquiriesAllowed + (boost?.extraOrdersInquiries || 0),
    cataloguesUsed,
    ordersInquiriesUsed: record.ordersUsed + record.inquiriesUsed,
  };
}

export function getUsagePercent(used: number, allowed: number): number {
  if (allowed <= 0) return used > 0 ? 100 : 0;
  return Math.round((used / allowed) * 100);
}

export function getPeakUsagePercent(
  record: TenantUsageRecord,
  config: UsageThresholdConfig
): number {
  const q = getEffectiveQuotas(record, config);
  return Math.max(
    getUsagePercent(record.usersUsed, q.usersAllowed),
    getUsagePercent(record.productsUsed, q.productsAllowed),
    getUsagePercent(record.categoriesUsed, q.categoriesAllowed),
    getUsagePercent(q.cataloguesUsed, q.cataloguesAllowed),
    getUsagePercent(record.storageUsedGb, q.storageAllowedGb),
    getUsagePercent(q.ordersInquiriesUsed, q.ordersInquiriesAllowed)
  );
}

export function computeLimitStatus(
  record: TenantUsageRecord,
  config: UsageThresholdConfig
): LimitStatus {
  const peak = getPeakUsagePercent(record, config);
  if (peak >= config.criticalThresholdPercent) return 'Exceeded';
  if (peak >= config.warningThresholdPercent) return 'Near Limit';
  return 'Normal';
}

export function getLimitStatusVariant(status: LimitStatus): StatusVariant {
  switch (status) {
    case 'Exceeded':
      return 'red';
    case 'Near Limit':
      return 'amber';
    case 'Normal':
    default:
      return 'green';
  }
}

export function getMeterBarColor(
  percent: number,
  config: UsageThresholdConfig
): string {
  if (percent >= config.criticalThresholdPercent) return 'bg-[#E11D48]';
  if (percent >= config.warningThresholdPercent) return 'bg-[#D97706]';
  return 'bg-[#059669]';
}

export function formatUsagePeriodDisplay(
  record: TenantUsageRecord,
  policy: UsagePeriodPolicy
): string {
  if (policy === 'subscription_anniversary') {
    return `${record.usagePeriodStart} – ${record.usagePeriodEnd}`;
  }
  return '01 Nov – 30 Nov 2026';
}

export const INITIAL_TENANT_USAGE_LIST: TenantUsageRecord[] = [
  {
    tenantId: 'TEN-101',
    tenantName: 'Shree Laxmi Weaves',
    tenantCity: 'Surat, GJ',
    gstin: '24AABCS1429B1Z5',
    ownerName: 'Rajesh Varma',
    planId: 'PLN-ENTERPRISE',
    planName: 'Enterprise Mill',
    usersUsed: 18,
    usersAllowed: 25,
    productsUsed: 2450,
    productsAllowed: 5000,
    categoriesUsed: 32,
    categoriesAllowed: 100,
    cataloguesPublished: 48,
    cataloguesDraft: 14,
    cataloguesAllowed: 100,
    storageUsedGb: 24.6,
    storageAllowedGb: 50,
    storageImagesGb: 16.4,
    storageVideosGb: 6.2,
    storageDocsGb: 2.0,
    ordersUsed: 412,
    inquiriesUsed: 298,
    ordersInquiriesAllowed: 1500,
    usagePeriodStart: '15 Nov 2026',
    usagePeriodEnd: '14 Dec 2026',
    usagePeriodLabel: '01 Nov – 30 Nov 2026',
    nextResetDate: '01 Dec 2026',
    warningsSentCount: 0,
    history: [
      {
        month: 'Nov 2026 (Current)',
        usersUsed: 18,
        productsUsed: 2450,
        categoriesUsed: 32,
        cataloguesPublished: 48,
        cataloguesDraft: 14,
        storageUsedGb: 24.6,
        ordersInquiriesUsed: 710,
        peakPercent: 62,
      },
      {
        month: 'Oct 2026',
        usersUsed: 16,
        productsUsed: 2210,
        categoriesUsed: 29,
        cataloguesPublished: 42,
        cataloguesDraft: 12,
        storageUsedGb: 21.8,
        ordersInquiriesUsed: 685,
        peakPercent: 54,
      },
      {
        month: 'Sep 2026',
        usersUsed: 15,
        productsUsed: 1980,
        categoriesUsed: 26,
        cataloguesPublished: 38,
        cataloguesDraft: 9,
        storageUsedGb: 18.5,
        ordersInquiriesUsed: 602,
        peakPercent: 47,
      },
    ],
    events: [
      {
        id: 'EVT-101-1',
        timestamp: '01 Nov 2026 · 12:00 AM',
        type: 'monthly_reset',
        title: 'Monthly Orders & Inquiries Counter Reset',
        description: 'Monthly inquiry/order counter reset for November cycle.',
        performedBy: 'System Scheduler',
      },
    ],
  },
  {
    tenantId: 'TEN-102',
    tenantName: 'Surat Silk Emporium',
    tenantCity: 'Surat, GJ',
    gstin: '24AAECS8821K1Z2',
    ownerName: 'Harshad Patel',
    planId: 'PLN-GROWTH',
    planName: 'Growth Pro',
    usersUsed: 9,
    usersAllowed: 10,
    productsUsed: 1890,
    productsAllowed: 2000,
    categoriesUsed: 28,
    categoriesAllowed: 30,
    cataloguesPublished: 19,
    cataloguesDraft: 5,
    cataloguesAllowed: 25,
    storageUsedGb: 8.7,
    storageAllowedGb: 10,
    storageImagesGb: 6.1,
    storageVideosGb: 2.0,
    storageDocsGb: 0.6,
    ordersUsed: 285,
    inquiriesUsed: 175,
    ordersInquiriesAllowed: 500,
    usagePeriodStart: '05 Nov 2026',
    usagePeriodEnd: '04 Dec 2026',
    usagePeriodLabel: '01 Nov – 30 Nov 2026',
    nextResetDate: '01 Dec 2026',
    warningsSentCount: 1,
    lastWarningAt: '26 Nov 2026 · 11:20 AM',
    history: [
      {
        month: 'Nov 2026 (Current)',
        usersUsed: 9,
        productsUsed: 1890,
        categoriesUsed: 28,
        cataloguesPublished: 19,
        cataloguesDraft: 5,
        storageUsedGb: 8.7,
        ordersInquiriesUsed: 460,
        peakPercent: 96,
      },
      {
        month: 'Oct 2026',
        usersUsed: 8,
        productsUsed: 1640,
        categoriesUsed: 25,
        cataloguesPublished: 17,
        cataloguesDraft: 4,
        storageUsedGb: 7.4,
        ordersInquiriesUsed: 410,
        peakPercent: 84,
      },
      {
        month: 'Sep 2026',
        usersUsed: 8,
        productsUsed: 1410,
        categoriesUsed: 22,
        cataloguesPublished: 15,
        cataloguesDraft: 4,
        storageUsedGb: 6.3,
        ordersInquiriesUsed: 372,
        peakPercent: 76,
      },
    ],
    events: [
      {
        id: 'EVT-102-1',
        timestamp: '26 Nov 2026 · 11:20 AM',
        type: 'warning',
        title: 'Near-Limit Warning Sent (96% Catalogues / 95% Products)',
        description: 'Automated advisory sent via Email & WhatsApp recommending Growth -> Enterprise upgrade.',
        performedBy: 'Vikram Mehta (Super Admin)',
      },
    ],
  },
  {
    tenantId: 'TEN-103',
    tenantName: 'Kashi Banarasi House',
    tenantCity: 'Varanasi, UP',
    gstin: '09AABCK4490M1Z9',
    ownerName: 'Devendra Mishra',
    planId: 'PLN-STARTER',
    planName: 'Starter Plan',
    usersUsed: 4,
    usersAllowed: 3,
    productsUsed: 540,
    productsAllowed: 500,
    categoriesUsed: 15,
    categoriesAllowed: 15,
    cataloguesPublished: 8,
    cataloguesDraft: 4,
    cataloguesAllowed: 10,
    storageUsedGb: 5.4,
    storageAllowedGb: 5,
    storageImagesGb: 4.1,
    storageVideosGb: 0.9,
    storageDocsGb: 0.4,
    ordersUsed: 164,
    inquiriesUsed: 112,
    ordersInquiriesAllowed: 250,
    usagePeriodStart: '10 Nov 2026',
    usagePeriodEnd: '09 Dec 2026',
    usagePeriodLabel: '01 Nov – 30 Nov 2026',
    nextResetDate: '01 Dec 2026',
    warningsSentCount: 2,
    lastWarningAt: '27 Nov 2026 · 04:15 PM',
    history: [
      {
        month: 'Nov 2026 (Current)',
        usersUsed: 4,
        productsUsed: 540,
        categoriesUsed: 15,
        cataloguesPublished: 8,
        cataloguesDraft: 4,
        storageUsedGb: 5.4,
        ordersInquiriesUsed: 276,
        peakPercent: 133,
      },
      {
        month: 'Oct 2026',
        usersUsed: 3,
        productsUsed: 488,
        categoriesUsed: 14,
        cataloguesPublished: 8,
        cataloguesDraft: 2,
        storageUsedGb: 4.7,
        ordersInquiriesUsed: 235,
        peakPercent: 100,
      },
      {
        month: 'Sep 2026',
        usersUsed: 3,
        productsUsed: 420,
        categoriesUsed: 12,
        cataloguesPublished: 7,
        cataloguesDraft: 2,
        storageUsedGb: 3.9,
        ordersInquiriesUsed: 190,
        peakPercent: 100,
      },
    ],
    events: [
      {
        id: 'EVT-103-1',
        timestamp: '27 Nov 2026 · 04:15 PM',
        type: 'warning',
        title: 'Quota Exceeded Alert Dispatched',
        description: 'Exceeded limit across Users (4/3), Products (540/500), Catalogues (12/10), Storage (5.4/5 GB), and Inquiries.',
        performedBy: 'Vikram Mehta (Super Admin)',
      },
    ],
  },
  {
    tenantId: 'TEN-104',
    tenantName: 'Narmada Cotton Corp',
    tenantCity: 'Ahmedabad, GJ',
    gstin: '24AAACN7710Q1Z1',
    ownerName: 'Kiran Desai',
    planId: 'PLN-TRIAL',
    planName: 'Trial Starter',
    usersUsed: 2,
    usersAllowed: 2,
    productsUsed: 46,
    productsAllowed: 50,
    categoriesUsed: 5,
    categoriesAllowed: 6,
    cataloguesPublished: 2,
    cataloguesDraft: 1,
    cataloguesAllowed: 3,
    storageUsedGb: 0.85,
    storageAllowedGb: 1,
    storageImagesGb: 0.72,
    storageVideosGb: 0.0,
    storageDocsGb: 0.13,
    ordersUsed: 28,
    inquiriesUsed: 16,
    ordersInquiriesAllowed: 50,
    usagePeriodStart: '18 Nov 2026',
    usagePeriodEnd: '02 Dec 2026',
    usagePeriodLabel: '01 Nov – 30 Nov 2026',
    nextResetDate: '01 Dec 2026',
    warningsSentCount: 0,
    history: [
      {
        month: 'Nov 2026 (Current)',
        usersUsed: 2,
        productsUsed: 46,
        categoriesUsed: 5,
        cataloguesPublished: 2,
        cataloguesDraft: 1,
        storageUsedGb: 0.85,
        ordersInquiriesUsed: 44,
        peakPercent: 100,
      },
    ],
    events: [
      {
        id: 'EVT-104-1',
        timestamp: '18 Nov 2026 · 10:00 AM',
        type: 'threshold_alert',
        title: 'Trial Account Reached 100% User & Catalogue Seats',
        description: 'Trial tenant added 2nd user and 3rd lookbook (2 published + 1 draft).',
        performedBy: 'System Monitor',
      },
    ],
  },
  {
    tenantId: 'TEN-105',
    tenantName: 'Navrang Textile Mills',
    tenantCity: 'Bhiwandi, MH',
    gstin: '27AADCN9102R1Z8',
    ownerName: 'Suresh Agrawal',
    planId: 'PLN-GROWTH',
    planName: 'Growth Pro',
    usersUsed: 7,
    usersAllowed: 10,
    productsUsed: 1240,
    productsAllowed: 2000,
    categoriesUsed: 18,
    categoriesAllowed: 30,
    cataloguesPublished: 14,
    cataloguesDraft: 3,
    cataloguesAllowed: 25,
    storageUsedGb: 6.2,
    storageAllowedGb: 10,
    storageImagesGb: 4.5,
    storageVideosGb: 1.2,
    storageDocsGb: 0.5,
    ordersUsed: 192,
    inquiriesUsed: 124,
    ordersInquiriesAllowed: 500,
    usagePeriodStart: '01 Nov 2026',
    usagePeriodEnd: '30 Nov 2026',
    usagePeriodLabel: '01 Nov – 30 Nov 2026',
    nextResetDate: '01 Dec 2026',
    warningsSentCount: 0,
    history: [
      {
        month: 'Nov 2026 (Current)',
        usersUsed: 7,
        productsUsed: 1240,
        categoriesUsed: 18,
        cataloguesPublished: 14,
        cataloguesDraft: 3,
        storageUsedGb: 6.2,
        ordersInquiriesUsed: 316,
        peakPercent: 70,
      },
      {
        month: 'Oct 2026',
        usersUsed: 7,
        productsUsed: 1120,
        categoriesUsed: 17,
        cataloguesPublished: 13,
        cataloguesDraft: 2,
        storageUsedGb: 5.8,
        ordersInquiriesUsed: 298,
        peakPercent: 70,
      },
    ],
    events: [],
  },
  {
    tenantId: 'TEN-106',
    tenantName: 'Meera Handloom Co.',
    tenantCity: 'Jaipur, RJ',
    gstin: '08AABCM3318P1Z4',
    ownerName: 'Ananya Rathore',
    planId: 'PLN-STARTER',
    planName: 'Starter Plan',
    usersUsed: 3,
    usersAllowed: 3,
    productsUsed: 435,
    productsAllowed: 500,
    categoriesUsed: 13,
    categoriesAllowed: 15,
    cataloguesPublished: 7,
    cataloguesDraft: 2,
    cataloguesAllowed: 10,
    storageUsedGb: 4.3,
    storageAllowedGb: 5,
    storageImagesGb: 3.4,
    storageVideosGb: 0.6,
    storageDocsGb: 0.3,
    ordersUsed: 138,
    inquiriesUsed: 84,
    ordersInquiriesAllowed: 250,
    usagePeriodStart: '12 Nov 2026',
    usagePeriodEnd: '11 Dec 2026',
    usagePeriodLabel: '01 Nov – 30 Nov 2026',
    nextResetDate: '01 Dec 2026',
    warningsSentCount: 1,
    lastWarningAt: '24 Nov 2026 · 02:30 PM',
    history: [
      {
        month: 'Nov 2026 (Current)',
        usersUsed: 3,
        productsUsed: 435,
        categoriesUsed: 13,
        cataloguesPublished: 7,
        cataloguesDraft: 2,
        storageUsedGb: 4.3,
        ordersInquiriesUsed: 222,
        peakPercent: 100,
      },
    ],
    events: [
      {
        id: 'EVT-106-1',
        timestamp: '24 Nov 2026 · 02:30 PM',
        type: 'warning',
        title: 'User Seats & Catalogue Near Capacity',
        description: 'Sent warning for 90% catalogue usage and 100% user seat allocation.',
        performedBy: 'Neha Kapoor (Billing Ops)',
      },
    ],
  },
  {
    tenantId: 'TEN-107',
    tenantName: 'Ratanpur Looms Pvt Ltd',
    tenantCity: 'Ichalkaranji, MH',
    gstin: '27AABCR6624D1Z6',
    ownerName: 'Prakash Kulkarni',
    planId: 'PLN-GROWTH',
    planName: 'Growth Pro',
    usersUsed: 11,
    usersAllowed: 10,
    productsUsed: 2140,
    productsAllowed: 2000,
    categoriesUsed: 27,
    categoriesAllowed: 30,
    cataloguesPublished: 22,
    cataloguesDraft: 6,
    cataloguesAllowed: 25,
    storageUsedGb: 11.4,
    storageAllowedGb: 10,
    storageImagesGb: 8.1,
    storageVideosGb: 2.4,
    storageDocsGb: 0.9,
    ordersUsed: 340,
    inquiriesUsed: 205,
    ordersInquiriesAllowed: 500,
    usagePeriodStart: '04 Nov 2026',
    usagePeriodEnd: '03 Dec 2026',
    usagePeriodLabel: '01 Nov – 30 Nov 2026',
    nextResetDate: '01 Dec 2026',
    activeBoost: {
      id: 'BST-901',
      extraUsers: 2,
      extraProducts: 500,
      extraCategories: 5,
      extraCatalogues: 5,
      extraStorageGb: 5,
      extraOrdersInquiries: 150,
      validUntil: '2026-12-15',
      reason: 'Wedding season catalogue upload spike approved before Enterprise migration.',
      approvedBy: 'Vikram Mehta (Super Admin)',
      approvedAt: '21 Nov 2026 · 05:10 PM',
    },
    warningsSentCount: 1,
    lastWarningAt: '20 Nov 2026 · 09:45 AM',
    history: [
      {
        month: 'Nov 2026 (Current)',
        usersUsed: 11,
        productsUsed: 2140,
        categoriesUsed: 27,
        cataloguesPublished: 22,
        cataloguesDraft: 6,
        storageUsedGb: 11.4,
        ordersInquiriesUsed: 545,
        peakPercent: 93,
      },
      {
        month: 'Oct 2026',
        usersUsed: 9,
        productsUsed: 1850,
        categoriesUsed: 24,
        cataloguesPublished: 20,
        cataloguesDraft: 4,
        storageUsedGb: 9.2,
        ordersInquiriesUsed: 448,
        peakPercent: 96,
      },
    ],
    events: [
      {
        id: 'EVT-107-2',
        timestamp: '21 Nov 2026 · 05:10 PM',
        type: 'capacity_approved',
        title: 'Temporary Extra Capacity Approved (+500 Products, +5 GB, +5 Catalogues)',
        description: 'Valid until 15 Dec 2026 for festive bulk upload.',
        performedBy: 'Vikram Mehta (Super Admin)',
      },
      {
        id: 'EVT-107-1',
        timestamp: '20 Nov 2026 · 09:45 AM',
        type: 'warning',
        title: 'Over-Limit Advisory Dispatched',
        description: 'Tenant crossed 100% on products, storage, and monthly inquiries.',
        performedBy: 'Vikram Mehta (Super Admin)',
      },
    ],
  },
  {
    tenantId: 'TEN-108',
    tenantName: 'Tirupur Knitwear Hub',
    tenantCity: 'Tirupur, TN',
    gstin: '33AAACT5512L1Z7',
    ownerName: 'Karthik Sundaram',
    planId: 'PLN-CUSTOM',
    planName: 'Custom Wholesale',
    usersUsed: 34,
    usersAllowed: 50,
    productsUsed: 6820,
    productsAllowed: 15000,
    categoriesUsed: 68,
    categoriesAllowed: 200,
    cataloguesPublished: 74,
    cataloguesDraft: 18,
    cataloguesAllowed: 250,
    storageUsedGb: 62.5,
    storageAllowedGb: 150,
    storageImagesGb: 41.2,
    storageVideosGb: 16.8,
    storageDocsGb: 4.5,
    ordersUsed: 890,
    inquiriesUsed: 540,
    ordersInquiriesAllowed: 5000,
    usagePeriodStart: '01 Nov 2026',
    usagePeriodEnd: '30 Nov 2026',
    usagePeriodLabel: '01 Nov – 30 Nov 2026',
    nextResetDate: '01 Dec 2026',
    warningsSentCount: 0,
    history: [
      {
        month: 'Nov 2026 (Current)',
        usersUsed: 34,
        productsUsed: 6820,
        categoriesUsed: 68,
        cataloguesPublished: 74,
        cataloguesDraft: 18,
        storageUsedGb: 62.5,
        ordersInquiriesUsed: 1430,
        peakPercent: 68,
      },
      {
        month: 'Oct 2026',
        usersUsed: 31,
        productsUsed: 6150,
        categoriesUsed: 62,
        cataloguesPublished: 69,
        cataloguesDraft: 15,
        storageUsedGb: 57.0,
        ordersInquiriesUsed: 1310,
        peakPercent: 62,
      },
    ],
    events: [],
  },
];

export function exportUsageCsvReport(
  records: TenantUsageRecord[],
  config: UsageThresholdConfig
): void {
  const headers = [
    'Tenant ID',
    'Tenant Name',
    'City',
    'Plan',
    'Limit Status',
    'Peak Utilization (%)',
    'Users Used',
    'Users Allowed',
    'Products Used',
    'Products Allowed',
    'Categories Used',
    'Categories Allowed',
    'Catalogues Published',
    'Catalogues Draft',
    'Catalogues Counted',
    'Catalogues Allowed',
    'Storage Used (GB)',
    'Storage Allowed (GB)',
    'Orders Used',
    'Inquiries Used',
    'Orders+Inquiries Allowed',
    'Usage Period',
    'Temp Extra Capacity',
  ];

  const rows = records.map((r) => {
    const q = getEffectiveQuotas(r, config);
    const peak = getPeakUsagePercent(r, config);
    const status = computeLimitStatus(r, config);
    const period = formatUsagePeriodDisplay(r, config.usagePeriodPolicy);
    return [
      r.tenantId,
      r.tenantName,
      r.tenantCity,
      r.planName,
      status,
      `${peak}%`,
      r.usersUsed,
      q.usersAllowed,
      r.productsUsed,
      q.productsAllowed,
      r.categoriesUsed,
      q.categoriesAllowed,
      r.cataloguesPublished,
      r.cataloguesDraft,
      q.cataloguesUsed,
      q.cataloguesAllowed,
      r.storageUsedGb,
      q.storageAllowedGb,
      r.ordersUsed,
      r.inquiriesUsed,
      q.ordersInquiriesAllowed,
      period,
      r.activeBoost ? `Until ${r.activeBoost.validUntil}` : 'None',
    ]
      .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
      .join(',');
  });

  const csvContent = [headers.join(','), ...rows].join('\n');
  if (typeof window === 'undefined') return;
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const today = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.setAttribute('download', `texloom-usage-limits-report-${today}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
