import { StatusVariant } from '@/types';

export type ProviderConnectionStatus = 'Connected' | 'Failed' | 'Not Tested';

export interface PlatformSettingsState {
  // 1. Branding (Required)
  platformName: string;
  platformLogoName: string;
  platformLogoUrl: string;

  // 2. Client Support Contact (Required)
  supportEmail: string;
  supportPhone: string;

  // 3. Billing, Tax, Trial & Grace
  defaultCurrency: string;
  defaultTaxRate: string;
  trialDurationDays: string;
  trialEligibility: string;
  gracePeriodDays: string;
  renewalReminderSchedule: string[];

  // 4. Payment Gateway (Secrets never exposed in UI)
  paymentGatewayProvider: string;
  paymentGatewayMode: 'Live' | 'Sandbox';
  paymentPublicKeyId: string;
  paymentSecretConfigured: boolean;
  paymentSecretMask: string;
  paymentConnectionStatus: ProviderConnectionStatus;
  paymentLastTestedAt: string;

  // 5. Email Provider (Secrets never exposed in UI)
  emailProvider: string;
  emailSenderAddress: string;
  emailRegionOrHost: string;
  emailSecretConfigured: boolean;
  emailSecretMask: string;
  emailConnectionStatus: ProviderConnectionStatus;
  emailLastTestedAt: string;

  // 6. WhatsApp Provider (Secrets never exposed in UI)
  whatsappProvider: string;
  whatsappPhoneNumberId: string;
  whatsappWabaId: string;
  whatsappSecretConfigured: boolean;
  whatsappSecretMask: string;
  whatsappConnectionStatus: ProviderConnectionStatus;
  whatsappLastTestedAt: string;

  // 7. Legal Links
  termsUrl: string;
  privacyUrl: string;

  // 8. Maintenance Mode
  maintenanceMode: boolean;
  maintenanceMessage: string;
}

export interface ConfigurationHistoryEntry {
  id: string;
  timestamp: string;
  performedBy: string;
  actionType: 'Settings Updated' | 'Provider Tested';
  section: string;
  summary: string;
  changes: string[];
}

export const CURRENCY_OPTIONS = [
  { label: 'INR (₹) — Indian Rupee', value: 'INR' },
  { label: 'USD ($) — US Dollar', value: 'USD' },
  { label: 'AED (د.إ) — UAE Dirham', value: 'AED' },
  { label: 'EUR (€) — Euro', value: 'EUR' },
];

export const TRIAL_ELIGIBILITY_OPTIONS = [
  { label: 'New GST-Verified Businesses Only', value: 'New GST-Verified Businesses Only' },
  { label: 'All New Signups (1 Trial / Domain)', value: 'All New Signups (1 Trial / Domain)' },
  { label: 'Invite-Only / Sales Assisted', value: 'Invite-Only / Sales Assisted' },
];

export const RENEWAL_REMINDER_OPTIONS = [
  '15 Days Before',
  '7 Days Before',
  '3 Days Before',
  '1 Day Before',
  'On Due Date',
  'Day 3 Overdue',
];

export const PAYMENT_GATEWAY_PROVIDERS = [
  { label: 'Razorpay', value: 'Razorpay' },
  { label: 'Cashfree Payments', value: 'Cashfree' },
  { label: 'PayU Enterprise', value: 'PayU' },
  { label: 'Stripe India', value: 'Stripe' },
];

export const EMAIL_PROVIDERS = [
  { label: 'Amazon SES', value: 'Amazon SES' },
  { label: 'SendGrid', value: 'SendGrid' },
  { label: 'Postmark', value: 'Postmark' },
  { label: 'Custom SMTP Relay', value: 'Custom SMTP' },
];

export const WHATSAPP_PROVIDERS = [
  { label: 'Meta WhatsApp Cloud API', value: 'Meta Cloud API' },
  { label: 'Gupshup Enterprise', value: 'Gupshup' },
  { label: 'Interakt Business', value: 'Interakt' },
  { label: 'Twilio WhatsApp', value: 'Twilio' },
];

export function getConnectionVariant(
  status: ProviderConnectionStatus
): StatusVariant {
  switch (status) {
    case 'Connected':
      return 'green';
    case 'Failed':
      return 'red';
    case 'Not Tested':
    default:
      return 'amber';
  }
}

export const INITIAL_PLATFORM_SETTINGS: PlatformSettingsState = {
  platformName: 'TexLoom',
  platformLogoName: 'texloom-brand-mark.svg',
  platformLogoUrl: '',

  supportEmail: 'support@texloom.in',
  supportPhone: '+91 98250 11223',

  defaultCurrency: 'INR',
  defaultTaxRate: '18',
  trialDurationDays: '14',
  trialEligibility: 'New GST-Verified Businesses Only',
  gracePeriodDays: '7',
  renewalReminderSchedule: ['7 Days Before', '3 Days Before', 'On Due Date'],

  paymentGatewayProvider: 'Razorpay',
  paymentGatewayMode: 'Live',
  paymentPublicKeyId: 'rzp_live_891204KLMN77',
  paymentSecretConfigured: true,
  paymentSecretMask: '••••••••••••84A2',
  paymentConnectionStatus: 'Connected',
  paymentLastTestedAt: '28 Nov 2026 · 03:45 PM',

  emailProvider: 'Amazon SES',
  emailSenderAddress: 'noreply@texloom.in',
  emailRegionOrHost: 'ap-south-1 (Mumbai)',
  emailSecretConfigured: true,
  emailSecretMask: '••••••••••••3F1C',
  emailConnectionStatus: 'Connected',
  emailLastTestedAt: '28 Nov 2026 · 03:48 PM',

  whatsappProvider: 'Meta Cloud API',
  whatsappPhoneNumberId: '104928371029384',
  whatsappWabaId: 'WABA-TXL-992104',
  whatsappSecretConfigured: true,
  whatsappSecretMask: '••••••••••••7D8E',
  whatsappConnectionStatus: 'Connected',
  whatsappLastTestedAt: '28 Nov 2026 · 03:50 PM',

  termsUrl: 'https://texloom.in/legal/terms-of-service',
  privacyUrl: 'https://texloom.in/legal/privacy-policy',

  maintenanceMode: false,
  maintenanceMessage:
    'Scheduled database index maintenance is active. Buyer digital catalogues remain online; admin & catalog edits will resume shortly.',
};

export const INITIAL_CONFIG_HISTORY: ConfigurationHistoryEntry[] = [
  {
    id: 'CFG-2026-0412',
    timestamp: '28 Nov 2026 · 03:50 PM',
    performedBy: 'Vikram Mehta (Super Admin)',
    actionType: 'Provider Tested',
    section: 'WhatsApp Provider',
    summary: 'Verified Meta Cloud API webhook & template dispatch health check',
    changes: ['Connection status confirmed as Connected (210ms latency)'],
  },
  {
    id: 'CFG-2026-0411',
    timestamp: '26 Nov 2026 · 11:15 AM',
    performedBy: 'Vikram Mehta (Super Admin)',
    actionType: 'Settings Updated',
    section: 'Billing & Renewal Policy',
    summary: 'Updated grace period and renewal reminder cadence',
    changes: [
      'gracePeriodDays changed from "5" to "7"',
      'renewalReminderSchedule updated to ["7 Days Before", "3 Days Before", "On Due Date"]',
    ],
  },
  {
    id: 'CFG-2026-0410',
    timestamp: '22 Nov 2026 · 05:20 PM',
    performedBy: 'Neha Kapoor (Billing Ops)',
    actionType: 'Settings Updated',
    section: 'Tax & Currency',
    summary: 'Confirmed finance-approved GST rate for Indian B2B textile SaaS',
    changes: [
      'defaultCurrency confirmed as "INR"',
      'defaultTaxRate changed from "12" to "18"',
    ],
  },
];
