import { StatusVariant } from '@/types';

export type BillingCycle =
  | 'Monthly'
  | 'Quarterly'
  | 'Half-yearly'
  | 'Yearly'
  | 'Custom';

export type PaymentStatus =
  | 'Pending'
  | 'Paid'
  | 'Failed'
  | 'Partially Paid'
  | 'Refunded';

export type SubscriptionStatus =
  | 'Trial'
  | 'Active'
  | 'Past Due'
  | 'Suspended'
  | 'Cancelled'
  | 'Expired';

export type DiscountType = 'None' | 'Fixed' | 'Percentage';

export type PaymentSettlementMode =
  | 'pending_invoice'
  | 'verified_payment'
  | 'complimentary_manual';

export interface TenantOption {
  id: string;
  name: string;
  city: string;
  gstin: string;
  ownerName: string;
  gatewaySupportsAutoRenew: boolean;
}

export interface PlanCatalogItem {
  id: string;
  name: string;
  tier: 'Trial' | 'Starter' | 'Growth' | 'Enterprise' | 'Custom';
  monthlyPrice: number;
  productLimit: string;
  catalogueLimit: string;
  storageLimit: string;
  userLimit: string;
}

export interface SubscriptionInvoice {
  invoiceId: string;
  issuedDate: string;
  dueDate: string;
  billingPeriod: string;
  taxableAmount: number;
  gstAmount: number;
  grandTotal: number;
  paymentStatus: PaymentStatus;
  paymentMethod: string;
  transactionRef?: string;
  settlementMode: PaymentSettlementMode;
}

export interface SubscriptionAuditEntry {
  id: string;
  timestamp: string;
  action: string;
  performedBy: string;
  reason: string;
  changes: string;
}

export interface GraceAndLockPolicy {
  gracePeriodDays: number;
  pastDueReminderCadence: string;
  autoSuspendAfterGrace: boolean;
  featureLockBehavior: string[];
  gstRatePercent: number;
  maxAutoApprovedDiscountPercent: number;
  maxAutoApprovedDiscountFixed: number;
}

export interface SubscriptionRecord {
  id: string;
  clientId: string;
  clientName: string;
  clientCity: string;
  planId: string;
  planName: string;
  billingCycle: BillingCycle;
  startDate: string;
  endDate: string;
  trialStartDate: string;
  trialEndDate: string;
  baseAmount: number;
  discountType: DiscountType;
  discountValue: number;
  discountApprovalRef?: string;
  taxableAmount: number;
  gstAmount: number;
  grandTotal: number;
  paymentStatus: PaymentStatus;
  paymentSettlementMode: PaymentSettlementMode;
  paymentReference?: string;
  subscriptionStatus: SubscriptionStatus;
  autoRenew: boolean;
  gatewaySupportsAutoRenew: boolean;
  cancellationReason: string;
  assignedBy: string;
  isManualAssignment: boolean;
  graceDaysRemaining?: number;
  invoices: SubscriptionInvoice[];
  auditHistory: SubscriptionAuditEntry[];
}

export const DEFAULT_GRACE_AND_LOCK_POLICY: GraceAndLockPolicy = {
  gracePeriodDays: 7,
  pastDueReminderCadence: 'Day 1, Day 3, Day 6 (WhatsApp + Email)',
  autoSuspendAfterGrace: true,
  featureLockBehavior: [
    'Past Due (Day 1-7): Full access retained with overdue banner & invoice link.',
    'Suspended / Expired (Post-grace): Storefront sharing & new product/order creation locked; existing catalogue & GST invoice exports stay read-only.',
    'Cancelled: Immediate lock at period end (or immediate revocation on policy violation); tenant data archived for 90 days.',
  ],
  gstRatePercent: 18,
  maxAutoApprovedDiscountPercent: 15,
  maxAutoApprovedDiscountFixed: 5000,
};

export const TENANT_LOOKUP_LIST: TenantOption[] = [
  {
    id: 'TEN-101',
    name: 'Shree Laxmi Weaves',
    city: 'Surat, GJ',
    gstin: '24AABCS1429B1Z5',
    ownerName: 'Rajesh Varma',
    gatewaySupportsAutoRenew: true,
  },
  {
    id: 'TEN-102',
    name: 'Surat Silk Emporium',
    city: 'Surat, GJ',
    gstin: '24AAECS8821K1Z2',
    ownerName: 'Harshad Patel',
    gatewaySupportsAutoRenew: true,
  },
  {
    id: 'TEN-103',
    name: 'Kashi Banarasi House',
    city: 'Varanasi, UP',
    gstin: '09AABCK4490M1Z9',
    ownerName: 'Devendra Mishra',
    gatewaySupportsAutoRenew: false,
  },
  {
    id: 'TEN-104',
    name: 'Narmada Cotton Corp',
    city: 'Ahmedabad, GJ',
    gstin: '24AAACN7710Q1Z1',
    ownerName: 'Kiran Desai',
    gatewaySupportsAutoRenew: true,
  },
  {
    id: 'TEN-105',
    name: 'Navrang Textile Mills',
    city: 'Bhiwandi, MH',
    gstin: '27AADCN9102R1Z8',
    ownerName: 'Suresh Agrawal',
    gatewaySupportsAutoRenew: true,
  },
  {
    id: 'TEN-106',
    name: 'Meera Handloom Co.',
    city: 'Jaipur, RJ',
    gstin: '08AABCM3318P1Z4',
    ownerName: 'Ananya Rathore',
    gatewaySupportsAutoRenew: false,
  },
  {
    id: 'TEN-107',
    name: 'Ratanpur Looms Pvt Ltd',
    city: 'Ichalkaranji, MH',
    gstin: '27AABCR6624D1Z6',
    ownerName: 'Prakash Kulkarni',
    gatewaySupportsAutoRenew: true,
  },
  {
    id: 'TEN-108',
    name: 'Tirupur Knitwear Hub',
    city: 'Tirupur, TN',
    gstin: '33AAACT5512L1Z7',
    ownerName: 'Karthik Sundaram',
    gatewaySupportsAutoRenew: true,
  },
];

export const PLAN_CATALOG_LIST: PlanCatalogItem[] = [
  {
    id: 'PLN-TRIAL',
    name: 'Trial Starter',
    tier: 'Trial',
    monthlyPrice: 0,
    productLimit: '50 Products',
    catalogueLimit: '3 Catalogues',
    storageLimit: '1 GB',
    userLimit: '2 Users',
  },
  {
    id: 'PLN-STARTER',
    name: 'Starter Plan',
    tier: 'Starter',
    monthlyPrice: 1499,
    productLimit: '500 Products',
    catalogueLimit: '15 Catalogues',
    storageLimit: '5 GB',
    userLimit: '5 Users',
  },
  {
    id: 'PLN-GROWTH',
    name: 'Growth Pro',
    tier: 'Growth',
    monthlyPrice: 4999,
    productLimit: '2,500 Products',
    catalogueLimit: '60 Catalogues',
    storageLimit: '25 GB',
    userLimit: '15 Users',
  },
  {
    id: 'PLN-ENTERPRISE',
    name: 'Enterprise Mill',
    tier: 'Enterprise',
    monthlyPrice: 12999,
    productLimit: 'Unlimited Products',
    catalogueLimit: 'Unlimited Catalogues',
    storageLimit: '100 GB',
    userLimit: '50 Users',
  },
  {
    id: 'PLN-CUSTOM',
    name: 'Custom Wholesale',
    tier: 'Custom',
    monthlyPrice: 19999,
    productLimit: 'Custom Quota',
    catalogueLimit: 'Dedicated Branded Portal',
    storageLimit: '250 GB',
    userLimit: 'Unlimited Users',
  },
];

export const BILLING_CYCLES: BillingCycle[] = [
  'Monthly',
  'Quarterly',
  'Half-yearly',
  'Yearly',
  'Custom',
];

export const PAYMENT_STATUSES: PaymentStatus[] = [
  'Pending',
  'Paid',
  'Failed',
  'Partially Paid',
  'Refunded',
];

export const SUBSCRIPTION_STATUSES: SubscriptionStatus[] = [
  'Trial',
  'Active',
  'Past Due',
  'Suspended',
  'Cancelled',
  'Expired',
];

export const CYCLE_MONTH_MULTIPLIER: Record<BillingCycle, number> = {
  Monthly: 1,
  Quarterly: 3,
  'Half-yearly': 6,
  Yearly: 12,
  Custom: 1,
};

export function calculateSubscriptionAmounts(
  baseAmount: number,
  discountType: DiscountType,
  discountValue: number,
  gstRatePercent = DEFAULT_GRACE_AND_LOCK_POLICY.gstRatePercent
) {
  const safeBase = Math.max(0, Number.isFinite(baseAmount) ? baseAmount : 0);
  const safeDiscountVal = Math.max(0, Number.isFinite(discountValue) ? discountValue : 0);

  let discountAmount = 0;
  if (discountType === 'Fixed') {
    discountAmount = Math.min(safeBase, safeDiscountVal);
  } else if (discountType === 'Percentage') {
    const pct = Math.min(100, safeDiscountVal);
    discountAmount = Math.round((safeBase * pct) / 100);
  }

  const taxableAmount = Math.max(0, Math.round(safeBase - discountAmount));
  const gstAmount = Math.round((taxableAmount * gstRatePercent) / 100);
  const grandTotal = taxableAmount + gstAmount;

  return {
    discountAmount,
    taxableAmount,
    gstAmount,
    grandTotal,
  };
}

export function suggestEndDate(startDate: string, cycle: BillingCycle): string {
  if (!startDate) return '';
  const dt = new Date(startDate);
  if (Number.isNaN(dt.getTime())) return '';
  const months = CYCLE_MONTH_MULTIPLIER[cycle] || 1;
  dt.setMonth(dt.getMonth() + months);
  return dt.toISOString().slice(0, 10);
}

export function requiresDiscountApproval(
  discountType: DiscountType,
  discountValue: number,
  policy = DEFAULT_GRACE_AND_LOCK_POLICY
): boolean {
  if (discountType === 'Percentage') {
    return discountValue > policy.maxAutoApprovedDiscountPercent;
  }
  if (discountType === 'Fixed') {
    return discountValue > policy.maxAutoApprovedDiscountFixed;
  }
  return false;
}

export function getSubscriptionStatusVariant(status: SubscriptionStatus): StatusVariant {
  switch (status) {
    case 'Active':
      return 'green';
    case 'Trial':
      return 'blue';
    case 'Past Due':
    case 'Expired':
      return 'amber';
    case 'Suspended':
    case 'Cancelled':
      return 'red';
    default:
      return 'slate';
  }
}

export function getPaymentStatusVariant(status: PaymentStatus): StatusVariant {
  switch (status) {
    case 'Paid':
      return 'green';
    case 'Pending':
    case 'Partially Paid':
      return 'amber';
    case 'Failed':
      return 'red';
    case 'Refunded':
      return 'slate';
    default:
      return 'blue';
  }
}

export const INITIAL_SUBSCRIPTIONS: SubscriptionRecord[] = [
  {
    id: 'SUB-2026-0141',
    clientId: 'TEN-101',
    clientName: 'Shree Laxmi Weaves',
    clientCity: 'Surat, GJ',
    planId: 'PLN-ENTERPRISE',
    planName: 'Enterprise Mill',
    billingCycle: 'Yearly',
    startDate: '2026-01-15',
    endDate: '2027-01-15',
    trialStartDate: '',
    trialEndDate: '',
    baseAmount: 155988,
    discountType: 'Percentage',
    discountValue: 10,
    discountApprovalRef: 'AUTO-ANNUAL-10',
    taxableAmount: 140389,
    gstAmount: 25270,
    grandTotal: 165659,
    paymentStatus: 'Paid',
    paymentSettlementMode: 'verified_payment',
    paymentReference: 'RZP_PAY_Q981244A',
    subscriptionStatus: 'Active',
    autoRenew: true,
    gatewaySupportsAutoRenew: true,
    cancellationReason: '',
    assignedBy: 'Self-Service Checkout',
    isManualAssignment: false,
    invoices: [
      {
        invoiceId: 'INV-2026-8841',
        issuedDate: '2026-01-15',
        dueDate: '2026-01-15',
        billingPeriod: '15 Jan 2026 - 15 Jan 2027',
        taxableAmount: 140389,
        gstAmount: 25270,
        grandTotal: 165659,
        paymentStatus: 'Paid',
        paymentMethod: 'Razorpay Mandate / Corporate Card',
        transactionRef: 'RZP_PAY_Q981244A',
        settlementMode: 'verified_payment',
      },
    ],
    auditHistory: [
      {
        id: 'AUD-1001',
        timestamp: '2026-01-15 11:20 IST',
        action: 'Subscription Purchased',
        performedBy: 'Self-Service Checkout',
        reason: 'Annual Enterprise Mill checkout verified via Razorpay.',
        changes: 'Plan: Enterprise Mill (Yearly) | Status: Active | Payment: Paid',
      },
    ],
  },
  {
    id: 'SUB-2026-0142',
    clientId: 'TEN-102',
    clientName: 'Surat Silk Emporium',
    clientCity: 'Surat, GJ',
    planId: 'PLN-GROWTH',
    planName: 'Growth Pro',
    billingCycle: 'Quarterly',
    startDate: '2026-09-01',
    endDate: '2026-12-01',
    trialStartDate: '',
    trialEndDate: '',
    baseAmount: 14997,
    discountType: 'None',
    discountValue: 0,
    taxableAmount: 14997,
    gstAmount: 2699,
    grandTotal: 17696,
    paymentStatus: 'Pending',
    paymentSettlementMode: 'pending_invoice',
    subscriptionStatus: 'Active',
    autoRenew: true,
    gatewaySupportsAutoRenew: true,
    cancellationReason: '',
    assignedBy: 'Vikram Mehta (Super Admin)',
    isManualAssignment: true,
    invoices: [
      {
        invoiceId: 'INV-2026-9120',
        issuedDate: '2026-09-01',
        dueDate: '2026-09-08',
        billingPeriod: '01 Sep 2026 - 01 Dec 2026',
        taxableAmount: 14997,
        gstAmount: 2699,
        grandTotal: 17696,
        paymentStatus: 'Pending',
        paymentMethod: 'NEFT / Invoice Pending',
        settlementMode: 'pending_invoice',
      },
    ],
    auditHistory: [
      {
        id: 'AUD-1002',
        timestamp: '2026-09-01 16:05 IST',
        action: 'Assign Plan Manually',
        performedBy: 'Vikram Mehta (Super Admin)',
        reason: 'B2B corporate onboarding; NEFT invoice shared with accounts team.',
        changes: 'Assigned Growth Pro (Quarterly). Payment initialized as Pending per billing rule.',
      },
    ],
  },
  {
    id: 'SUB-2026-0143',
    clientId: 'TEN-103',
    clientName: 'Kashi Banarasi House',
    clientCity: 'Varanasi, UP',
    planId: 'PLN-STARTER',
    planName: 'Starter Plan',
    billingCycle: 'Monthly',
    startDate: '2026-10-22',
    endDate: '2026-11-22',
    trialStartDate: '',
    trialEndDate: '',
    baseAmount: 1499,
    discountType: 'None',
    discountValue: 0,
    taxableAmount: 1499,
    gstAmount: 270,
    grandTotal: 1769,
    paymentStatus: 'Failed',
    paymentSettlementMode: 'pending_invoice',
    paymentReference: 'RZP_ERR_INSUFFICIENT_902',
    subscriptionStatus: 'Past Due',
    autoRenew: false,
    gatewaySupportsAutoRenew: false,
    cancellationReason: '',
    assignedBy: 'Self-Service Checkout',
    isManualAssignment: false,
    graceDaysRemaining: 2,
    invoices: [
      {
        invoiceId: 'INV-2026-9304',
        issuedDate: '2026-11-22',
        dueDate: '2026-11-29',
        billingPeriod: '22 Nov 2026 - 22 Dec 2026',
        taxableAmount: 1499,
        gstAmount: 270,
        grandTotal: 1769,
        paymentStatus: 'Failed',
        paymentMethod: 'UPI Collect',
        transactionRef: 'RZP_ERR_INSUFFICIENT_902',
        settlementMode: 'pending_invoice',
      },
      {
        invoiceId: 'INV-2026-8990',
        issuedDate: '2026-10-22',
        dueDate: '2026-10-22',
        billingPeriod: '22 Oct 2026 - 22 Nov 2026',
        taxableAmount: 1499,
        gstAmount: 270,
        grandTotal: 1769,
        paymentStatus: 'Paid',
        paymentMethod: 'UPI Intent',
        transactionRef: 'UPI_TXN_77102931',
        settlementMode: 'verified_payment',
      },
    ],
    auditHistory: [
      {
        id: 'AUD-1003',
        timestamp: '2026-11-22 09:00 IST',
        action: 'Renewal Charge Failed',
        performedBy: 'Billing Engine',
        reason: 'UPI mandate declined; entered 7-day grace period.',
        changes: 'Status: Active -> Past Due | Payment: Failed',
      },
    ],
  },
  {
    id: 'SUB-2026-0144',
    clientId: 'TEN-104',
    clientName: 'Narmada Cotton Corp',
    clientCity: 'Ahmedabad, GJ',
    planId: 'PLN-GROWTH',
    planName: 'Growth Pro',
    billingCycle: 'Half-yearly',
    startDate: '2026-11-15',
    endDate: '2026-11-29',
    trialStartDate: '2026-11-15',
    trialEndDate: '2026-11-29',
    baseAmount: 29994,
    discountType: 'Fixed',
    discountValue: 3000,
    discountApprovalRef: 'SALES-MGR-44',
    taxableAmount: 26994,
    gstAmount: 4859,
    grandTotal: 31853,
    paymentStatus: 'Pending',
    paymentSettlementMode: 'pending_invoice',
    subscriptionStatus: 'Trial',
    autoRenew: false,
    gatewaySupportsAutoRenew: true,
    cancellationReason: '',
    assignedBy: 'Neha Kapoor (Billing Ops)',
    isManualAssignment: true,
    invoices: [
      {
        invoiceId: 'INV-2026-9411',
        issuedDate: '2026-11-15',
        dueDate: '2026-11-29',
        billingPeriod: '14-Day Guided Trial (Converts to Half-yearly)',
        taxableAmount: 26994,
        gstAmount: 4859,
        grandTotal: 31853,
        paymentStatus: 'Pending',
        paymentMethod: 'Trial - Payment Pending Conversion',
        settlementMode: 'pending_invoice',
      },
    ],
    auditHistory: [
      {
        id: 'AUD-1004',
        timestamp: '2026-11-15 14:30 IST',
        action: 'Trial & Introductory Discount Applied',
        performedBy: 'Neha Kapoor (Billing Ops)',
        reason: '14-day enterprise evaluation before wholesale trade show.',
        changes: 'Trial: 2026-11-15 to 2026-11-29 | Fixed discount ₹3,000',
      },
    ],
  },
  {
    id: 'SUB-2026-0145',
    clientId: 'TEN-105',
    clientName: 'Navrang Textile Mills',
    clientCity: 'Bhiwandi, MH',
    planId: 'PLN-CUSTOM',
    planName: 'Custom Wholesale',
    billingCycle: 'Custom',
    startDate: '2026-08-01',
    endDate: '2027-02-01',
    trialStartDate: '',
    trialEndDate: '',
    baseAmount: 95000,
    discountType: 'Percentage',
    discountValue: 20,
    discountApprovalRef: 'DIR-APR-2026-09',
    taxableAmount: 76000,
    gstAmount: 13680,
    grandTotal: 89680,
    paymentStatus: 'Partially Paid',
    paymentSettlementMode: 'verified_payment',
    paymentReference: 'NEFT_HDFC_552100',
    subscriptionStatus: 'Active',
    autoRenew: false,
    gatewaySupportsAutoRenew: true,
    cancellationReason: '',
    assignedBy: 'Vikram Mehta (Super Admin)',
    isManualAssignment: true,
    invoices: [
      {
        invoiceId: 'INV-2026-8410',
        issuedDate: '2026-08-01',
        dueDate: '2026-08-15',
        billingPeriod: '01 Aug 2026 - 01 Feb 2027 (6M Custom)',
        taxableAmount: 76000,
        gstAmount: 13680,
        grandTotal: 89680,
        paymentStatus: 'Partially Paid',
        paymentMethod: 'NEFT Tranche 1 Verified (₹50,000)',
        transactionRef: 'NEFT_HDFC_552100',
        settlementMode: 'verified_payment',
      },
    ],
    auditHistory: [
      {
        id: 'AUD-1005',
        timestamp: '2026-08-02 10:15 IST',
        action: 'Verified Partial Payment',
        performedBy: 'Vikram Mehta (Super Admin)',
        reason: 'First bank tranche of ₹50,000 reconciled with HDFC statement.',
        changes: 'Payment Status: Pending -> Partially Paid (Ref: NEFT_HDFC_552100)',
      },
    ],
  },
  {
    id: 'SUB-2026-0146',
    clientId: 'TEN-106',
    clientName: 'Meera Handloom Co.',
    clientCity: 'Jaipur, RJ',
    planId: 'PLN-STARTER',
    planName: 'Starter Plan',
    billingCycle: 'Monthly',
    startDate: '2026-10-10',
    endDate: '2026-11-10',
    trialStartDate: '',
    trialEndDate: '',
    baseAmount: 1499,
    discountType: 'None',
    discountValue: 0,
    taxableAmount: 1499,
    gstAmount: 270,
    grandTotal: 1769,
    paymentStatus: 'Paid',
    paymentSettlementMode: 'verified_payment',
    paymentReference: 'PAY_JAIPUR_1928',
    subscriptionStatus: 'Suspended',
    autoRenew: false,
    gatewaySupportsAutoRenew: false,
    cancellationReason: '',
    assignedBy: 'Vikram Mehta (Super Admin)',
    isManualAssignment: false,
    invoices: [
      {
        invoiceId: 'INV-2026-8892',
        issuedDate: '2026-10-10',
        dueDate: '2026-10-10',
        billingPeriod: '10 Oct 2026 - 10 Nov 2026',
        taxableAmount: 1499,
        gstAmount: 270,
        grandTotal: 1769,
        paymentStatus: 'Paid',
        paymentMethod: 'NetBanking',
        transactionRef: 'PAY_JAIPUR_1928',
        settlementMode: 'verified_payment',
      },
    ],
    auditHistory: [
      {
        id: 'AUD-1006',
        timestamp: '2026-11-12 18:40 IST',
        action: 'Subscription Paused / Suspended',
        performedBy: 'Vikram Mehta (Super Admin)',
        reason: 'Tenant requested seasonal pause during loom maintenance.',
        changes: 'Status: Active -> Suspended (Feature lock enabled)',
      },
    ],
  },
  {
    id: 'SUB-2026-0147',
    clientId: 'TEN-107',
    clientName: 'Ratanpur Looms Pvt Ltd',
    clientCity: 'Ichalkaranji, MH',
    planId: 'PLN-GROWTH',
    planName: 'Growth Pro',
    billingCycle: 'Monthly',
    startDate: '2026-09-05',
    endDate: '2026-10-05',
    trialStartDate: '',
    trialEndDate: '',
    baseAmount: 4999,
    discountType: 'None',
    discountValue: 0,
    taxableAmount: 4999,
    gstAmount: 900,
    grandTotal: 5899,
    paymentStatus: 'Refunded',
    paymentSettlementMode: 'verified_payment',
    paymentReference: 'RFND_9081223',
    subscriptionStatus: 'Cancelled',
    autoRenew: false,
    gatewaySupportsAutoRenew: true,
    cancellationReason: 'Consolidated buyer operations under parent holding company account.',
    assignedBy: 'Neha Kapoor (Billing Ops)',
    isManualAssignment: false,
    invoices: [
      {
        invoiceId: 'INV-2026-8512',
        issuedDate: '2026-09-05',
        dueDate: '2026-09-05',
        billingPeriod: '05 Sep 2026 - 05 Oct 2026',
        taxableAmount: 4999,
        gstAmount: 900,
        grandTotal: 5899,
        paymentStatus: 'Refunded',
        paymentMethod: 'Corporate Card Refund',
        transactionRef: 'RFND_9081223',
        settlementMode: 'verified_payment',
      },
    ],
    auditHistory: [
      {
        id: 'AUD-1007',
        timestamp: '2026-09-18 12:10 IST',
        action: 'Subscription Cancelled',
        performedBy: 'Neha Kapoor (Billing Ops)',
        reason: 'Consolidated buyer operations under parent holding company account.',
        changes: 'Status: Active -> Cancelled | Payment: Refunded | Auto-Renew: Off',
      },
    ],
  },
  {
    id: 'SUB-2026-0148',
    clientId: 'TEN-108',
    clientName: 'Tirupur Knitwear Hub',
    clientCity: 'Tirupur, TN',
    planId: 'PLN-GROWTH',
    planName: 'Growth Pro',
    billingCycle: 'Monthly',
    startDate: '2026-10-01',
    endDate: '2026-11-01',
    trialStartDate: '',
    trialEndDate: '',
    baseAmount: 4999,
    discountType: 'Percentage',
    discountValue: 100,
    discountApprovalRef: 'COMP-PARTNER-2026',
    taxableAmount: 0,
    gstAmount: 0,
    grandTotal: 0,
    paymentStatus: 'Paid',
    paymentSettlementMode: 'complimentary_manual',
    paymentReference: 'COMP-VOUCHER-018',
    subscriptionStatus: 'Expired',
    autoRenew: false,
    gatewaySupportsAutoRenew: true,
    cancellationReason: '',
    assignedBy: 'Vikram Mehta (Super Admin)',
    isManualAssignment: true,
    invoices: [
      {
        invoiceId: 'INV-2026-8701',
        issuedDate: '2026-10-01',
        dueDate: '2026-10-01',
        billingPeriod: '01 Oct 2026 - 01 Nov 2026 (Complimentary)',
        taxableAmount: 0,
        gstAmount: 0,
        grandTotal: 0,
        paymentStatus: 'Paid',
        paymentMethod: 'Explicit Complimentary / Manual-Paid Workflow',
        transactionRef: 'COMP-VOUCHER-018',
        settlementMode: 'complimentary_manual',
      },
    ],
    auditHistory: [
      {
        id: 'AUD-1008',
        timestamp: '2026-10-01 09:45 IST',
        action: 'Assign Plan Manually (Complimentary)',
        performedBy: 'Vikram Mehta (Super Admin)',
        reason: '1-month exhibition partner voucher approved.',
        changes: 'Explicit complimentary workflow (COMP-VOUCHER-018). Expired on 2026-11-01.',
      },
    ],
  },
];
