import { StatusVariant } from '@/types';

export type DashboardTimeRange = '7d' | '30d' | '90d' | '12m';
export type ExpiringWindow = 7 | 15 | 30;

export interface SuperAdminKpiItem {
  id: string;
  label: string;
  value: string;
  sublabel: string;
  href: string;
  tone: 'indigo' | 'green' | 'blue' | 'amber' | 'red';
}

export interface RevenueBreakdown {
  collected: number;
  refunds: number;
  pending: number;
  tax: number;
  net: number;
  trend: { label: string; collected: number; net: number }[];
}

export interface ClientGrowthMonth {
  month: string;
  registrations: number;
  activated: number;
  churned: number;
}

export interface SubscriptionMixItem {
  planId: string;
  planName: string;
  activeTenants: number;
  monthlyRevenue: number;
  sharePercent: number;
  barColor: string;
}

export type ActivityCategory =
  | 'New Signup'
  | 'Plan Change'
  | 'Payment Success'
  | 'Payment Failure'
  | 'Suspension'
  | 'Ticket Update';

export interface RecentActivityItem {
  id: string;
  type: ActivityCategory;
  variant: StatusVariant;
  clientName: string;
  summary: string;
  timestamp: string;
  href: string;
}

export interface ExpiringClientItem {
  id: string;
  client: string;
  city: string;
  plan: string;
  expiryDate: string;
  daysRemaining: number;
  renewalStatus: 'Auto-Renew' | 'Pending Renewal' | 'Follow-up Needed';
  statusVariant: StatusVariant;
  href: string;
}

export interface UsageAlertItem {
  id: string;
  tenantName: string;
  plan: string;
  resourceType: 'Products' | 'Catalogues' | 'Storage' | 'Sub-users';
  usedLabel: string;
  limitLabel: string;
  percentage: number;
  href: string;
}

export const KPI_DATA_BY_RANGE: Record<DashboardTimeRange, SuperAdminKpiItem[]> = {
  '7d': [
    { id: 'total-clients', label: 'Total Clients', value: '1,248', sublabel: '+18 in last 7 days', href: '/super-admin/clients', tone: 'indigo' },
    { id: 'active-clients', label: 'Active Clients', value: '1,012', sublabel: '81.1% of total clients', href: '/super-admin/clients?status=active', tone: 'green' },
    { id: 'trial-clients', label: 'Trial Clients', value: '114', sublabel: '7-day active trials', href: '/super-admin/clients?status=trial', tone: 'blue' },
    { id: 'expired-clients', label: 'Expired Clients', value: '94', sublabel: 'Need renewal outreach', href: '/super-admin/clients?status=expired', tone: 'amber' },
    { id: 'suspended-clients', label: 'Suspended Clients', value: '28', sublabel: 'Billing / policy hold', href: '/super-admin/clients?status=suspended', tone: 'red' },
    { id: 'active-subs', label: 'Active Subscriptions', value: '986', sublabel: '97.4% paid retention', href: '/super-admin/subscriptions', tone: 'indigo' },
    { id: 'mrr', label: 'Monthly Recurring Revenue (MRR)', value: '₹42,85,000', sublabel: '+6.4% vs prior period', href: '/super-admin/payments-invoices', tone: 'green' },
    { id: 'pending-payments', label: 'Pending Payments', value: '₹3,12,500', sublabel: '19 open invoices', href: '/super-admin/payments-invoices?status=pending', tone: 'amber' },
    { id: 'tickets-open', label: 'Tickets Open', value: '14', sublabel: '4 high priority', href: '/super-admin/support', tone: 'red' },
  ],
  '30d': [
    { id: 'total-clients', label: 'Total Clients', value: '1,248', sublabel: '+74 in last 30 days', href: '/super-admin/clients', tone: 'indigo' },
    { id: 'active-clients', label: 'Active Clients', value: '1,012', sublabel: '81.1% of total clients', href: '/super-admin/clients?status=active', tone: 'green' },
    { id: 'trial-clients', label: 'Trial Clients', value: '114', sublabel: '38% trial-to-paid rate', href: '/super-admin/clients?status=trial', tone: 'blue' },
    { id: 'expired-clients', label: 'Expired Clients', value: '94', sublabel: '12 renewed this month', href: '/super-admin/clients?status=expired', tone: 'amber' },
    { id: 'suspended-clients', label: 'Suspended Clients', value: '28', sublabel: '2.2% of total base', href: '/super-admin/clients?status=suspended', tone: 'red' },
    { id: 'active-subs', label: 'Active Subscriptions', value: '986', sublabel: '+52 net new subs', href: '/super-admin/subscriptions', tone: 'indigo' },
    { id: 'mrr', label: 'Monthly Recurring Revenue (MRR)', value: '₹42,85,000', sublabel: '+14.2% MoM growth', href: '/super-admin/payments-invoices', tone: 'green' },
    { id: 'pending-payments', label: 'Pending Payments', value: '₹4,48,000', sublabel: '27 overdue invoices', href: '/super-admin/payments-invoices?status=pending', tone: 'amber' },
    { id: 'tickets-open', label: 'Tickets Open', value: '23', sublabel: 'Avg SLA 3.2 hrs', href: '/super-admin/support', tone: 'red' },
  ],
  '90d': [
    { id: 'total-clients', label: 'Total Clients', value: '1,248', sublabel: '+215 in last 90 days', href: '/super-admin/clients', tone: 'indigo' },
    { id: 'active-clients', label: 'Active Clients', value: '1,012', sublabel: '81.1% active ratio', href: '/super-admin/clients?status=active', tone: 'green' },
    { id: 'trial-clients', label: 'Trial Clients', value: '114', sublabel: '310 trials started (90d)', href: '/super-admin/clients?status=trial', tone: 'blue' },
    { id: 'expired-clients', label: 'Expired Clients', value: '94', sublabel: '34 win-backs completed', href: '/super-admin/clients?status=expired', tone: 'amber' },
    { id: 'suspended-clients', label: 'Suspended Clients', value: '28', sublabel: '6 reinstated in 90d', href: '/super-admin/clients?status=suspended', tone: 'red' },
    { id: 'active-subs', label: 'Active Subscriptions', value: '986', sublabel: '+148 quarterly net', href: '/super-admin/subscriptions', tone: 'indigo' },
    { id: 'mrr', label: 'Monthly Recurring Revenue (MRR)', value: '₹42,85,000', sublabel: '+22.8% QoQ growth', href: '/super-admin/payments-invoices', tone: 'green' },
    { id: 'pending-payments', label: 'Pending Payments', value: '₹6,15,000', sublabel: '34 invoices awaiting', href: '/super-admin/payments-invoices?status=pending', tone: 'amber' },
    { id: 'tickets-open', label: 'Tickets Open', value: '31', sublabel: '94% resolved in SLA', href: '/super-admin/support', tone: 'red' },
  ],
  '12m': [
    { id: 'total-clients', label: 'Total Clients', value: '1,248', sublabel: '+680 YoY additions', href: '/super-admin/clients', tone: 'indigo' },
    { id: 'active-clients', label: 'Active Clients', value: '1,012', sublabel: '81.1% active ratio', href: '/super-admin/clients?status=active', tone: 'green' },
    { id: 'trial-clients', label: 'Trial Clients', value: '114', sublabel: '1,180 annual trials', href: '/super-admin/clients?status=trial', tone: 'blue' },
    { id: 'expired-clients', label: 'Expired Clients', value: '94', sublabel: 'Annual churn 4.8%', href: '/super-admin/clients?status=expired', tone: 'amber' },
    { id: 'suspended-clients', label: 'Suspended Clients', value: '28', sublabel: 'Account compliance review', href: '/super-admin/clients?status=suspended', tone: 'red' },
    { id: 'active-subs', label: 'Active Subscriptions', value: '986', sublabel: '+490 YoY subscriptions', href: '/super-admin/subscriptions', tone: 'indigo' },
    { id: 'mrr', label: 'Monthly Recurring Revenue (MRR)', value: '₹42,85,000', sublabel: 'ARR ₹5.14 Cr', href: '/super-admin/payments-invoices', tone: 'green' },
    { id: 'pending-payments', label: 'Pending Payments', value: '₹8,90,000', sublabel: '42 pending renewals', href: '/super-admin/payments-invoices?status=pending', tone: 'amber' },
    { id: 'tickets-open', label: 'Tickets Open', value: '46', sublabel: '1,420 closed this year', href: '/super-admin/support', tone: 'red' },
  ],
};

export const REVENUE_BY_RANGE: Record<DashboardTimeRange, RevenueBreakdown> = {
  '7d': {
    collected: 1085000,
    refunds: 18500,
    pending: 312500,
    tax: 165508,
    net: 900992,
    trend: [
      { label: 'Mon', collected: 140000, net: 118000 },
      { label: 'Tue', collected: 165000, net: 139000 },
      { label: 'Wed', collected: 128000, net: 108000 },
      { label: 'Thu', collected: 215000, net: 179000 },
      { label: 'Fri', collected: 192000, net: 158000 },
      { label: 'Sat', collected: 145000, net: 119000 },
      { label: 'Sun', collected: 100000, net: 79992 },
    ],
  },
  '30d': {
    collected: 4520000,
    refunds: 64000,
    pending: 448000,
    tax: 689492,
    net: 3766508,
    trend: [
      { label: 'Wk 1', collected: 980000, net: 816000 },
      { label: 'Wk 2', collected: 1120000, net: 934000 },
      { label: 'Wk 3', collected: 1090000, net: 908000 },
      { label: 'Wk 4', collected: 1330000, net: 1108508 },
    ],
  },
  '90d': {
    collected: 13240000,
    refunds: 182000,
    pending: 615000,
    tax: 2019661,
    net: 11038339,
    trend: [
      { label: 'Month 1', collected: 4020000, net: 3350000 },
      { label: 'Month 2', collected: 4480000, net: 3735000 },
      { label: 'Month 3', collected: 4740000, net: 3953339 },
    ],
  },
  '12m': {
    collected: 49850000,
    refunds: 610000,
    pending: 890000,
    tax: 7604237,
    net: 41635763,
    trend: [
      { label: 'Q1', collected: 9800000, net: 8180000 },
      { label: 'Q2', collected: 11450000, net: 9560000 },
      { label: 'Q3', collected: 13600000, net: 11350000 },
      { label: 'Q4', collected: 15000000, net: 12545763 },
    ],
  },
};

export const CLIENT_GROWTH_DATA: ClientGrowthMonth[] = [
  { month: 'Jan', registrations: 68, activated: 51, churned: 7 },
  { month: 'Feb', registrations: 74, activated: 58, churned: 6 },
  { month: 'Mar', registrations: 89, activated: 69, churned: 9 },
  { month: 'Apr', registrations: 96, activated: 74, churned: 8 },
  { month: 'May', registrations: 108, activated: 85, churned: 7 },
  { month: 'Jun', registrations: 115, activated: 91, churned: 10 },
  { month: 'Jul', registrations: 122, activated: 96, churned: 9 },
  { month: 'Aug', registrations: 134, activated: 105, churned: 8 },
  { month: 'Sep', registrations: 148, activated: 118, churned: 11 },
  { month: 'Oct', registrations: 162, activated: 129, churned: 9 },
  { month: 'Nov', registrations: 174, activated: 139, churned: 10 },
  { month: 'Dec', registrations: 186, activated: 149, churned: 8 },
];

export const SUBSCRIPTION_MIX_DATA: SubscriptionMixItem[] = [
  {
    planId: 'starter_mill',
    planName: 'Starter Mill',
    activeTenants: 342,
    monthlyRevenue: 683658,
    sharePercent: 34.7,
    barColor: 'bg-[#635BDB]',
  },
  {
    planId: 'growth_pro',
    planName: 'Growth Pro',
    activeTenants: 486,
    monthlyRevenue: 2186514,
    sharePercent: 49.3,
    barColor: 'bg-[#4E45D5]',
  },
  {
    planId: 'enterprise_mill',
    planName: 'Enterprise Mill',
    activeTenants: 158,
    monthlyRevenue: 1421842,
    sharePercent: 16.0,
    barColor: 'bg-[#047857]',
  },
];

export const RECENT_ACTIVITY_DATA: RecentActivityItem[] = [
  {
    id: 'act-1',
    type: 'New Signup',
    variant: 'blue',
    clientName: 'Navrang Silk Mills, Surat',
    summary: 'Started 7-day trial on Growth Pro tier',
    timestamp: '12 mins ago',
    href: '/super-admin/clients',
  },
  {
    id: 'act-2',
    type: 'Plan Change',
    variant: 'green',
    clientName: 'Vogue Fabrics Mumbai',
    summary: 'Upgraded from Starter Mill to Growth Pro',
    timestamp: '44 mins ago',
    href: '/super-admin/subscriptions',
  },
  {
    id: 'act-3',
    type: 'Payment Success',
    variant: 'green',
    clientName: 'Mehta Apparel Exports',
    summary: 'Invoice #INV-4092 settled (₹10,619 incl. GST)',
    timestamp: '2 hrs ago',
    href: '/super-admin/payments-invoices',
  },
  {
    id: 'act-4',
    type: 'Payment Failure',
    variant: 'red',
    clientName: 'Kaveri Looms Salem',
    summary: 'Auto-debit declined for ₹4,499 renewal (retry queued)',
    timestamp: '3 hrs ago',
    href: '/super-admin/payments-invoices',
  },
  {
    id: 'act-5',
    type: 'Suspension',
    variant: 'amber',
    clientName: 'Shreeji Dyeing Works',
    summary: 'Account suspended after 15-day overdue grace period',
    timestamp: '5 hrs ago',
    href: '/super-admin/clients',
  },
  {
    id: 'act-6',
    type: 'Ticket Update',
    variant: 'blue',
    clientName: 'Rathore Handlooms Jaipur',
    summary: 'Ticket #SUP-218 updated: custom domain DNS verified',
    timestamp: 'Yesterday',
    href: '/super-admin/support',
  },
];

export const EXPIRING_SOON_DATA: ExpiringClientItem[] = [
  {
    id: 'exp-1',
    client: 'Surat Textile Emporium',
    city: 'Surat, Gujarat',
    plan: 'Growth Pro',
    expiryDate: '01 Dec 2026',
    daysRemaining: 3,
    renewalStatus: 'Auto-Renew',
    statusVariant: 'green',
    href: '/super-admin/subscriptions',
  },
  {
    id: 'exp-2',
    client: 'Al-Noor Ethnic Boutiques',
    city: 'Mumbai, Maharashtra',
    plan: 'Starter Mill',
    expiryDate: '04 Dec 2026',
    daysRemaining: 6,
    renewalStatus: 'Pending Renewal',
    statusVariant: 'amber',
    href: '/super-admin/subscriptions',
  },
  {
    id: 'exp-3',
    client: 'Somani Fabrics Wholesalers',
    city: 'Ahmedabad, Gujarat',
    plan: 'Enterprise Mill',
    expiryDate: '09 Dec 2026',
    daysRemaining: 11,
    renewalStatus: 'Auto-Renew',
    statusVariant: 'green',
    href: '/super-admin/subscriptions',
  },
  {
    id: 'exp-4',
    client: 'Kalamkari Craftworks Jaipur',
    city: 'Jaipur, Rajasthan',
    plan: 'Growth Pro',
    expiryDate: '12 Dec 2026',
    daysRemaining: 14,
    renewalStatus: 'Follow-up Needed',
    statusVariant: 'red',
    href: '/super-admin/subscriptions',
  },
  {
    id: 'exp-5',
    client: 'Delhi Loom Wholesale Hub',
    city: 'Delhi NCR',
    plan: 'Growth Pro',
    expiryDate: '21 Dec 2026',
    daysRemaining: 23,
    renewalStatus: 'Pending Renewal',
    statusVariant: 'amber',
    href: '/super-admin/subscriptions',
  },
  {
    id: 'exp-6',
    client: 'Coimbatore Cotton Weavers',
    city: 'Coimbatore, Tamil Nadu',
    plan: 'Starter Mill',
    expiryDate: '26 Dec 2026',
    daysRemaining: 28,
    renewalStatus: 'Auto-Renew',
    statusVariant: 'green',
    href: '/super-admin/subscriptions',
  },
];

export const USAGE_ALERTS_DATA: UsageAlertItem[] = [
  {
    id: 'usg-1',
    tenantName: 'Singhania Silk & Sarees Pvt Ltd',
    plan: 'Starter Mill',
    resourceType: 'Products',
    usedLabel: '96',
    limitLabel: '100 products',
    percentage: 96,
    href: '/super-admin/usage-limits',
  },
  {
    id: 'usg-2',
    tenantName: 'Vogue Fabrics Mumbai',
    plan: 'Growth Pro',
    resourceType: 'Storage',
    usedLabel: '18.4 GB',
    limitLabel: '20 GB media',
    percentage: 92,
    href: '/super-admin/usage-limits',
  },
  {
    id: 'usg-3',
    tenantName: 'Ahmedabad Ethnic Weavers',
    plan: 'Starter Mill',
    resourceType: 'Catalogues',
    usedLabel: '9',
    limitLabel: '10 catalogues',
    percentage: 90,
    href: '/super-admin/usage-limits',
  },
  {
    id: 'usg-4',
    tenantName: 'Mehta Apparel Exports',
    plan: 'Growth Pro',
    resourceType: 'Sub-users',
    usedLabel: '9',
    limitLabel: '10 seats',
    percentage: 90,
    href: '/super-admin/usage-limits',
  },
];
