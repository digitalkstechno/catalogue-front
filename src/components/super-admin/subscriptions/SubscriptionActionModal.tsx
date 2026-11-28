'use client';

import React, { useMemo, useState } from 'react';
import { X, AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';
import {
  InputField,
  SearchableSelect,
  TextareaField,
} from '@/components/FormControls';
import {
  BILLING_CYCLES,
  BillingCycle,
  DEFAULT_GRACE_AND_LOCK_POLICY,
  DiscountType,
  PLAN_CATALOG_LIST,
  PaymentSettlementMode,
  PaymentStatus,
  SubscriptionRecord,
  CYCLE_MONTH_MULTIPLIER,
  calculateSubscriptionAmounts,
  requiresDiscountApproval,
  suggestEndDate,
} from '@/lib/superAdminSubscriptionsData';
import { formatCurrencyINR } from '@/lib/sampleData';

export type SubscriptionActionKind =
  | 'renew'
  | 'change_plan'
  | 'extend'
  | 'discount'
  | 'toggle_pause'
  | 'cancel'
  | 'record_payment';

interface SubscriptionActionModalProps {
  isOpen: boolean;
  actionKind: SubscriptionActionKind | null;
  subscription: SubscriptionRecord | null;
  currentAdminName: string;
  onClose: () => void;
  onSubmit: (
    updated: SubscriptionRecord,
    actionTitle: string,
    toastMessage: string
  ) => void;
}

const DISCOUNT_OPTIONS: { label: string; value: DiscountType }[] = [
  { label: 'No Discount', value: 'None' },
  { label: 'Fixed Amount (₹)', value: 'Fixed' },
  { label: 'Percentage (%)', value: 'Percentage' },
];

export default function SubscriptionActionModal({
  isOpen,
  actionKind,
  subscription,
  currentAdminName,
  onClose,
  onSubmit,
}: SubscriptionActionModalProps) {
  const [renewCycle, setRenewCycle] = useState<BillingCycle>(
    subscription?.billingCycle ?? 'Monthly'
  );
  const [renewSettlement, setRenewSettlement] =
    useState<PaymentSettlementMode>('pending_invoice');
  const [renewPaymentRef, setRenewPaymentRef] = useState('');

  const [nextPlanId, setNextPlanId] = useState(
    subscription?.planId ?? PLAN_CATALOG_LIST[2].id
  );
  const [nextCycle, setNextCycle] = useState<BillingCycle>(
    subscription?.billingCycle ?? 'Monthly'
  );

  const [extendDate, setExtendDate] = useState(subscription?.endDate ?? '');

  const [discountType, setDiscountType] = useState<DiscountType>(
    subscription?.discountType ?? 'None'
  );
  const [discountValueStr, setDiscountValueStr] = useState(
    String(subscription?.discountValue ?? 0)
  );
  const [discountApprovalRef, setDiscountApprovalRef] = useState(
    subscription?.discountApprovalRef ?? ''
  );

  const [paymentSettlement, setPaymentSettlement] =
    useState<PaymentSettlementMode>('verified_payment');
  const [paymentStatusChoice, setPaymentStatusChoice] =
    useState<PaymentStatus>('Paid');
  const [paymentRefInput, setPaymentRefInput] = useState('');

  const [disableAutoRenewOnCancel, setDisableAutoRenewOnCancel] =
    useState(true);
  const [cancellationReason, setCancellationReason] = useState('');
  const [overrideReason, setOverrideReason] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Sync defaults whenever target subscription or action changes via key on parent or lazy check
  const activeSubId = subscription?.id ?? '';

  const previewPlanCalc = useMemo(() => {
    if (!subscription) return null;
    if (actionKind === 'change_plan') {
      const plan = PLAN_CATALOG_LIST.find((p) => p.id === nextPlanId);
      const base =
        (plan?.monthlyPrice ?? 0) * (CYCLE_MONTH_MULTIPLIER[nextCycle] || 1);
      return {
        base,
        ...calculateSubscriptionAmounts(
          base,
          subscription.discountType,
          subscription.discountValue
        ),
      };
    }
    if (actionKind === 'discount') {
      const val = Number(discountValueStr) || 0;
      return {
        base: subscription.baseAmount,
        ...calculateSubscriptionAmounts(
          subscription.baseAmount,
          discountType,
          val
        ),
      };
    }
    return null;
  }, [subscription, actionKind, nextPlanId, nextCycle, discountType, discountValueStr]);

  if (!isOpen || !actionKind || !subscription) return null;

  const isPaused = subscription.subscriptionStatus === 'Suspended';

  const modalTitleMap: Record<SubscriptionActionKind, string> = {
    renew: 'Renew Subscription',
    change_plan: 'Upgrade / Downgrade Plan',
    extend: 'Extend Expiry Date',
    discount: 'Apply Approved Discount',
    toggle_pause: isPaused ? 'Resume Subscription' : 'Pause / Suspend Subscription',
    cancel: 'Cancel Subscription',
    record_payment: 'Verify Payment / Complimentary Workflow',
  };

  const handleQuickExtendDays = (days: number) => {
    const base = new Date(subscription.endDate || new Date().toISOString().slice(0, 10));
    base.setDate(base.getDate() + days);
    setExtendDate(base.toISOString().slice(0, 10));
    setErrors((prev) => ({ ...prev, extendDate: '' }));
  };

  const handleConfirm = () => {
    const nextErrors: Record<string, string> = {};
    const nowStamp =
      new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC';

    if (actionKind === 'cancel') {
      if (!cancellationReason.trim()) {
        nextErrors.cancellationReason =
          'Cancellation reason is required when cancelling.';
      }
    }

    if (!overrideReason.trim()) {
      nextErrors.overrideReason =
        'Override / audit reason is required for all manual actions.';
    }

    if (actionKind === 'extend') {
      if (!extendDate) {
        nextErrors.extendDate = 'Select a new End / Renewal Date.';
      } else if (extendDate <= subscription.endDate) {
        nextErrors.extendDate = `Extended date must be after current end date (${subscription.endDate}).`;
      }
    }

    if (actionKind === 'discount') {
      const val = Number(discountValueStr) || 0;
      if (discountType === 'Percentage' && (val < 0 || val > 100)) {
        nextErrors.discountValue = 'Percentage must be between 0 and 100.';
      }
      if (discountType === 'Fixed' && val > subscription.baseAmount) {
        nextErrors.discountValue = 'Discount cannot exceed Base Amount.';
      }
      if (
        requiresDiscountApproval(discountType, val) &&
        !discountApprovalRef.trim()
      ) {
        nextErrors.discountApprovalRef =
          'Finance / Super Admin approval code required.';
      }
    }

    if (actionKind === 'renew' && renewSettlement !== 'pending_invoice' && !renewPaymentRef.trim()) {
      nextErrors.renewPaymentRef = 'Payment or complimentary reference required.';
    }

    if (actionKind === 'record_payment' && !paymentRefInput.trim()) {
      nextErrors.paymentRefInput =
        'Verified UTR/Gateway ref or complimentary voucher code is required.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    let updated: SubscriptionRecord = { ...subscription };
    let actionLabel = modalTitleMap[actionKind];
    let changesSummary = '';
    let toastMessage = `${actionLabel} completed for ${subscription.clientName}`;

    if (actionKind === 'renew') {
      const start = subscription.endDate;
      const end = suggestEndDate(start, renewCycle);
      const nextStatusPayment: PaymentStatus =
        renewSettlement === 'pending_invoice' ? 'Pending' : 'Paid';
      const newInv = {
        invoiceId: `INV-2026-${Math.floor(9500 + Math.random() * 499)}`,
        issuedDate: new Date().toISOString().slice(0, 10),
        dueDate: renewSettlement === 'pending_invoice' ? end : start,
        billingPeriod: `${start} - ${end}`,
        taxableAmount: subscription.taxableAmount,
        gstAmount: subscription.gstAmount,
        grandTotal: subscription.grandTotal,
        paymentStatus: nextStatusPayment,
        paymentMethod:
          renewSettlement === 'pending_invoice'
            ? 'Renewal Invoice Pending'
            : renewSettlement === 'verified_payment'
            ? 'Verified Payment Ref'
            : 'Explicit Complimentary / Manual-Paid Workflow',
        transactionRef: renewPaymentRef.trim() || undefined,
        settlementMode: renewSettlement,
      };

      updated = {
        ...updated,
        billingCycle: renewCycle,
        startDate: start,
        endDate: end,
        subscriptionStatus: 'Active',
        paymentStatus: nextStatusPayment,
        paymentSettlementMode: renewSettlement,
        paymentReference: renewPaymentRef.trim() || undefined,
        invoices: [newInv, ...subscription.invoices],
      };
      changesSummary = `Renewed (${renewCycle}) to ${end} | Payment: ${nextStatusPayment}`;
    } else if (actionKind === 'change_plan') {
      const plan = PLAN_CATALOG_LIST.find((p) => p.id === nextPlanId)!;
      const calc = previewPlanCalc!;
      updated = {
        ...updated,
        planId: plan.id,
        planName: plan.name,
        billingCycle: nextCycle,
        baseAmount: calc.base,
        taxableAmount: calc.taxableAmount,
        gstAmount: calc.gstAmount,
        grandTotal: calc.grandTotal,
      };
      actionLabel = 'Upgrade / Downgrade Plan';
      changesSummary = `Plan: ${subscription.planName} -> ${plan.name} (${nextCycle}) | Grand Total: ${formatCurrencyINR(calc.grandTotal)}`;
    } else if (actionKind === 'extend') {
      updated = {
        ...updated,
        endDate: extendDate,
        subscriptionStatus:
          subscription.subscriptionStatus === 'Expired' ||
          subscription.subscriptionStatus === 'Past Due'
            ? 'Active'
            : subscription.subscriptionStatus,
      };
      changesSummary = `End / Renewal Date: ${subscription.endDate} -> ${extendDate}`;
    } else if (actionKind === 'discount') {
      const val = discountType === 'None' ? 0 : Number(discountValueStr) || 0;
      const calc = previewPlanCalc!;
      updated = {
        ...updated,
        discountType,
        discountValue: val,
        discountApprovalRef: discountApprovalRef.trim() || undefined,
        taxableAmount: calc.taxableAmount,
        gstAmount: calc.gstAmount,
        grandTotal: calc.grandTotal,
      };
      changesSummary = `Discount: ${discountType} (${val}) | New Grand Total: ${formatCurrencyINR(calc.grandTotal)}`;
    } else if (actionKind === 'toggle_pause') {
      const nextStatus = isPaused ? 'Active' : 'Suspended';
      updated = {
        ...updated,
        subscriptionStatus: nextStatus,
      };
      actionLabel = isPaused ? 'Resume Subscription' : 'Pause / Suspend Subscription';
      changesSummary = `Status: ${subscription.subscriptionStatus} -> ${nextStatus}`;
    } else if (actionKind === 'cancel') {
      updated = {
        ...updated,
        subscriptionStatus: 'Cancelled',
        cancellationReason: cancellationReason.trim(),
        autoRenew: disableAutoRenewOnCancel ? false : subscription.autoRenew,
      };
      changesSummary = `Status: ${subscription.subscriptionStatus} -> Cancelled | Reason logged`;
      toastMessage = `Subscription ${activeSubId} cancelled`;
    } else if (actionKind === 'record_payment') {
      const finalPaymentStatus: PaymentStatus =
        paymentSettlement === 'complimentary_manual'
          ? 'Paid'
          : paymentStatusChoice;
      updated = {
        ...updated,
        paymentStatus: finalPaymentStatus,
        paymentSettlementMode: paymentSettlement,
        paymentReference: paymentRefInput.trim(),
        invoices: subscription.invoices.map((inv, idx) =>
          idx === 0
            ? {
                ...inv,
                paymentStatus: finalPaymentStatus,
                settlementMode: paymentSettlement,
                transactionRef: paymentRefInput.trim(),
                paymentMethod:
                  paymentSettlement === 'verified_payment'
                    ? 'Verified Payment Ref'
                    : 'Explicit Complimentary / Manual-Paid Workflow',
              }
            : inv
        ),
      };
      changesSummary = `Payment: ${subscription.paymentStatus} -> ${finalPaymentStatus} (Ref: ${paymentRefInput.trim()})`;
    }

    updated.auditHistory = [
      {
        id: `AUD-${Date.now()}`,
        timestamp: nowStamp,
        action: actionLabel,
        performedBy: currentAdminName,
        reason: overrideReason.trim(),
        changes: changesSummary,
      },
      ...subscription.auditHistory,
    ];

    onSubmit(updated, actionLabel, toastMessage);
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
        {/* Header */}
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#E2E1EC]">
          <div>
            <h3 className="text-lg font-bold text-[#100E26]">
              {modalTitleMap[actionKind]}
            </h3>
            <p className="text-xs text-[#5A586E] mt-1">
              {subscription.id} · {subscription.clientName} ({subscription.planName})
            </p>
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

        {/* Body */}
        <div className="py-5 space-y-4">
          {actionKind === 'renew' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <SearchableSelect
                  label="Renewal Billing Cycle"
                  required
                  value={renewCycle}
                  onChange={(v) => setRenewCycle(v as BillingCycle)}
                  options={BILLING_CYCLES}
                />
                <InputField
                  label="New Renewal End Date"
                  readOnly
                  value={suggestEndDate(subscription.endDate, renewCycle)}
                  helperText={`Starts from ${subscription.endDate}`}
                />
              </div>

              <SearchableSelect
                label="Payment Settlement Workflow"
                required
                value={renewSettlement}
                onChange={(v) => setRenewSettlement(v as PaymentSettlementMode)}
                options={[
                  { label: 'Issue Renewal Invoice (Pending)', value: 'pending_invoice' },
                  { label: 'Verified Payment Received', value: 'verified_payment' },
                  {
                    label: 'Explicit Complimentary / Manual-Paid Workflow',
                    value: 'complimentary_manual',
                  },
                ]}
              />

              {renewSettlement !== 'pending_invoice' && (
                <InputField
                  label="Verified Payment / Complimentary Reference"
                  required
                  placeholder="Enter UTR, Gateway TXN ID, or Voucher code"
                  value={renewPaymentRef}
                  onChange={(e) => setRenewPaymentRef(e.target.value)}
                  error={errors.renewPaymentRef}
                />
              )}
            </>
          )}

          {actionKind === 'change_plan' && previewPlanCalc && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <SearchableSelect
                  label="Target Plan"
                  required
                  value={nextPlanId}
                  onChange={setNextPlanId}
                  options={PLAN_CATALOG_LIST.map((p) => ({
                    value: p.id,
                    label: p.name,
                    sublabel: `${formatCurrencyINR(p.monthlyPrice)}/mo`,
                  }))}
                />
                <SearchableSelect
                  label="Billing Cycle"
                  required
                  value={nextCycle}
                  onChange={(v) => setNextCycle(v as BillingCycle)}
                  options={BILLING_CYCLES}
                />
              </div>

              <div className="bg-[#F7F7FB] border border-[#E2E1EC] rounded-xl p-3.5 text-xs space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-[#5A586E]">New Base Snapshot</span>
                  <span className="font-semibold text-[#100E26] font-tabular">
                    {formatCurrencyINR(previewPlanCalc.base)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5A586E]">
                    Taxable ({subscription.discountType !== 'None' ? 'after discount' : 'no discount'})
                  </span>
                  <span className="font-semibold text-[#100E26] font-tabular">
                    {formatCurrencyINR(previewPlanCalc.taxableAmount)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5A586E]">
                    GST ({DEFAULT_GRACE_AND_LOCK_POLICY.gstRatePercent}%)
                  </span>
                  <span className="font-semibold text-[#100E26] font-tabular">
                    {formatCurrencyINR(previewPlanCalc.gstAmount)}
                  </span>
                </div>
                <div className="flex justify-between pt-1.5 border-t border-[#E2E1EC]">
                  <span className="font-bold text-[#100E26]">New Grand Total</span>
                  <span className="font-bold text-[#4E45D5] font-tabular">
                    {formatCurrencyINR(previewPlanCalc.grandTotal)}
                  </span>
                </div>
              </div>
            </>
          )}

          {actionKind === 'extend' && (
            <>
              <div className="flex flex-wrap gap-2">
                {[7, 15, 30].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => handleQuickExtendDays(d)}
                    className="px-3 py-1.5 rounded-lg border border-[#E2E1EC] bg-[#F7F7FB] hover:bg-[#EEF2FF] hover:border-[#C7D2FE] text-xs font-semibold text-[#100E26] transition-colors"
                  >
                    + {d} Days
                  </button>
                ))}
              </div>
              <InputField
                label="New End / Renewal Date"
                type="date"
                required
                value={extendDate}
                onChange={(e) => {
                  setExtendDate(e.target.value);
                  setErrors((prev) => ({ ...prev, extendDate: '' }));
                }}
                helperText={`Current expiry: ${subscription.endDate}`}
                error={errors.extendDate}
              />
            </>
          )}

          {actionKind === 'discount' && previewPlanCalc && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <SearchableSelect
                  label="Discount Type"
                  required
                  value={discountType}
                  onChange={(v) => setDiscountType(v as DiscountType)}
                  options={DISCOUNT_OPTIONS}
                />
                <InputField
                  label={
                    discountType === 'Percentage'
                      ? 'Discount (%)'
                      : 'Discount (₹)'
                  }
                  type="number"
                  min={0}
                  disabled={discountType === 'None'}
                  value={discountType === 'None' ? '0' : discountValueStr}
                  onChange={(e) => setDiscountValueStr(e.target.value)}
                  error={errors.discountValue}
                />
              </div>

              {requiresDiscountApproval(
                discountType,
                Number(discountValueStr) || 0
              ) && (
                <InputField
                  label="Approval Reference Code"
                  required
                  placeholder="e.g. DIR-DISC-2026-07"
                  value={discountApprovalRef}
                  onChange={(e) => setDiscountApprovalRef(e.target.value)}
                  helperText="Above auto-approved policy limit; requires approval reference."
                  error={errors.discountApprovalRef}
                />
              )}

              <div className="bg-[#F7F7FB] border border-[#E2E1EC] rounded-xl p-3.5 text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="text-[#5A586E]">Taxable Amount</span>
                  <span className="font-semibold text-[#100E26] font-tabular">
                    {formatCurrencyINR(previewPlanCalc.taxableAmount)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5A586E]">
                    GST ({DEFAULT_GRACE_AND_LOCK_POLICY.gstRatePercent}%)
                  </span>
                  <span className="font-semibold text-[#100E26] font-tabular">
                    {formatCurrencyINR(previewPlanCalc.gstAmount)}
                  </span>
                </div>
                <div className="flex justify-between pt-1 border-t border-[#E2E1EC]">
                  <span className="font-bold text-[#100E26]">Updated Grand Total</span>
                  <span className="font-bold text-[#4E45D5] font-tabular">
                    {formatCurrencyINR(previewPlanCalc.grandTotal)}
                  </span>
                </div>
              </div>
            </>
          )}

          {actionKind === 'toggle_pause' && (
            <div
              className={`rounded-xl p-3.5 border text-xs flex items-start gap-2.5 ${
                isPaused
                  ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#047857]'
                  : 'bg-[#FFFBEB] border-[#FDE68A] text-[#B45309]'
              }`}
            >
              {isPaused ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <p className="leading-relaxed">
                {isPaused
                  ? 'Resuming restores storefront sharing, product creation, and order access immediately.'
                  : 'Pausing / Suspending activates Feature-Lock behavior: storefront sharing and new product/order creation are locked while read-only GST exports remain available.'}
              </p>
            </div>
          )}

          {actionKind === 'cancel' && (
            <>
              <div className="rounded-xl p-3.5 border border-[#FECDD3] bg-[#FFF1F2] text-xs text-[#BE123C] flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  Cancelling moves status to <strong>Cancelled</strong>. Provide the
                  mandatory Cancellation Reason below for audit compliance.
                </p>
              </div>
              <TextareaField
                label="Cancellation Reason"
                required
                rows={3}
                placeholder="State tenant cancellation request details or closure reason..."
                value={cancellationReason}
                onChange={(e) => {
                  setCancellationReason(e.target.value);
                  setErrors((prev) => ({ ...prev, cancellationReason: '' }));
                }}
                error={errors.cancellationReason}
              />
              <label className="flex items-center gap-2 text-xs text-[#100E26] cursor-pointer">
                <input
                  type="checkbox"
                  checked={disableAutoRenewOnCancel}
                  onChange={(e) => setDisableAutoRenewOnCancel(e.target.checked)}
                  className="rounded border-[#E2E1EC] text-[#4E45D5] focus:ring-[#4E45D5]"
                />
                <span>Disable Auto-Renew immediately on cancellation</span>
              </label>
            </>
          )}

          {actionKind === 'record_payment' && (
            <>
              <SearchableSelect
                label="Settlement Verification Workflow"
                required
                value={paymentSettlement}
                onChange={(v) => setPaymentSettlement(v as PaymentSettlementMode)}
                options={[
                  {
                    label: 'Verified Payment Received (Gateway / NEFT / UTR)',
                    value: 'verified_payment',
                  },
                  {
                    label: 'Explicit Complimentary / Manual-Paid Workflow',
                    value: 'complimentary_manual',
                  },
                ]}
              />

              {paymentSettlement === 'verified_payment' && (
                <SearchableSelect
                  label="Verified Payment Status"
                  required
                  value={paymentStatusChoice}
                  onChange={(v) => setPaymentStatusChoice(v as PaymentStatus)}
                  options={[
                    { label: 'Paid', value: 'Paid' },
                    { label: 'Partially Paid', value: 'Partially Paid' },
                    { label: 'Refunded', value: 'Refunded' },
                  ]}
                />
              )}

              <InputField
                label={
                  paymentSettlement === 'verified_payment'
                    ? 'Verified UTR / Gateway Transaction ID'
                    : 'Complimentary Voucher / Approval ID'
                }
                required
                placeholder={
                  paymentSettlement === 'verified_payment'
                    ? 'e.g. RZP_PAY_912041 or NEFT_UTR_...'
                    : 'e.g. COMP-APPROVAL-2026-12'
                }
                value={paymentRefInput}
                onChange={(e) => setPaymentRefInput(e.target.value)}
                error={errors.paymentRefInput}
              />
            </>
          )}

          <TextareaField
            label="Manual Override / Action Reason (Audit History)"
            required
            rows={2}
            placeholder="Mandatory reason logged with timestamp and admin ID..."
            value={overrideReason}
            onChange={(e) => {
              setOverrideReason(e.target.value);
              setErrors((prev) => ({ ...prev, overrideReason: '' }));
            }}
            error={errors.overrideReason}
          />
        </div>

        {/* Footer */}
        <div className="pt-4 border-t border-[#E2E1EC] flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="h-10 px-4 rounded-xl border border-[#E2E1EC] bg-white hover:bg-[#F7F7FB] text-xs font-semibold text-[#100E26] transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className={`h-10 px-4 rounded-xl text-xs font-semibold text-white transition-colors ${
              actionKind === 'cancel'
                ? 'bg-[#E11D48] hover:bg-[#BE123C]'
                : 'bg-[#4E45D5] hover:bg-[#6860EF]'
            }`}
          >
            Confirm & Save Audit
          </button>
        </div>
      </div>
    </div>
  );
}
