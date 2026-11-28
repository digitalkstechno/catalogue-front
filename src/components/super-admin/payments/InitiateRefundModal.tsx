'use client';

import React, { useState } from 'react';
import { X, RotateCcw, ShieldAlert } from 'lucide-react';
import { InputField, TextareaField } from '@/components/FormControls';
import {
  GATEWAY_CAPABILITIES,
  PaymentTransactionRecord,
  canInitiateRefund,
} from '@/lib/superAdminPaymentsData';
import { formatCurrencyINR } from '@/lib/sampleData';

interface InitiateRefundModalProps {
  isOpen: boolean;
  transaction: PaymentTransactionRecord | null;
  currentAdminName: string;
  onClose: () => void;
  onConfirmRefund: (updated: PaymentTransactionRecord) => void;
}

export default function InitiateRefundModal({
  isOpen,
  transaction,
  currentAdminName,
  onClose,
  onConfirmRefund,
}: InitiateRefundModalProps) {
  const maxRefundable = transaction
    ? Math.max(0, transaction.amount - transaction.refundedAmount)
    : 0;

  const [refundType, setRefundType] = useState<'full' | 'partial'>('full');
  const [refundAmountStr, setRefundAmountStr] = useState(String(maxRefundable));
  const [refundReason, setRefundReason] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (!isOpen || !transaction) return null;

  const eligibility = canInitiateRefund(transaction);
  const gatewayCap = GATEWAY_CAPABILITIES[transaction.gateway];

  const handleConfirm = () => {
    if (!eligibility.allowed) return;

    const nextErrors: Record<string, string> = {};
    const parsedAmount =
      refundType === 'full' ? maxRefundable : Number(refundAmountStr) || 0;

    if (parsedAmount <= 0 || parsedAmount > maxRefundable) {
      nextErrors.refundAmount = `Refund amount must be between ₹1 and ${formatCurrencyINR(maxRefundable)}.`;
    }
    if (!refundReason.trim()) {
      nextErrors.refundReason =
        'Failure / Refund Reason is mandatory for gateway & audit compliance.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const totalRefunded = transaction.refundedAmount + parsedAmount;
    const nextStatus =
      totalRefunded >= transaction.amount ? 'Refunded' : 'Partially Refunded';
    const nowStamp =
      new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
    const refundRef = `RFND_${Math.floor(1000000 + Math.random() * 8999999)}`;

    const updated: PaymentTransactionRecord = {
      ...transaction,
      refundedAmount: totalRefunded,
      status: nextStatus,
      failureOrRefundReason: refundReason.trim(),
      gatewayRefId: `${transaction.gatewayRefId} · ${refundRef}`,
      gatewayResponse: {
        ...transaction.gatewayResponse,
        eventType:
          nextStatus === 'Refunded'
            ? 'refund.processed'
            : 'refund.partial_processed',
        receivedAt: nowStamp,
        responseCode:
          nextStatus === 'Refunded' ? 'REFUND_SETTLED' : 'PARTIAL_REFUND_SETTLED',
        responseMessage: `${nextStatus} (${formatCurrencyINR(parsedAmount)}) initiated by ${currentAdminName}. ${refundReason.trim()}`,
        rawSanitizedPayload: {
          ...transaction.gatewayResponse.rawSanitizedPayload,
          refund_ref: refundRef,
          refund_amount_inr: parsedAmount,
          cumulative_refund_inr: totalRefunded,
          status: nextStatus,
          initiated_by: currentAdminName,
        },
      },
    };

    onConfirmRefund(updated);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white rounded-2xl shadow-xl border border-[#E2E1EC] p-6 max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#E2E1EC]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#FFF1F2] text-[#BE123C] flex items-center justify-center shrink-0">
              <RotateCcw className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#100E26]">
                Initiate Refund
              </h3>
              <p className="text-xs text-[#5A586E]">
                {transaction.transactionId} · {transaction.clientName} ({transaction.gateway})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-[#9493A8] hover:text-[#100E26] hover:bg-[#F7F7FB] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="py-5 space-y-4">
          {/* Gateway & Policy Support Check */}
          <div
            className={`rounded-xl p-3.5 border text-xs flex items-start gap-2.5 ${
              eligibility.allowed
                ? 'bg-[#F7F7FB] border-[#E2E1EC] text-[#100E26]'
                : 'bg-[#FFF1F2] border-[#FECDD3] text-[#BE123C]'
            }`}
          >
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-semibold">
                Gateway Policy ({transaction.gateway}):
              </p>
              <p className="leading-relaxed">
                {eligibility.allowed
                  ? gatewayCap.refundPolicyNote
                  : eligibility.reason}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 bg-[#F7F7FB] border border-[#E2E1EC] rounded-xl p-3.5 text-xs">
            <div>
              <p className="text-[#5A586E]">Gross Amount</p>
              <p className="font-bold text-[#100E26] font-tabular mt-0.5">
                {formatCurrencyINR(transaction.amount)}
              </p>
            </div>
            <div>
              <p className="text-[#5A586E]">Already Refunded</p>
              <p className="font-bold text-[#100E26] font-tabular mt-0.5">
                {formatCurrencyINR(transaction.refundedAmount)}
              </p>
            </div>
            <div>
              <p className="text-[#5A586E]">Max Refundable</p>
              <p className="font-bold text-[#4E45D5] font-tabular mt-0.5">
                {formatCurrencyINR(maxRefundable)}
              </p>
            </div>
          </div>

          {eligibility.allowed && (
            <>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setRefundType('full');
                    setRefundAmountStr(String(maxRefundable));
                    setErrors((prev) => ({ ...prev, refundAmount: '' }));
                  }}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                    refundType === 'full'
                      ? 'bg-[#EEF2FF] border-[#C7D2FE] text-[#4338CA]'
                      : 'bg-white border-[#E2E1EC] text-[#5A586E]'
                  }`}
                >
                  Full Refund ({formatCurrencyINR(maxRefundable)})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRefundType('partial');
                    setRefundAmountStr(String(Math.round(maxRefundable / 2)));
                  }}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                    refundType === 'partial'
                      ? 'bg-[#EEF2FF] border-[#C7D2FE] text-[#4338CA]'
                      : 'bg-white border-[#E2E1EC] text-[#5A586E]'
                  }`}
                >
                  Partial Refund
                </button>
              </div>

              {refundType === 'partial' && (
                <InputField
                  label="Partial Refund Amount (₹)"
                  type="number"
                  min={1}
                  max={maxRefundable}
                  required
                  value={refundAmountStr}
                  onChange={(e) => {
                    setRefundAmountStr(e.target.value);
                    setErrors((prev) => ({ ...prev, refundAmount: '' }));
                  }}
                  error={errors.refundAmount}
                />
              )}

              <TextareaField
                label="Failure / Refund Reason"
                required
                rows={3}
                placeholder="State refund reason and customer/gateway context..."
                value={refundReason}
                onChange={(e) => {
                  setRefundReason(e.target.value);
                  setErrors((prev) => ({ ...prev, refundReason: '' }));
                }}
                error={errors.refundReason}
              />
            </>
          )}
        </div>

        <div className="pt-4 border-t border-[#E2E1EC] flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="h-10 px-4 rounded-xl border border-[#E2E1EC] bg-white hover:bg-[#F7F7FB] text-xs font-semibold text-[#100E26] transition-colors"
          >
            Close
          </button>
          {eligibility.allowed && (
            <button
              type="button"
              onClick={handleConfirm}
              className="h-10 px-4 rounded-xl bg-[#E11D48] hover:bg-[#BE123C] text-white text-xs font-semibold transition-colors"
            >
              Confirm Refund
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
