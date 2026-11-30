export type BillingPeriod = 'Monthly' | 'Quarterly' | 'Half-yearly' | 'Yearly' | 'Custom';
export type PlanStatus = 'Draft' | 'Active' | 'Archived';
export type StorageUnit = 'MB' | 'GB';

export type FeatureAccessKey =
  | 'products'
  | 'stock'
  | 'catalogue_templates'
  | 'whatsapp_sharing'
  | 'buyers'
  | 'inquiries'
  | 'orders'
  | 'reports'
  | 'exports';

export interface FeatureAccessMeta {
  key: FeatureAccessKey;
  label: string;
}

export const FEATURE_ACCESS_ITEMS: FeatureAccessMeta[] = [
  { key: 'products', label: 'Products' },
  { key: 'stock', label: 'Stock' },
  { key: 'catalogue_templates', label: 'Catalogue Templates' },
  { key: 'whatsapp_sharing', label: 'WhatsApp Sharing' },
  { key: 'buyers', label: 'Buyers' },
  { key: 'inquiries', label: 'Inquiries' },
  { key: 'orders', label: 'Orders' },
  { key: 'reports', label: 'Reports' },
  { key: 'exports', label: 'Exports' },
];

export type LimitValue = number | 'unlimited';

export interface SubscriptionPlan {
  id: string;
  planName: string;
  planCode: string;
  shortDescription: string;
  billingPeriod: BillingPeriod;
  basePrice: number;
  gstRate: number;
  trialDays: number;
  maxTenantUsers: LimitValue;
  maxProducts: LimitValue;
  maxCategories: LimitValue;
  maxCatalogues: LimitValue;
  storageLimit: number;
  storageUnit: StorageUnit;
  monthlyOrdersInquiries: LimitValue | null;
  featureAccess: Record<FeatureAccessKey, boolean>;
  planVisibility: boolean;
  planStatus: PlanStatus;
  sortOrder: number | null;
}

export const INITIAL_SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: 'plan-starter',
    planName: 'Starter',
    planCode: 'STARTER_MONTHLY',
    shortDescription: 'Essential digital catalogue tools for emerging textile traders.',
    billingPeriod: 'Monthly',
    basePrice: 999,
    gstRate: 18,
    trialDays: 14,
    maxTenantUsers: 2,
    maxProducts: 100,
    maxCategories: 15,
    maxCatalogues: 5,
    storageLimit: 500,
    storageUnit: 'MB',
    monthlyOrdersInquiries: 100,
    featureAccess: {
      products: true,
      stock: true,
      catalogue_templates: true,
      whatsapp_sharing: true,
      buyers: true,
      inquiries: true,
      orders: false,
      reports: false,
      exports: false,
    },
    planVisibility: true,
    planStatus: 'Active',
    sortOrder: 1,
  },
  {
    id: 'plan-growth',
    planName: 'Growth',
    planCode: 'GROWTH_MONTHLY',
    shortDescription: 'Built for growing wholesale textile mills with multi-user teams.',
    billingPeriod: 'Monthly',
    basePrice: 2499,
    gstRate: 18,
    trialDays: 14,
    maxTenantUsers: 10,
    maxProducts: 1000,
    maxCategories: 100,
    maxCatalogues: 30,
    storageLimit: 5,
    storageUnit: 'GB',
    monthlyOrdersInquiries: 1000,
    featureAccess: {
      products: true,
      stock: true,
      catalogue_templates: true,
      whatsapp_sharing: true,
      buyers: true,
      inquiries: true,
      orders: true,
      reports: true,
      exports: false,
    },
    planVisibility: true,
    planStatus: 'Active',
    sortOrder: 2,
  },
  {
    id: 'plan-business',
    planName: 'Business',
    planCode: 'BUSINESS_YEARLY',
    shortDescription: 'High-volume B2B catalogue & order management for established wholesalers.',
    billingPeriod: 'Yearly',
    basePrice: 49999,
    gstRate: 18,
    trialDays: 7,
    maxTenantUsers: 25,
    maxProducts: 5000,
    maxCategories: 'unlimited',
    maxCatalogues: 150,
    storageLimit: 25,
    storageUnit: 'GB',
    monthlyOrdersInquiries: 'unlimited',
    featureAccess: {
      products: true,
      stock: true,
      catalogue_templates: true,
      whatsapp_sharing: true,
      buyers: true,
      inquiries: true,
      orders: true,
      reports: true,
      exports: true,
    },
    planVisibility: true,
    planStatus: 'Active',
    sortOrder: 3,
  },
  {
    id: 'plan-enterprise',
    planName: 'Enterprise',
    planCode: 'ENTERPRISE_CUSTOM',
    shortDescription: 'Unlimited scale, dedicated onboarding, and custom billing terms.',
    billingPeriod: 'Custom',
    basePrice: 99999,
    gstRate: 18,
    trialDays: 30,
    maxTenantUsers: 'unlimited',
    maxProducts: 'unlimited',
    maxCategories: 'unlimited',
    maxCatalogues: 'unlimited',
    storageLimit: 100,
    storageUnit: 'GB',
    monthlyOrdersInquiries: 'unlimited',
    featureAccess: {
      products: true,
      stock: true,
      catalogue_templates: true,
      whatsapp_sharing: true,
      buyers: true,
      inquiries: true,
      orders: true,
      reports: true,
      exports: true,
    },
    planVisibility: false,
    planStatus: 'Draft',
    sortOrder: 4,
  },
];

export function formatLimitValue(value: LimitValue | null): string {
  if (value === null) return '—';
  if (value === 'unlimited') return 'Unlimited';
  return value.toLocaleString('en-IN');
}

export function createDefaultFeatureAccess(): Record<FeatureAccessKey, boolean> {
  return FEATURE_ACCESS_ITEMS.reduce((acc, item) => {
    acc[item.key] = false;
    return acc;
  }, {} as Record<FeatureAccessKey, boolean>);
}
