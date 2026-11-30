export type ClientAccountStatus = 'Lead' | 'Trial' | 'Active' | 'Suspended' | 'Closed';
export type VerificationStatus = 'Verified' | 'Pending';
export type SignupSource = 'Website' | 'Referral' | 'Sales' | 'Campaign' | 'Manual';

export interface ClientTenantUser {
  id: string;
  name: string;
  role: string;
  email: string;
  status: 'Active' | 'Invited' | 'Disabled';
  lastLogin: string | null;
}

export interface ClientUsageMetric {
  label: string;
  used: number;
  limit: number | 'unlimited';
  unit?: string;
}

export interface ClientPaymentRecord {
  id: string;
  invoice: string;
  amount: number;
  tax: number;
  paymentMode: string;
  gatewayReference: string;
  status: 'Success' | 'Pending' | 'Failed' | 'Refunded';
  date: string;
}

export interface ClientActivityItem {
  id: string;
  type: 'Login' | 'Profile Update' | 'Subscription Event' | 'Admin Action';
  summary: string;
  actor: string;
  timestamp: string;
}

export interface ClientSupportTicket {
  id: string;
  subject: string;
  status: 'Open' | 'Resolved';
  updatedAt: string;
  internalNote: string;
}

export interface ClientTenant {
  id: string;
  clientId: string;
  // Overview & System Timestamps
  accountStatus: ClientAccountStatus;
  createdDate: string;
  createdAt: string;
  lastLogin: string | null;
  currentPlan: string;
  renewalDate: string;
  emailVerified: VerificationStatus;
  mobileVerified: VerificationStatus;
  // Business Profile
  businessName: string;
  contact: string;
  email: string;
  countryCode: string;
  mobile: string;
  category: string;
  gstin: string;
  state: string;
  city: string;
  address: string;
  website: string;
  signupSource: SignupSource;
  assignedSalesOwner: string;
  internalNotes: string;
  suspensionMeta?: {
    reason: string;
    actor: string;
    timestamp: string;
  };
  // Subscription
  subscription: {
    plan: string;
    billingCycle: 'Monthly' | 'Quarterly' | 'Half-yearly' | 'Yearly' | 'Custom';
    startDate: string;
    endDate: string;
    renewal: string;
    status: string;
    addOns: string[];
  };
  // Tab Collections
  users: ClientTenantUser[];
  usage: {
    products: ClientUsageMetric;
    categories: ClientUsageMetric;
    catalogues: ClientUsageMetric;
    storage: ClientUsageMetric;
    monthlyOrders: ClientUsageMetric;
    users: ClientUsageMetric;
  };
  payments: ClientPaymentRecord[];
  activity: ClientActivityItem[];
  supportTickets: ClientSupportTicket[];
}

export const INDIAN_STATES_LIST: string[] = [
  'Andhra Pradesh',
  'Bihar',
  'Delhi',
  'Gujarat',
  'Haryana',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Tamil Nadu',
  'Telangana',
  'Uttar Pradesh',
  'West Bengal',
];

export const CLIENT_BUSINESS_CATEGORIES: string[] = [
  'Manufacturer / Weaving Mill',
  'Wholesaler / Stockist',
  'Semi-Wholesaler / Trader',
  'Commission Agent / Broker',
  'Garment Manufacturer / Exporter',
  'Dyeing & Printing Processing Mill',
];

export const SIGNUP_SOURCE_OPTIONS: SignupSource[] = [
  'Website',
  'Referral',
  'Sales',
  'Campaign',
  'Manual',
];

export const INITIAL_CLIENT_TENANTS: ClientTenant[] = [
  {
    id: 'cli-101',
    clientId: 'TEN-2026-0101',
    accountStatus: 'Active',
    createdDate: '2026-03-14',
    createdAt: '14 Mar 2026, 10:15 AM',
    lastLogin: '30 Nov 2026, 09:45 AM',
    currentPlan: 'Business',
    renewalDate: '2027-03-14',
    emailVerified: 'Verified',
    mobileVerified: 'Verified',
    businessName: 'Rajesh Varma Textiles',
    contact: 'Rajesh Varma',
    email: 'rajesh@varma-textiles.in',
    countryCode: '+91',
    mobile: '9825012345',
    category: 'Manufacturer / Weaving Mill',
    gstin: '24AABCU9603R1ZM',
    state: 'Gujarat',
    city: 'Surat',
    address: '402, Millennium Textile Market, Ring Road, Surat, Gujarat - 395002',
    website: 'https://varma-textiles.in',
    signupSource: 'Sales',
    assignedSalesOwner: 'Rohan Kulkarni',
    internalNotes: 'Key Surat weaving mill; annual billing priority support.',
    subscription: {
      plan: 'Business',
      billingCycle: 'Yearly',
      startDate: '2026-03-14',
      endDate: '2027-03-14',
      renewal: 'Auto-renew enabled',
      status: 'Active',
      addOns: ['Extra 10 GB Media Storage', 'Custom WhatsApp Domain'],
    },
    users: [
      { id: 'tu-1', name: 'Rajesh Varma', role: 'Owner', email: 'rajesh@varma-textiles.in', status: 'Active', lastLogin: '30 Nov 2026, 09:45 AM' },
      { id: 'tu-2', name: 'Meera Shah', role: 'Sales Manager', email: 'meera@varma-textiles.in', status: 'Active', lastLogin: '29 Nov 2026, 05:18 PM' },
      { id: 'tu-3', name: 'Suresh Patel', role: 'Dispatch Staff', email: 'suresh@varma-textiles.in', status: 'Invited', lastLogin: null },
    ],
    usage: {
      products: { label: 'Products', used: 1420, limit: 5000 },
      categories: { label: 'Categories', used: 38, limit: 'unlimited' },
      catalogues: { label: 'Catalogues', used: 64, limit: 150 },
      storage: { label: 'Storage', used: 11.4, limit: 25, unit: 'GB' },
      monthlyOrders: { label: 'Monthly Orders', used: 312, limit: 'unlimited' },
      users: { label: 'Users', used: 3, limit: 25 },
    },
    payments: [
      { id: 'pay-1', invoice: 'INV-2026-0314', amount: 49999, tax: 9000, paymentMode: 'NEFT / Bank Transfer', gatewayReference: 'UTR-HDFC260314991', status: 'Success', date: '2026-03-14' },
      { id: 'pay-2', invoice: 'INV-2026-0702', amount: 2500, tax: 450, paymentMode: 'UPI', gatewayReference: 'RZP-pay_982112004', status: 'Success', date: '2026-07-02' },
    ],
    activity: [
      { id: 'act-1', type: 'Login', summary: 'Owner signed in from Surat IP (Chrome / Windows)', actor: 'Rajesh Varma', timestamp: '30 Nov 2026, 09:45 AM' },
      { id: 'act-2', type: 'Profile Update', summary: 'Updated GSTIN & warehouse Ring Road address', actor: 'Rajesh Varma', timestamp: '24 Nov 2026, 03:12 PM' },
      { id: 'act-3', type: 'Subscription Event', summary: 'Added Custom WhatsApp Domain add-on', actor: 'Karan Malhotra (Billing Admin)', timestamp: '02 Jul 2026, 11:20 AM' },
      { id: 'act-4', type: 'Admin Action', summary: 'Verified mill onboarding documents', actor: 'Neha Deshmukh (Operation Admin)', timestamp: '15 Mar 2026, 04:05 PM' },
    ],
    supportTickets: [
      { id: 'TKT-408', subject: 'Custom PDF watermark alignment on saree catalogue', status: 'Open', updatedAt: '29 Nov 2026', internalNote: 'Assigned to template team; awaiting high-res PNG logo.' },
      { id: 'TKT-352', subject: 'Bulk CSV import for 300 Banarasi SKU codes', status: 'Resolved', updatedAt: '12 Oct 2026', internalNote: 'Guided tenant via read-only support session.' },
    ],
  },
  {
    id: 'cli-102',
    clientId: 'TEN-2026-0102',
    accountStatus: 'Active',
    createdDate: '2026-06-18',
    createdAt: '18 Jun 2026, 02:30 PM',
    lastLogin: '29 Nov 2026, 07:10 PM',
    currentPlan: 'Growth',
    renewalDate: '2026-12-18',
    emailVerified: 'Verified',
    mobileVerified: 'Verified',
    businessName: 'Patel Looms Pvt Ltd',
    contact: 'Harish Patel',
    email: 'harish@patellooms.com',
    countryCode: '+91',
    mobile: '9879045612',
    category: 'Wholesaler / Stockist',
    gstin: '24AABCP4412K1Z8',
    state: 'Gujarat',
    city: 'Surat',
    address: 'Plot 88, GIDC Pandesara, Surat, Gujarat - 394221',
    website: 'https://patellooms.com',
    signupSource: 'Referral',
    assignedSalesOwner: 'Rohan Kulkarni',
    internalNotes: 'Approaching 5 GB storage limit — pitch Business plan.',
    subscription: {
      plan: 'Growth',
      billingCycle: 'Monthly',
      startDate: '2026-11-18',
      endDate: '2026-12-18',
      renewal: 'Auto-renew enabled',
      status: 'Active',
      addOns: [],
    },
    users: [
      { id: 'tu-4', name: 'Harish Patel', role: 'Owner', email: 'harish@patellooms.com', status: 'Active', lastLogin: '29 Nov 2026, 07:10 PM' },
      { id: 'tu-5', name: 'Kajal Desai', role: 'Catalogue Editor', email: 'kajal@patellooms.com', status: 'Active', lastLogin: '28 Nov 2026, 02:30 PM' },
    ],
    usage: {
      products: { label: 'Products', used: 810, limit: 1000 },
      categories: { label: 'Categories', used: 42, limit: 100 },
      catalogues: { label: 'Catalogues', used: 24, limit: 30 },
      storage: { label: 'Storage', used: 4.8, limit: 5, unit: 'GB' },
      monthlyOrders: { label: 'Monthly Orders', used: 620, limit: 1000 },
      users: { label: 'Users', used: 2, limit: 10 },
    },
    payments: [
      { id: 'pay-3', invoice: 'INV-2026-1118', amount: 2499, tax: 450, paymentMode: 'UPI AutoPay', gatewayReference: 'RZP-pay_111809231', status: 'Success', date: '2026-11-18' },
    ],
    activity: [
      { id: 'act-5', type: 'Login', summary: 'Logged in to update winter suiting stock', actor: 'Harish Patel', timestamp: '29 Nov 2026, 07:10 PM' },
      { id: 'act-6', type: 'Subscription Event', summary: 'Monthly renewal charged via UPI AutoPay', actor: 'System Billing', timestamp: '18 Nov 2026, 12:01 AM' },
    ],
    supportTickets: [
      { id: 'TKT-412', subject: 'Storage nearing 96% — upgrade inquiry to Business', status: 'Open', updatedAt: '28 Nov 2026', internalNote: 'Sales Manager Rohan notified for Business plan upgrade call.' },
    ],
  },
  {
    id: 'cli-103',
    clientId: 'TEN-2026-0103',
    accountStatus: 'Trial',
    createdDate: '2026-11-24',
    createdAt: '24 Nov 2026, 10:00 AM',
    lastLogin: '29 Nov 2026, 11:20 AM',
    currentPlan: 'Business',
    renewalDate: '2026-12-08',
    emailVerified: 'Verified',
    mobileVerified: 'Pending',
    businessName: 'Kashi Banarasi House',
    contact: 'Anirudh Mishra',
    email: 'anirudh@kashibanarasi.in',
    countryCode: '+91',
    mobile: '9415022334',
    category: 'Manufacturer / Weaving Mill',
    gstin: '09AAACK7721Q1Z2',
    state: 'Uttar Pradesh',
    city: 'Varanasi',
    address: '14/22, Chowk Silk Market, Varanasi, Uttar Pradesh - 221001',
    website: '',
    signupSource: 'Website',
    assignedSalesOwner: 'Pooja Iyer',
    internalNotes: 'Mobile OTP verification pending; trial ends 08 Dec.',
    subscription: {
      plan: 'Business',
      billingCycle: 'Monthly',
      startDate: '2026-11-24',
      endDate: '2026-12-08',
      renewal: '14-day Trial (Manual conversion)',
      status: 'Trial',
      addOns: [],
    },
    users: [
      { id: 'tu-6', name: 'Anirudh Mishra', role: 'Owner', email: 'anirudh@kashibanarasi.in', status: 'Active', lastLogin: '29 Nov 2026, 11:20 AM' },
    ],
    usage: {
      products: { label: 'Products', used: 48, limit: 5000 },
      categories: { label: 'Categories', used: 6, limit: 'unlimited' },
      catalogues: { label: 'Catalogues', used: 2, limit: 150 },
      storage: { label: 'Storage', used: 0.4, limit: 25, unit: 'GB' },
      monthlyOrders: { label: 'Monthly Orders', used: 9, limit: 'unlimited' },
      users: { label: 'Users', used: 1, limit: 25 },
    },
    payments: [],
    activity: [
      { id: 'act-7', type: 'Subscription Event', summary: 'Started 14-day Business Plan trial', actor: 'Anirudh Mishra', timestamp: '24 Nov 2026, 10:00 AM' },
    ],
    supportTickets: [],
  },
  {
    id: 'cli-104',
    clientId: 'TEN-2025-0104',
    accountStatus: 'Suspended',
    createdDate: '2025-11-10',
    createdAt: '10 Nov 2025, 09:30 AM',
    lastLogin: '08 Nov 2026, 04:15 PM',
    currentPlan: 'Starter',
    renewalDate: '2026-11-10',
    emailVerified: 'Verified',
    mobileVerified: 'Verified',
    businessName: 'Ahmedabad Cotton Mills',
    contact: 'Devendra Modi',
    email: 'devendra@ahmcotton.in',
    countryCode: '+91',
    mobile: '9824099887',
    category: 'Semi-Wholesaler / Trader',
    gstin: '24AAACA3301H1Z9',
    state: 'Gujarat',
    city: 'Ahmedabad',
    address: 'Naroda Road Textile Zone, Ahmedabad, Gujarat - 380025',
    website: 'https://ahmcotton.in',
    signupSource: 'Campaign',
    assignedSalesOwner: 'Neha Deshmukh',
    internalNotes: 'Suspended due to overdue renewal invoice INV-2026-1104.',
    suspensionMeta: {
      reason: 'Renewal charge failed after 7-day grace period',
      actor: 'Karan Malhotra (Billing Admin)',
      timestamp: '18 Nov 2026, 09:00 AM',
    },
    subscription: {
      plan: 'Starter',
      billingCycle: 'Monthly',
      startDate: '2026-10-10',
      endDate: '2026-11-10',
      renewal: 'Payment failed — suspended',
      status: 'Suspended',
      addOns: [],
    },
    users: [
      { id: 'tu-7', name: 'Devendra Modi', role: 'Owner', email: 'devendra@ahmcotton.in', status: 'Disabled', lastLogin: '08 Nov 2026, 04:15 PM' },
    ],
    usage: {
      products: { label: 'Products', used: 95, limit: 100 },
      categories: { label: 'Categories', used: 12, limit: 15 },
      catalogues: { label: 'Catalogues', used: 4, limit: 5 },
      storage: { label: 'Storage', used: 420, limit: 500, unit: 'MB' },
      monthlyOrders: { label: 'Monthly Orders', used: 0, limit: 100 },
      users: { label: 'Users', used: 1, limit: 2 },
    },
    payments: [
      { id: 'pay-4', invoice: 'INV-2026-1104', amount: 999, tax: 180, paymentMode: 'UPI AutoPay', gatewayReference: 'RZP-fail_8820193', status: 'Failed', date: '2026-11-10' },
      { id: 'pay-5', invoice: 'INV-2026-1010', amount: 999, tax: 180, paymentMode: 'UPI AutoPay', gatewayReference: 'RZP-pay_7710023', status: 'Success', date: '2026-10-10' },
    ],
    activity: [
      { id: 'act-8', type: 'Admin Action', summary: 'Suspended account — Renewal charge failed after grace period', actor: 'Karan Malhotra (Billing Admin)', timestamp: '18 Nov 2026, 09:00 AM' },
    ],
    supportTickets: [
      { id: 'TKT-399', subject: 'Need invoice copy for October GST filing', status: 'Resolved', updatedAt: '05 Nov 2026', internalNote: 'Sent PDF invoice INV-2026-1010 via email.' },
    ],
  },
];
