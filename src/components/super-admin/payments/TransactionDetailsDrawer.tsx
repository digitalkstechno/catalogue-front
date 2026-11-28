'use client';

import React, { useState } from 'react';
import {
  Download,
  RotateCcw,
  ShieldCheck,
  FileText,
  Webhook,
  Lock,
} from 'lucide-react';
import CommonDrawer from '@/components/CommonDrawer';
import StatusBadge from '@/components/StatusBadge';
import {
  PaymentTransactionRecord,
  canInitiateRefund,
  getTransactionStatusVariant,
} from '@/lib/superAdminPaymentsData';
import { formatCurrencyINR } from '@/lib/sampleData';

interface TransactionDetailsDrawerProps {
  transaction: PaymentTransactionRecord | null;
  initialTab?: 'details' | 'gateway';
  onClose: () => void;
  onDownloadReceipt: (txn: PaymentTransactionRecord) => void;
  onInitiateRefund: (txn: PaymentTransactionRecord) => void;
}

export default function TransactionDetailsDrawer({
  transaction,
  initialTab = 'details',
  onClose,
  onDownloadReceipt,
  onInitiateRefund,
}: TransactionDetailsDrawerProps) {
  const [activeTab, setActiveTab] = useState<'details' | 'gateway'>(initialTab);

  if (!transaction) return null;

  const refundCheck = canInitiateRefund(transaction);
  const taxableAmount = Math.max(0, transaction.amount - transaction.taxAmount);

  return (
    <CommonDrawer
      isOpen={Boolean(transaction)}
      onClose={onClose}
      title={`${transaction.transactionId} — ${transaction.clientName}`}
      description={`${transaction.subscriptionId} · Invoice ${transaction.invoiceNumber || 'N/A'} · ${transaction.paymentDate}`}
      width="2xl"
      footerActions={
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge
            label={transaction.status}
            variant={getTransactionStatusVariant(transaction.status)}
            size="sm"
          />
          <StatusBadge
            label={transaction.gatewayResponse.sourceOfTruth}
            variant={transaction.gatewayResponse.webhookVerified ? 'blue' : 'slate'}
            size="sm"
            showDot={false}
          />
        </div>
      }
    >
      <div className="space-y-5">
        {/* Quick Action Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 bg-[#F7F7FB] border border-[#E2E1EC] rounded-xl p-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onDownloadReceipt(transaction)}
              className="h-8 px-3 rounded-lg border border-[#E2E1EC] bg-white hover:bg-[#EEF2FF] text-xs font-semibold text-[#100E26] inline-flex items-center gap-1.5 transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-[#4E45D5]" />
              Download Receipt
            </button>

            <button
              type="button"
              disabled={!refundCheck.allowed}
              title={
                refundCheck.allowed
                  ? 'Initiate full or partial refund'
                  : refundCheck.reason
              }
              onClick={() => onInitiateRefund(transaction)}
              className={`h-8 px-3 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                refundCheck.allowed
                  ? 'border-[#FECDD3] bg-[#FFF1F2] hover:bg-[#FFE4E6] text-[#BE123C]'
                  : 'border-[#E2E1EC] bg-white text-[#9493A8] cursor-not-allowed'
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Initiate Refund
            </button>
          </div>

          {!refundCheck.allowed && refundCheck.reason && (
            <p className="text-[11px] text-[#5A586E]">{refundCheck.reason}</p>
          )}
        </div>

        {/* Navigation Tabs */}
        <div
          role="tablist"
          aria-label="Transaction details tabs"
          className="inline-flex items-center bg-[#F7F7FB] border border-[#E2E1EC] rounded-xl p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'details'}
            onClick={() => setActiveTab('details')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
              activeTab === 'details'
                ? 'bg-white text-[#100E26] shadow-xs'
                : 'text-[#5A586E] hover:text-[#100E26]'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            Transaction Fields
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'gateway'}
            onClick={() => setActiveTab('gateway')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
              activeTab === 'gateway'
                ? 'bg-white text-[#100E26] shadow-xs'
                : 'text-[#5A586E] hover:text-[#100E26]'
            }`}
          >
            <Webhook className="w-3.5 h-3.5" />
            Gateway Response & Webhook
          </button>
        </div>

        {/* Tab 1: Complete 12-Field Spec View */}
        {activeTab === 'details' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <DetailCell
                label="Transaction ID"
                value={transaction.transactionId}
                mono
              />
              <DetailCell
                label="Client"
                value={`${transaction.clientName} (${transaction.clientId})`}
              />
              <DetailCell
                label="Subscription ID"
                value={transaction.subscriptionId}
                mono
              />
              <DetailCell
                label="Invoice Number"
                value={transaction.invoiceNumber || 'Not linked'}
                mono
              />
              <DetailCell label="Gateway" value={transaction.gateway} />
              <DetailCell
                label="Gateway Order / Payment ID"
                value={transaction.gatewayRefId || '—'}
                mono
              />
              <DetailCell
                label="Payment Method"
                value={`${transaction.paymentMethod} (${transaction.gatewayResponse.maskedInstrumentLabel})`}
              />
              <DetailCell
                label="Payment Date"
                value={transaction.paymentDate}
                mono
              />
              <DetailCell label="Status" value={transaction.status} />
            </div>

            {/* Financial Breakdown */}
            <div className="border border-[#E2E1EC] rounded-xl p-4 bg-[#F7F7FB] grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <p className="text-[11px] text-[#5A586E]">Taxable Base</p>
                <p className="text-sm font-bold text-[#100E26] font-tabular mt-0.5">
                  {formatCurrencyINR(taxableAmount)}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#5A586E]">
                  Tax Amount (System)
                </p>
                <p className="text-sm font-bold text-[#100E26] font-tabular mt-0.5">
                  {formatCurrencyINR(transaction.taxAmount)}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#5A586E]">Amount (Gross INR)</p>
                <p className="text-base font-bold text-[#4E45D5] font-tabular mt-0.5">
                  {formatCurrencyINR(transaction.amount)}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#5A586E]">Refunded</p>
                <p className="text-sm font-bold text-[#100E26] font-tabular mt-0.5">
                  {formatCurrencyINR(transaction.refundedAmount)}
                </p>
              </div>
            </div>

            {/* Conditional Failure / Refund Reason */}
            <div className="border border-[#E2E1EC] rounded-xl p-4 bg-white">
              <p className="text-[11px] font-semibold text-[#5A586E]">
                Failure / Refund Reason
              </p>
              <p className="text-xs text-[#100E26] mt-1 leading-relaxed">
                {transaction.failureOrRefundReason ||
                  'No failure or refund reason recorded.'}
              </p>
            </div>

            {/* Offline Proof & Approval Details */}
            {transaction.isOfflineManual && transaction.offlineProof && (
              <div className="border border-[#C7D2FE] rounded-xl p-4 bg-[#EEF2FF]/40 space-y-2">
                <p className="text-xs font-bold text-[#100E26] flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#4338CA]" />
                  Offline Payment Proof & Approval Audit
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <p className="text-[#5A586E]">
                    Proof File:{' '}
                    <span className="font-semibold text-[#100E26]">
                      {transaction.offlineProof.proofFileName}
                    </span>
                  </p>
                  <p className="text-[#5A586E]">
                    Approval Code:{' '}
                    <span className="font-semibold text-[#100E26] font-tabular">
                      {transaction.offlineProof.approvalCode}
                    </span>
                  </p>
                  <p className="text-[#5A586E]">
                    Approved By:{' '}
                    <span className="font-semibold text-[#100E26]">
                      {transaction.offlineProof.approvedBy}
                    </span>
                  </p>
                  <p className="text-[#5A586E]">
                    Reference:{' '}
                    <span className="font-semibold text-[#100E26] font-tabular">
                      {transaction.offlineProof.proofReference}
                    </span>
                  </p>
                </div>
                <p className="text-xs text-[#100E26] pt-1">
                  <strong>Note:</strong> {transaction.offlineProof.approvalNote}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Gateway Response & Webhook Source of Truth */}
        {activeTab === 'gateway' && (
          <div className="space-y-4">
            <div className="border border-[#E2E1EC] rounded-xl p-4 bg-[#F7F7FB] space-y-2 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-[#100E26]">
                  Event: {transaction.gatewayResponse.eventType}
                </span>
                <span className="text-[11px] font-semibold text-[#4338CA] font-tabular">
                  Webhook ID: {transaction.gatewayResponse.webhookId}
                </span>
              </div>
              <p className="text-[#100E26]">
                <strong>Response Code:</strong>{' '}
                {transaction.gatewayResponse.responseCode}
              </p>
              <p className="text-[#5A586E] leading-relaxed">
                {transaction.gatewayResponse.responseMessage}
              </p>
              <p className="text-[11px] text-[#5A586E] font-tabular">
                Received / Verified At: {transaction.gatewayResponse.receivedAt}
              </p>
            </div>

            <div className="border border-[#E2E1EC] rounded-xl overflow-hidden">
              <div className="px-4 py-2.5 bg-[#F7F7FB] border-b border-[#E2E1EC] flex items-center justify-between text-xs">
                <span className="font-bold text-[#100E26]">
                  Sanitized Gateway Payload (PCI-Safe)
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] text-[#047857] font-semibold">
                  <Lock className="w-3 h-3" />
                  No PAN / CVV Stored
                </span>
              </div>
              <pre className="p-4 text-xs text-[#100E26] bg-white overflow-x-auto font-mono leading-relaxed">
                {JSON.stringify(
                  transaction.gatewayResponse.rawSanitizedPayload,
                  null,
                  2
                )}
              </pre>
            </div>
          </div>
        )}
      </div>
    </CommonDrawer>
  );
}

function DetailCell({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="border border-[#E2E1EC] rounded-xl p-3 bg-white">
      <p className="text-[11px] font-semibold text-[#5A586E]">{label}</p>
      <p
        className={`text-xs font-semibold text-[#100E26] mt-1 break-words ${
          mono ? 'font-tabular' : ''
        }`}
      >
        {value}
      </p>
    </div>
  );
}
