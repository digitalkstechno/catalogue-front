import { StatusVariant } from '@/types';
import { DEFAULT_GRACE_AND_LOCK_POLICY } from './superAdminSubscriptionsData';

export type PaymentGateway =
  | 'Razorpay'
  | 'Cashfree'
  | 'PayU'
  | 'Manual / Offline Bank'
  | 'Cash Desk';

export type PaymentMethodType =
  | 'UPI'
  | 'Card'
  | 'Net Banking'
  | 'Wallet'
  | 'Bank Transfer'
  | 'Cash'
  | 'Other';

export type TransactionStatus =
  | 'Initiated'
  | 'Success'
  | 'Failed'
  | 'Pending'
  | 'Refunded'
  | 'Partially Refunded';

export interface GatewayCapability {
  name: PaymentGateway;
  isOnlineGateway: boolean;
  supportsRefund: boolean;
  refundPolicyNote: string;
}

export interface GatewayWebhookSnapshot {
  webhookVerified: boolean;
  sourceOfTruth: 'Verified Gateway Webhook' | 'Admin Offline Approval';
  eventType: string;
  webhookId: string;
  receivedAt: string;
  responseCode: string;
  responseMessage: string;
  maskedInstrumentLabel: string;
  rawSanitizedPayload: Record<string, string | number | boolean>;
}

export interface OfflinePaymentProof {
  proofFileName: string;
  proofReference: string;
  approvedBy: string;
  approvalCode: string;
  approvalNote: string;
}

export interface PaymentTransactionRecord {
  transactionId: string;
  clientId: string;
  clientName: string;
  clientCity: string;
  subscriptionId: string;
  invoiceNumber: string;
  gateway: PaymentGateway;
  gatewayRefId: string;
  amount: number;
  taxAmount: number;
  refundedAmount: number;
  paymentMethod: PaymentMethodType;
  paymentDate: string;
  status: TransactionStatus;
  failureOrRefundReason: string;
  isOfflineManual: boolean;
  offlineProof?: OfflinePaymentProof;
  gatewayResponse: GatewayWebhookSnapshot;
}

export const GATEWAY_LIST: PaymentGateway[] = [
  'Razorpay',
  'Cashfree',
  'PayU',
  'Manual / Offline Bank',
  'Cash Desk',
];

export const PAYMENT_METHOD_LIST: PaymentMethodType[] = [
  'UPI',
  'Card',
  'Net Banking',
  'Wallet',
  'Bank Transfer',
  'Cash',
  'Other',
];

export const OFFLINE_PAYMENT_METHODS: PaymentMethodType[] = [
  'Bank Transfer',
  'Cash',
  'UPI',
  'Other',
];

export const TRANSACTION_STATUS_LIST: TransactionStatus[] = [
  'Initiated',
  'Success',
  'Failed',
  'Pending',
  'Refunded',
  'Partially Refunded',
];

export const GATEWAY_CAPABILITIES: Record<PaymentGateway, GatewayCapability> = {
  Razorpay: {
    name: 'Razorpay',
    isOnlineGateway: true,
    supportsRefund: true,
    refundPolicyNote: 'Supports instant & partial API refunds within 180 days.',
  },
  Cashfree: {
    name: 'Cashfree',
    isOnlineGateway: true,
    supportsRefund: true,
    refundPolicyNote: 'Supports full & partial refunds via Cashfree Refunds API.',
  },
  PayU: {
    name: 'PayU',
    isOnlineGateway: true,
    supportsRefund: true,
    refundPolicyNote: 'Supports standard 5-7 day bank refund reversal.',
  },
  'Manual / Offline Bank': {
    name: 'Manual / Offline Bank',
    isOnlineGateway: false,
    supportsRefund: true,
    refundPolicyNote: 'Manual NEFT/RTGS credit reversal permitted with approval.',
  },
  'Cash Desk': {
    name: 'Cash Desk',
    isOnlineGateway: false,
    supportsRefund: false,
    refundPolicyNote: 'Cash transactions require physical voucher adjustment; online refund disabled.',
  },
};

/**
 * Extracts GST tax component from gross INR amount using configured GST rate (18%).
 */
export function calculateTaxFromGrossInr(
  grossAmount: number,
  gstRatePercent = DEFAULT_GRACE_AND_LOCK_POLICY.gstRatePercent
): number {
  const safeGross = Math.max(0, Number.isFinite(grossAmount) ? grossAmount : 0);
  if (safeGross === 0) return 0;
  const taxable = Math.round(safeGross / (1 + gstRatePercent / 100));
  return Math.max(0, safeGross - taxable);
}

export function getTransactionStatusVariant(status: TransactionStatus): StatusVariant {
  switch (status) {
    case 'Success':
      return 'green';
    case 'Initiated':
      return 'blue';
    case 'Pending':
    case 'Partially Refunded':
      return 'amber';
    case 'Failed':
      return 'red';
    case 'Refunded':
      return 'slate';
    default:
      return 'blue';
  }
}

export function canInitiateRefund(txn: PaymentTransactionRecord): {
  allowed: boolean;
  reason?: string;
} {
  const cap = GATEWAY_CAPABILITIES[txn.gateway];
  if (!cap?.supportsRefund) {
    return {
      allowed: false,
      reason: cap?.refundPolicyNote || 'Gateway policy does not support refunds.',
    };
  }
  if (txn.status !== 'Success' && txn.status !== 'Partially Refunded') {
    return {
      allowed: false,
      reason: `Refunds are only allowed for Success or Partially Refunded transactions (current: ${txn.status}).`,
    };
  }
  if (txn.amount - txn.refundedAmount <= 0) {
    return {
      allowed: false,
      reason: 'Full gross amount has already been refunded.',
    };
  }
  return { allowed: true };
}

export function downloadTransactionReceipt(txn: PaymentTransactionRecord): void {
  const taxable = Math.max(0, txn.amount - txn.taxAmount);
  const receiptText = [
    '====================================================',
    '           TEXLOOM SAAS - PAYMENT RECEIPT           ',
    '====================================================',
    `Transaction ID     : ${txn.transactionId}`,
    `Invoice Number     : ${txn.invoiceNumber || 'N/A'}`,
    `Subscription ID    : ${txn.subscriptionId}`,
    `Client             : ${txn.clientName} (${txn.clientId})`,
    `Payment Date       : ${txn.paymentDate}`,
    `Status             : ${txn.status}`,
    '----------------------------------------------------',
    `Gateway            : ${txn.gateway}`,
    `Gateway / Ref ID   : ${txn.gatewayRefId || 'N/A'}`,
    `Payment Method     : ${txn.paymentMethod} (${txn.gatewayResponse.maskedInstrumentLabel})`,
    `Source of Truth    : ${txn.gatewayResponse.sourceOfTruth}`,
    '----------------------------------------------------',
    `Taxable Base       : INR ${taxable.toLocaleString('en-IN')}`,
    `GST Component (18%): INR ${txn.taxAmount.toLocaleString('en-IN')}`,
    `Gross Amount Paid  : INR ${txn.amount.toLocaleString('en-IN')}`,
    txn.refundedAmount > 0
      ? `Refunded Amount    : INR ${txn.refundedAmount.toLocaleString('en-IN')}`
      : null,
    txn.failureOrRefundReason
      ? `Notes / Reason     : ${txn.failureOrRefundReason}`
      : null,
    '====================================================',
    'Note: Card PAN/CVV and payment credentials are never stored.',
  ]
    .filter(Boolean)
    .join('\n');

  const blob = new Blob([receiptText], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Receipt-${txn.transactionId}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export const INITIAL_PAYMENT_TRANSACTIONS: PaymentTransactionRecord[] = [
  {
    transactionId: 'TXN-2026-0411',
    clientId: 'TEN-101',
    clientName: 'Shree Laxmi Weaves',
    clientCity: 'Surat, GJ',
    subscriptionId: 'SUB-2026-0141',
    invoiceNumber: 'INV-2026-8841',
    gateway: 'Razorpay',
    gatewayRefId: 'order_P91aK2 · RZP_PAY_Q981244A',
    amount: 165659,
    taxAmount: 25270,
    refundedAmount: 0,
    paymentMethod: 'Card',
    paymentDate: '2026-01-15 11:20:08 IST',
    status: 'Success',
    failureOrRefundReason: '',
    isOfflineManual: false,
    gatewayResponse: {
      webhookVerified: true,
      sourceOfTruth: 'Verified Gateway Webhook',
      eventType: 'payment.captured',
      webhookId: 'whk_rzp_88120931',
      receivedAt: '2026-01-15 11:20:09 IST',
      responseCode: '200_CAPTURED',
      responseMessage: 'Payment authorized and captured via HMAC-SHA256 verified webhook.',
      maskedInstrumentLabel: 'Corporate Visa •••• 4242',
      rawSanitizedPayload: {
        event: 'payment.captured',
        order_id: 'order_P91aK2',
        payment_id: 'RZP_PAY_Q981244A',
        amount_inr: 165659,
        method: 'card',
        card_last4: '4242',
        card_network: 'Visa',
        hmac_verified: true,
      },
    },
  },
  {
    transactionId: 'TXN-2026-0412',
    clientId: 'TEN-105',
    clientName: 'Navrang Textile Mills',
    clientCity: 'Bhiwandi, MH',
    subscriptionId: 'SUB-2026-0145',
    invoiceNumber: 'INV-2026-8410',
    gateway: 'Manual / Offline Bank',
    gatewayRefId: 'NEFT_HDFC_552100',
    amount: 50000,
    taxAmount: 7627,
    refundedAmount: 0,
    paymentMethod: 'Bank Transfer',
    paymentDate: '2026-08-02 10:15:00 IST',
    status: 'Success',
    failureOrRefundReason: '',
    isOfflineManual: true,
    offlineProof: {
      proofFileName: 'hdfc-neft-advice-552100.pdf',
      proofReference: 'NEFT_HDFC_552100 (Tranche 1)',
      approvedBy: 'Vikram Mehta (Super Admin)',
      approvalCode: 'FIN-OFFLINE-2026-19',
      approvalNote: 'Matched HDFC corporate statement entry dated 02 Aug 2026.',
    },
    gatewayResponse: {
      webhookVerified: false,
      sourceOfTruth: 'Admin Offline Approval',
      eventType: 'offline.reconciled',
      webhookId: 'manual_fin_2026_19',
      receivedAt: '2026-08-02 10:15:00 IST',
      responseCode: 'MANUAL_APPROVED',
      responseMessage: 'Verified offline NEFT credit approved with bank advice proof.',
      maskedInstrumentLabel: 'HDFC Corporate A/C •••• 9182',
      rawSanitizedPayload: {
        reconciliation_mode: 'offline_bank_transfer',
        utr_reference: 'NEFT_HDFC_552100',
        amount_inr: 50000,
        approved_by: 'Vikram Mehta (Super Admin)',
        approval_code: 'FIN-OFFLINE-2026-19',
      },
    },
  },
  {
    transactionId: 'TXN-2026-0413',
    clientId: 'TEN-103',
    clientName: 'Kashi Banarasi House',
    clientCity: 'Varanasi, UP',
    subscriptionId: 'SUB-2026-0143',
    invoiceNumber: 'INV-2026-9304',
    gateway: 'Razorpay',
    gatewayRefId: 'order_K9031 · RZP_ERR_INSUFFICIENT_902',
    amount: 1769,
    taxAmount: 270,
    refundedAmount: 0,
    paymentMethod: 'UPI',
    paymentDate: '2026-11-22 09:00:14 IST',
    status: 'Failed',
    failureOrRefundReason:
      'BAD_REQUEST_ERROR: UPI collect request declined due to insufficient funds in customer bank account.',
    isOfflineManual: false,
    gatewayResponse: {
      webhookVerified: true,
      sourceOfTruth: 'Verified Gateway Webhook',
      eventType: 'payment.failed',
      webhookId: 'whk_rzp_99104210',
      receivedAt: '2026-11-22 09:00:15 IST',
      responseCode: 'ERR_INSUFFICIENT_FUNDS',
      responseMessage: 'Customer bank returned U30 / Insufficient funds via UPI Collect.',
      maskedInstrumentLabel: 'kashi***@okaxis',
      rawSanitizedPayload: {
        event: 'payment.failed',
        order_id: 'order_K9031',
        error_code: 'BAD_REQUEST_ERROR',
        error_reason: 'insufficient_funds',
        method: 'upi',
        hmac_verified: true,
      },
    },
  },
  {
    transactionId: 'TXN-2026-0414',
    clientId: 'TEN-102',
    clientName: 'Surat Silk Emporium',
    clientCity: 'Surat, GJ',
    subscriptionId: 'SUB-2026-0142',
    invoiceNumber: 'INV-2026-9120',
    gateway: 'Cashfree',
    gatewayRefId: 'cf_order_7741298',
    amount: 17696,
    taxAmount: 2699,
    refundedAmount: 0,
    paymentMethod: 'Net Banking',
    paymentDate: '2026-11-27 16:40:22 IST',
    status: 'Pending',
    failureOrRefundReason: '',
    isOfflineManual: false,
    gatewayResponse: {
      webhookVerified: true,
      sourceOfTruth: 'Verified Gateway Webhook',
      eventType: 'ORDER_PENDING',
      webhookId: 'whk_cf_660192',
      receivedAt: '2026-11-27 16:40:23 IST',
      responseCode: 'PENDING_BANK_SETTLEMENT',
      responseMessage: 'NetBanking authorization initiated; awaiting final clearing webhook from ICICI Corporate.',
      maskedInstrumentLabel: 'ICICI Corporate NetBanking',
      rawSanitizedPayload: {
        event: 'ORDER_PENDING',
        cf_order_id: 'cf_order_7741298',
        amount_inr: 17696,
        bank: 'ICICI Corporate',
        signature_verified: true,
      },
    },
  },
  {
    transactionId: 'TXN-2026-0415',
    clientId: 'TEN-107',
    clientName: 'Ratanpur Looms Pvt Ltd',
    clientCity: 'Ichalkaranji, MH',
    subscriptionId: 'SUB-2026-0147',
    invoiceNumber: 'INV-2026-8512',
    gateway: 'PayU',
    gatewayRefId: 'payu_tx_519204 · RFND_9081223',
    amount: 5899,
    taxAmount: 900,
    refundedAmount: 5899,
    paymentMethod: 'Wallet',
    paymentDate: '2026-09-18 12:10:00 IST',
    status: 'Refunded',
    failureOrRefundReason:
      'Consolidated buyer operations under parent holding company; full refund issued via PayU API.',
    isOfflineManual: false,
    gatewayResponse: {
      webhookVerified: true,
      sourceOfTruth: 'Verified Gateway Webhook',
      eventType: 'refund.processed',
      webhookId: 'whk_payu_401928',
      receivedAt: '2026-09-18 12:11:02 IST',
      responseCode: 'REFUND_SETTLED',
      responseMessage: 'Full refund RFND_9081223 settled to original wallet instrument.',
      maskedInstrumentLabel: 'Paytm Wallet •••• 7821',
      rawSanitizedPayload: {
        event: 'refund.processed',
        mihpayid: 'payu_tx_519204',
        refund_ref: 'RFND_9081223',
        refund_amount_inr: 5899,
        status: 'refunded',
      },
    },
  },
  {
    transactionId: 'TXN-2026-0416',
    clientId: 'TEN-104',
    clientName: 'Narmada Cotton Corp',
    clientCity: 'Ahmedabad, GJ',
    subscriptionId: 'SUB-2026-0144',
    invoiceNumber: 'INV-2026-9411',
    gateway: 'Razorpay',
    gatewayRefId: 'order_N88109',
    amount: 31853,
    taxAmount: 4859,
    refundedAmount: 0,
    paymentMethod: 'UPI',
    paymentDate: '2026-11-28 11:05:44 IST',
    status: 'Initiated',
    failureOrRefundReason: '',
    isOfflineManual: false,
    gatewayResponse: {
      webhookVerified: true,
      sourceOfTruth: 'Verified Gateway Webhook',
      eventType: 'order.created',
      webhookId: 'whk_rzp_99510012',
      receivedAt: '2026-11-28 11:05:45 IST',
      responseCode: '100_INITIATED',
      responseMessage: 'Checkout link generated; waiting for customer UPI intent completion webhook.',
      maskedInstrumentLabel: 'UPI Intent (Pending)',
      rawSanitizedPayload: {
        event: 'order.created',
        order_id: 'order_N88109',
        amount_inr: 31853,
        status: 'created',
      },
    },
  },
  {
    transactionId: 'TXN-2026-0417',
    clientId: 'TEN-106',
    clientName: 'Meera Handloom Co.',
    clientCity: 'Jaipur, RJ',
    subscriptionId: 'SUB-2026-0146',
    invoiceNumber: 'INV-2026-8892',
    gateway: 'Cash Desk',
    gatewayRefId: 'CASH-VOUCH-2026-11',
    amount: 1769,
    taxAmount: 270,
    refundedAmount: 0,
    paymentMethod: 'Cash',
    paymentDate: '2026-10-10 15:22:10 IST',
    status: 'Success',
    failureOrRefundReason: '',
    isOfflineManual: true,
    offlineProof: {
      proofFileName: 'jaipur-expo-cash-slip-11.jpg',
      proofReference: 'CASH-VOUCH-2026-11',
      approvedBy: 'Neha Kapoor (Billing Ops)',
      approvalCode: 'CASH-APR-2026-03',
      approvalNote: 'Collected at Jaipur Textile Expo booth with signed receipt.',
    },
    gatewayResponse: {
      webhookVerified: false,
      sourceOfTruth: 'Admin Offline Approval',
      eventType: 'offline.cash_recorded',
      webhookId: 'manual_cash_2026_03',
      receivedAt: '2026-10-10 15:22:10 IST',
      responseCode: 'CASH_VERIFIED',
      responseMessage: 'Offline cash payment recorded with booth receipt proof and billing approval.',
      maskedInstrumentLabel: 'Cash Receipt #11',
      rawSanitizedPayload: {
        reconciliation_mode: 'cash_desk',
        voucher: 'CASH-VOUCH-2026-11',
        amount_inr: 1769,
        approved_by: 'Neha Kapoor (Billing Ops)',
      },
    },
  },
];
