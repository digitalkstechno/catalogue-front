'use client';

import React, { useMemo, useState } from 'react';
import { RefreshCw, PauseCircle, PlayCircle, Ban } from 'lucide-react';
import CommonDrawer from '@/components/CommonDrawer';
import {
  InputField,
  SearchableSelect,
  TextareaField,
} from '@/components/FormControls';
import {
  BILLING_CYCLES,
  BillingCycle,
  CYCLE_MONTH_MULTIPLIER,
  DEFAULT_GRACE_AND_LOCK_POLICY,
  DiscountType,
  PLAN_CATALOG_LIST,
  PaymentSettlementMode,
  PaymentStatus,
  SUBSCRIPTION_STATUSES,
  SubscriptionRecord,
  SubscriptionStatus,
  calculateSubscriptionAmounts,
  requiresDiscountApproval,
  suggestEndDate,
} from '@/lib/superAdminSubscriptionsData';
import { formatCurrencyINR } from '@/lib/sampleData';

interface SubscriptionManageDrawerProps {
  isOpen: boolean;
  subscription: SubscriptionRecord | null;
  currentAdminName: string;
  onClose: () => void;
  onSaveAll: (updated: SubscriptionRecord, toastMessage: string) => void;
}

const DISCOUNT_OPTIONS: { label: string; value: DiscountType }[] = [
  { label: 'No Discount', value: 'None' },
  { label: 'Fixed Amount (₹)', value: 'Fixed' },
  { label: 'Percentage (%)', value: 'Percentage' },
];

const SETTLEMENT_MODE_OPTIONS: {
  label: string;
  value: PaymentSettlementMode;
}[] = [
  {
    label: 'Issue Invoice (Pending Payment)',
    value: 'pending_invoice',
  },
  {
    label: 'Verified Payment (Gateway / UTR Ref)',
    value: 'verified_payment',
  },
  {
    label: 'Explicit Complimentary / Manual-Paid Workflow',
    value: 'complimentary_manual',
  },
];

export default function SubscriptionManageDrawer({
  isOpen,
  subscription,
  currentAdminName,
  onClose,
  onSaveAll,
}: SubscriptionManageDrawerProps) {
  const [planId, setPlanId] = useState('');
  const [billingCycle, setBillingCycle] = useState<BillingCycle | ''>('');
  const [baseAmountStr, setBaseAmountStr] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [issueRenewalInvoice, setIssueRenewalInvoice] = useState(false);

  const [discountType, setDiscountType] = useState<DiscountType | ''>('');
  const [discountValueStr, setDiscountValueStr] = useState('');
  const [discountApprovalRef, setDiscountApprovalRef] = useState('');

  const [settlementMode, setSettlementMode] = useState<
    PaymentSettlementMode | ''
  >('');
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus | ''>('');
  const [paymentReference, setPaymentReference] = useState('');

  const [subscriptionStatus, setSubscriptionStatus] = useState<
    SubscriptionStatus | ''
  >('');
  const [autoRenew, setAutoRenew] = useState(subscription?.autoRenew ?? false);
  const [cancellationReason, setCancellationReason] = useState('');
  const [overrideReason, setOverrideReason] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const effectivePlanId = planId || subscription?.planId || PLAN_CATALOG_LIST[2].id;
  const effectiveCycle = (billingCycle ||
    subscription?.billingCycle ||
    'Monthly') as BillingCycle;
  const effectiveDiscountType = (discountType ||
    subscription?.discountType ||
    'None') as DiscountType;
  const effectiveSettlementMode = (settlementMode ||
    subscription?.paymentSettlementMode ||
    'pending_invoice') as PaymentSettlementMode;
  const effectivePaymentStatus = (paymentStatus ||
    subscription?.paymentStatus ||
    'Pending') as PaymentStatus;
  const effectiveSubStatus = (subscriptionStatus ||
    subscription?.subscriptionStatus ||
    'Active') as SubscriptionStatus;

  const baseAmount = Number(baseAmountStr) || 0;
  const discountValue = Number(discountValueStr) || 0;

  const calculated = useMemo(
    () =>
      calculateSubscriptionAmounts(
        baseAmount,
        effectiveDiscountType,
        discountValue
      ),
    [baseAmount, effectiveDiscountType, discountValue]
  );

  const needsDiscountApproval = requiresDiscountApproval(
    effectiveDiscountType,
    discountValue
  );

  const allowedPaymentStatuses = useMemo(() => {
    if (effectiveSettlementMode === 'pending_invoice') {
      return [
        { label: 'Pending', value: 'Pending' },
        { label: 'Failed', value: 'Failed' },
      ];
    }
    if (effectiveSettlementMode === 'verified_payment') {
      return [
        { label: 'Paid', value: 'Paid' },
        { label: 'Partially Paid', value: 'Partially Paid' },
        { label: 'Refunded', value: 'Refunded' },
      ];
    }
    return [{ label: 'Paid', value: 'Paid' }];
  }, [effectiveSettlementMode]);

  if (!isOpen || !subscription) return null;

  const isPaused = effectiveSubStatus === 'Suspended';
  const gatewaySupported = subscription.gatewaySupportsAutoRenew;

  const clearError = (key: string) => {
    if (errors[key]) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[key];
        return copy;
      });
    }
  };

  const syncPriceForPlanCycle = (nextPlan: string, nextCycle: BillingCycle) => {
    const plan = PLAN_CATALOG_LIST.find((p) => p.id === nextPlan);
    if (!plan) return;
    setBaseAmountStr(
      String(plan.monthlyPrice * (CYCLE_MONTH_MULTIPLIER[nextCycle] || 1))
    );
    clearError('baseAmount');
  };

  const handlePlanChange = (nextPlanId: string) => {
    setPlanId(nextPlanId);
    if (nextPlanId) {
      syncPriceForPlanCycle(nextPlanId, effectiveCycle);
    }
  };

  const handleCycleChange = (nextCycle: string) => {
    const cycle = nextCycle as BillingCycle | '';
    setBillingCycle(cycle);
    if (cycle) {
      syncPriceForPlanCycle(effectivePlanId, cycle);
    }
  };

  const handleRenewFullTerm = () => {
    const nextStart = endDate || subscription.endDate;
    const nextEnd = suggestEndDate(nextStart, effectiveCycle);
    setStartDate(nextStart);
    setEndDate(nextEnd);
    setSubscriptionStatus('Active');
    setIssueRenewalInvoice(true);
    clearError('startDate');
    clearError('endDate');
    clearError('subscriptionStatus');
  };

  const handleQuickExtendDays = (days: number) => {
    const base = new Date(
      endDate || subscription.endDate || new Date().toISOString().slice(0, 10)
    );
    base.setDate(base.getDate() + days);
    setEndDate(base.toISOString().slice(0, 10));
    if (
      effectiveSubStatus === 'Expired' ||
      effectiveSubStatus === 'Past Due'
    ) {
      setSubscriptionStatus('Active');
    }
    clearError('endDate');
  };

  const handleSettlementModeChange = (val: string) => {
    const mode = val as PaymentSettlementMode | '';
    setSettlementMode(mode);
    clearError('paymentReference');
    if (mode === 'pending_invoice') {
      setPaymentStatus('Pending');
    } else if (mode) {
      setPaymentStatus('Paid');
    }
  };

  const handleQuickPauseToggle = () => {
    setSubscriptionStatus(isPaused ? 'Active' : 'Suspended');
  };

  const handleQuickCancel = () => {
    setSubscriptionStatus('Cancelled');
    setAutoRenew(false);
    clearError('cancellationReason');
  };

  const handleConfirmSave = () => {
    const nextErrors: Record<string, string> = {};

    if (!planId) nextErrors.planId = 'Plan is required.';
    if (!billingCycle) nextErrors.billingCycle = 'Billing Cycle is required.';
    if (!startDate) nextErrors.startDate = 'Start Date is required.';
    if (!endDate) nextErrors.endDate = 'End / Renewal Date is required.';
    if (startDate && endDate && endDate < startDate) {
      nextErrors.endDate = 'End date cannot be earlier than start date.';
    }
    if (!baseAmountStr || baseAmount < 0) {
      nextErrors.baseAmount = 'Base Amount is required.';
    }
    if (!subscriptionStatus) {
      nextErrors.subscriptionStatus = 'Subscription Status is required.';
    }
    if (
      effectiveDiscountType === 'Percentage' &&
      (discountValue < 0 || discountValue > 100)
    ) {
      nextErrors.discountValue = 'Percentage must be between 0 and 100.';
    }
    if (effectiveDiscountType === 'Fixed' && discountValue > baseAmount) {
      nextErrors.discountValue = 'Discount cannot exceed Base Amount.';
    }
    if (needsDiscountApproval && !discountApprovalRef.trim()) {
      nextErrors.discountApprovalRef =
        'Discount Approval Reference is required.';
    }
    if (
      (settlementMode === 'verified_payment' ||
        settlementMode === 'complimentary_manual') &&
      !paymentReference.trim()
    ) {
      nextErrors.paymentReference =
        'Verified payment ref or complimentary voucher code is required.';
    }
    if (effectiveSubStatus === 'Cancelled' && !cancellationReason.trim()) {
      nextErrors.cancellationReason = 'Cancellation Reason is required.';
    }
    if (!overrideReason.trim()) {
      nextErrors.overrideReason = 'Manual Override Reason is required.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const plan = PLAN_CATALOG_LIST.find((p) => p.id === effectivePlanId)!;
    const nowStamp =
      new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC';

    const changeParts: string[] = [];
    if (
      plan.id !== subscription.planId ||
      effectiveCycle !== subscription.billingCycle
    ) {
      changeParts.push(`Plan: ${plan.name} (${effectiveCycle})`);
    }
    if (endDate !== subscription.endDate) {
      changeParts.push(`Expiry: ${subscription.endDate} -> ${endDate}`);
    }
    if (
      effectiveDiscountType !== subscription.discountType ||
      discountValue !== subscription.discountValue
    ) {
      changeParts.push(
        `Discount: ${effectiveDiscountType} (${
          effectiveDiscountType === 'None' ? 0 : discountValue
        })`
      );
    }
    if (effectivePaymentStatus !== subscription.paymentStatus) {
      changeParts.push(
        `Payment: ${subscription.paymentStatus} -> ${effectivePaymentStatus}`
      );
    }
    if (effectiveSubStatus !== subscription.subscriptionStatus) {
      changeParts.push(
        `Status: ${subscription.subscriptionStatus} -> ${effectiveSubStatus}`
      );
    }
    if (issueRenewalInvoice) {
      changeParts.push('Renewal invoice issued');
    }

    let nextInvoices = [...subscription.invoices];
    if (issueRenewalInvoice) {
      nextInvoices = [
        {
          invoiceId: `INV-2026-${Math.floor(9500 + Math.random() * 499)}`,
          issuedDate: new Date().toISOString().slice(0, 10),
          dueDate:
            effectiveSettlementMode === 'pending_invoice' ? endDate : startDate,
          billingPeriod: `${startDate} - ${endDate}`,
          taxableAmount: calculated.taxableAmount,
          gstAmount: calculated.gstAmount,
          grandTotal: calculated.grandTotal,
          paymentStatus: effectivePaymentStatus,
          paymentMethod:
            effectiveSettlementMode === 'pending_invoice'
              ? 'Renewal Invoice Pending'
              : effectiveSettlementMode === 'verified_payment'
              ? 'Verified Payment Ref'
              : 'Explicit Complimentary / Manual-Paid Workflow',
          transactionRef: paymentReference.trim() || undefined,
          settlementMode: effectiveSettlementMode,
        },
        ...nextInvoices,
      ];
    } else if (nextInvoices.length > 0) {
      nextInvoices[0] = {
        ...nextInvoices[0],
        paymentStatus: effectivePaymentStatus,
        settlementMode: effectiveSettlementMode,
        transactionRef:
          paymentReference.trim() || nextInvoices[0].transactionRef,
        taxableAmount: calculated.taxableAmount,
        gstAmount: calculated.gstAmount,
        grandTotal: calculated.grandTotal,
      };
    }

    const updated: SubscriptionRecord = {
      ...subscription,
      planId: plan.id,
      planName: plan.name,
      billingCycle: effectiveCycle,
      startDate,
      endDate,
      baseAmount,
      discountType: effectiveDiscountType,
      discountValue: effectiveDiscountType === 'None' ? 0 : discountValue,
      discountApprovalRef: discountApprovalRef.trim() || undefined,
      taxableAmount: calculated.taxableAmount,
      gstAmount: calculated.gstAmount,
      grandTotal: calculated.grandTotal,
      paymentStatus: effectivePaymentStatus,
      paymentSettlementMode: effectiveSettlementMode,
      paymentReference: paymentReference.trim() || undefined,
      subscriptionStatus: effectiveSubStatus,
      autoRenew: gatewaySupported ? autoRenew : false,
      cancellationReason:
        effectiveSubStatus === 'Cancelled' ? cancellationReason.trim() : '',
      invoices: nextInvoices,
      auditHistory: [
        {
          id: `AUD-${Date.now()}`,
          timestamp: nowStamp,
          action: issueRenewalInvoice
            ? 'Renew & Update Subscription'
            : 'Update Subscription Actions',
          performedBy: currentAdminName,
          reason: overrideReason.trim(),
          changes:
            changeParts.length > 0
              ? changeParts.join(' | ')
              : `Grand Total: ${formatCurrencyINR(calculated.grandTotal)}`,
        },
        ...subscription.auditHistory,
      ],
    };

    onSaveAll(updated, `${subscription.id} updated & audited`);
    onClose();
  };

  return (
    <CommonDrawer
      isOpen={isOpen}
      onClose={onClose}
      title={`Manage Subscription — ${subscription.id}`}
      description={`${subscription.clientName} · Renew, Upgrade/Downgrade, Extend, Discount, Pause/Resume, Cancel & Payment`}
      width="xl"
      onSave={handleConfirmSave}
      saveText="Save & Apply Changes"
    >
      <div className="space-y-6">
        {/* 1. Upgrade / Downgrade Plan & Cycle */}
        <section className="space-y-3">
          <h3 className="text-xs font-bold text-[#100E26]">
            Upgrade / Downgrade Plan & Billing Cycle
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <SearchableSelect
              label="Plan"
              required
              placeholder="Select your plan"
              value={planId}
              onChange={(v) => {
                handlePlanChange(v);
                clearError('planId');
              }}
              helperText={`Current: ${subscription.planName}`}
              options={PLAN_CATALOG_LIST.map((p) => ({
                value: p.id,
                label: p.name,
                sublabel: `${formatCurrencyINR(p.monthlyPrice)}/mo`,
              }))}
              error={errors.planId}
            />

            <SearchableSelect
              label="Billing Cycle"
              required
              placeholder="Select billing cycle"
              value={billingCycle}
              onChange={(v) => {
                handleCycleChange(v);
                clearError('billingCycle');
              }}
              helperText={`Current: ${subscription.billingCycle}`}
              options={BILLING_CYCLES}
              error={errors.billingCycle}
            />

            <InputField
              label="Base Amount (₹)"
              required
              type="number"
              min={0}
              placeholder="e.g. 4999"
              value={baseAmountStr}
              onChange={(e) => {
                setBaseAmountStr(e.target.value);
                clearError('baseAmount');
              }}
              helperText={`Current: ${formatCurrencyINR(subscription.baseAmount)}`}
              error={errors.baseAmount}
            />
          </div>
        </section>

        {/* 2. Renew & Extend Expiry */}
        <section className="space-y-3 pt-4 border-t border-[#E2E1EC]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-bold text-[#100E26]">
              Renew & Extend Expiry
            </h3>
            <div className="flex flex-wrap items-center gap-1.5">
              {[7, 15, 30].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => handleQuickExtendDays(d)}
                  className="h-7 px-2.5 rounded-lg border border-[#E2E1EC] bg-[#F7F7FB] hover:bg-[#EEF2FF] text-[11px] font-semibold text-[#100E26] transition-colors"
                >
                  +{d}d Extend
                </button>
              ))}
              <button
                type="button"
                onClick={handleRenewFullTerm}
                className="h-7 px-2.5 rounded-lg border border-[#C7D2FE] bg-[#EEF2FF] hover:bg-[#E0E7FF] text-[11px] font-semibold text-[#4338CA] inline-flex items-center gap-1 transition-colors"
              >
                <RefreshCw className="w-3 h-3" />
                Renew Full Cycle
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <InputField
              label="Start Date"
              type="date"
              required
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                clearError('startDate');
              }}
              helperText={`Current: ${subscription.startDate}`}
              error={errors.startDate}
            />

            <InputField
              label="End / Renewal Date"
              type="date"
              required
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                clearError('endDate');
              }}
              helperText={`Current: ${subscription.endDate}`}
              error={errors.endDate}
            />
          </div>
        </section>

        {/* 3. Apply Approved Discount & Live Tax Totals */}
        <section className="space-y-3 pt-4 border-t border-[#E2E1EC]">
          <h3 className="text-xs font-bold text-[#100E26]">
            Apply Approved Discount & Tax Calculation
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <SearchableSelect
              label="Discount Type"
              placeholder="Select discount type"
              value={discountType}
              onChange={(v) => {
                setDiscountType(v as DiscountType);
                clearError('discountValue');
                clearError('discountApprovalRef');
              }}
              helperText={`Current: ${subscription.discountType}`}
              options={DISCOUNT_OPTIONS}
            />

            <InputField
              label={
                effectiveDiscountType === 'Percentage'
                  ? 'Discount (%)'
                  : 'Discount (₹)'
              }
              type="number"
              min={0}
              placeholder="0"
              disabled={!discountType || discountType === 'None'}
              value={
                !discountType || discountType === 'None' ? '' : discountValueStr
              }
              onChange={(e) => {
                setDiscountValueStr(e.target.value);
                clearError('discountValue');
              }}
              error={errors.discountValue}
            />
          </div>

          {needsDiscountApproval && (
            <InputField
              label="Discount Approval Reference"
              required
              placeholder="e.g. DIR-DISC-2026-07"
              value={discountApprovalRef}
              onChange={(e) => {
                setDiscountApprovalRef(e.target.value);
                clearError('discountApprovalRef');
              }}
              error={errors.discountApprovalRef}
            />
          )}

          <div className="grid grid-cols-3 gap-3 bg-[#F7F7FB] border border-[#E2E1EC] rounded-xl p-3.5 text-xs">
            <div>
              <p className="text-[#5A586E]">Taxable Amount</p>
              <p className="font-bold text-[#100E26] font-tabular mt-0.5">
                {formatCurrencyINR(calculated.taxableAmount)}
              </p>
            </div>
            <div>
              <p className="text-[#5A586E]">
                GST ({DEFAULT_GRACE_AND_LOCK_POLICY.gstRatePercent}%)
              </p>
              <p className="font-bold text-[#100E26] font-tabular mt-0.5">
                {formatCurrencyINR(calculated.gstAmount)}
              </p>
            </div>
            <div>
              <p className="text-[#5A586E]">Grand Total</p>
              <p className="font-bold text-[#4E45D5] font-tabular mt-0.5">
                {formatCurrencyINR(calculated.grandTotal)}
              </p>
            </div>
          </div>
        </section>

        {/* 4. Payment Verification & Subscription Status */}
        <section className="space-y-3 pt-4 border-t border-[#E2E1EC]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-bold text-[#100E26]">
              Payment Workflow, Status, Pause / Resume & Cancel
            </h3>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleQuickPauseToggle}
                className="h-7 px-2.5 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] hover:bg-[#FEF3C7] text-[11px] font-semibold text-[#B45309] inline-flex items-center gap-1 transition-colors"
              >
                {isPaused ? (
                  <PlayCircle className="w-3 h-3" />
                ) : (
                  <PauseCircle className="w-3 h-3" />
                )}
                {isPaused ? 'Resume' : 'Pause'}
              </button>

              {effectiveSubStatus !== 'Cancelled' && (
                <button
                  type="button"
                  onClick={handleQuickCancel}
                  className="h-7 px-2.5 rounded-lg border border-[#FECDD3] bg-[#FFF1F2] hover:bg-[#FFE4E6] text-[11px] font-semibold text-[#BE123C] inline-flex items-center gap-1 transition-colors"
                >
                  <Ban className="w-3 h-3" />
                  Cancel
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <SearchableSelect
              label="Payment Workflow"
              placeholder="Select payment workflow"
              value={settlementMode}
              onChange={handleSettlementModeChange}
              options={SETTLEMENT_MODE_OPTIONS}
            />

            <SearchableSelect
              label="Payment Status"
              placeholder="Select payment status"
              value={paymentStatus}
              onChange={(v) => setPaymentStatus(v as PaymentStatus)}
              helperText={`Current: ${subscription.paymentStatus}`}
              options={allowedPaymentStatuses}
            />
          </div>

          {(settlementMode === 'verified_payment' ||
            settlementMode === 'complimentary_manual') && (
            <InputField
              label={
                settlementMode === 'verified_payment'
                  ? 'Verified Payment UTR / Gateway Ref'
                  : 'Complimentary Voucher / Approval Ref'
              }
              required
              placeholder="e.g. RZP_PAY_912041 or COMP-APPROVAL-2026"
              value={paymentReference}
              onChange={(e) => {
                setPaymentReference(e.target.value);
                clearError('paymentReference');
              }}
              error={errors.paymentReference}
            />
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-start">
            <SearchableSelect
              label="Subscription Status"
              required
              placeholder="Select subscription status"
              value={subscriptionStatus}
              onChange={(v) => {
                setSubscriptionStatus(v as SubscriptionStatus);
                clearError('subscriptionStatus');
                clearError('cancellationReason');
              }}
              helperText={`Current: ${subscription.subscriptionStatus}`}
              options={SUBSCRIPTION_STATUSES}
              error={errors.subscriptionStatus}
            />

            <div className="rounded-xl border border-[#E2E1EC] bg-[#F7F7FB] px-3.5 py-2.5 flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-[#100E26]">
                  Auto-Renew
                </p>
                <p className="text-[11px] text-[#5A586E]">
                  {gatewaySupported
                    ? 'Gateway mandate supported'
                    : 'Unsupported by tenant gateway'}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={gatewaySupported ? autoRenew : false}
                aria-label="Toggle Auto-Renew"
                disabled={!gatewaySupported}
                onClick={() => setAutoRenew((prev) => !prev)}
                className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors ${
                  !gatewaySupported
                    ? 'bg-[#E2E1EC] cursor-not-allowed opacity-60'
                    : autoRenew
                    ? 'bg-[#4E45D5]'
                    : 'bg-[#CBD5E1]'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                    gatewaySupported && autoRenew
                      ? 'translate-x-5'
                      : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>

          {effectiveSubStatus === 'Cancelled' && (
            <TextareaField
              label="Cancellation Reason"
              required
              rows={2}
              placeholder="Required when cancelled..."
              value={cancellationReason}
              onChange={(e) => {
                setCancellationReason(e.target.value);
                clearError('cancellationReason');
              }}
              error={errors.cancellationReason}
            />
          )}

          <TextareaField
            label="Manual Override Reason (Audit History)"
            required
            rows={2}
            placeholder="Mandatory reason logged with admin ID & timestamp..."
            value={overrideReason}
            onChange={(e) => {
              setOverrideReason(e.target.value);
              clearError('overrideReason');
            }}
            error={errors.overrideReason}
          />
        </section>
      </div>
    </CommonDrawer>
  );
}
