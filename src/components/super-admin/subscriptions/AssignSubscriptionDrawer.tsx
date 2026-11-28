'use client';

import React, { useMemo, useState } from 'react';
import { ShieldCheck, Info, Lock } from 'lucide-react';
import CommonDrawer from '@/components/CommonDrawer';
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
  SUBSCRIPTION_STATUSES,
  SubscriptionRecord,
  SubscriptionStatus,
  TENANT_LOOKUP_LIST,
  CYCLE_MONTH_MULTIPLIER,
  calculateSubscriptionAmounts,
  requiresDiscountApproval,
  suggestEndDate,
} from '@/lib/superAdminSubscriptionsData';
import { formatCurrencyINR } from '@/lib/sampleData';

interface AssignSubscriptionDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  nextSubscriptionId: string;
  currentAdminName: string;
  onSave: (record: SubscriptionRecord, overrideReason: string) => void;
}

const DISCOUNT_TYPE_OPTIONS: { label: string; value: DiscountType }[] = [
  { label: 'No Discount', value: 'None' },
  { label: 'Fixed Amount (₹)', value: 'Fixed' },
  { label: 'Percentage (%)', value: 'Percentage' },
];

const SETTLEMENT_MODE_OPTIONS: {
  label: string;
  value: PaymentSettlementMode;
  sublabel: string;
}[] = [
  {
    label: 'Issue Invoice (Pending Payment)',
    value: 'pending_invoice',
    sublabel: 'Default rule: Admin-created subscriptions stay Pending until payment clears',
  },
  {
    label: 'Verified Payment Received',
    value: 'verified_payment',
    sublabel: 'Requires verified Gateway / NEFT / UTR reference',
  },
  {
    label: 'Explicit Complimentary / Manual-Paid Workflow',
    value: 'complimentary_manual',
    sublabel: 'Requires complimentary voucher or approved manual settlement ref',
  },
];

function getTodayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export default function AssignSubscriptionDrawer({
  isOpen,
  onClose,
  nextSubscriptionId,
  currentAdminName,
  onSave,
}: AssignSubscriptionDrawerProps) {
  const today = useMemo(() => getTodayIso(), []);
  const defaultPlan = PLAN_CATALOG_LIST[2]; // Growth Pro

  const [clientId, setClientId] = useState('');
  const [planId, setPlanId] = useState(defaultPlan.id);
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('Monthly');
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(() => suggestEndDate(today, 'Monthly'));
  const [trialStartDate, setTrialStartDate] = useState('');
  const [trialEndDate, setTrialEndDate] = useState('');
  const [baseAmountStr, setBaseAmountStr] = useState(
    String(defaultPlan.monthlyPrice)
  );
  const [discountType, setDiscountType] = useState<DiscountType>('None');
  const [discountValueStr, setDiscountValueStr] = useState('0');
  const [discountApprovalRef, setDiscountApprovalRef] = useState('');
  const [settlementMode, setSettlementMode] =
    useState<PaymentSettlementMode>('pending_invoice');
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>('Pending');
  const [paymentReference, setPaymentReference] = useState('');
  const [subscriptionStatus, setSubscriptionStatus] =
    useState<SubscriptionStatus>('Active');
  const [autoRenew, setAutoRenew] = useState(false);
  const [cancellationReason, setCancellationReason] = useState('');
  const [overrideReason, setOverrideReason] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const selectedTenant = useMemo(
    () => TENANT_LOOKUP_LIST.find((t) => t.id === clientId),
    [clientId]
  );

  const selectedPlan = useMemo(
    () => PLAN_CATALOG_LIST.find((p) => p.id === planId),
    [planId]
  );

  const baseAmount = Number(baseAmountStr) || 0;
  const discountValue = Number(discountValueStr) || 0;

  const calculated = useMemo(
    () => calculateSubscriptionAmounts(baseAmount, discountType, discountValue),
    [baseAmount, discountType, discountValue]
  );

  const needsDiscountApproval = requiresDiscountApproval(
    discountType,
    discountValue
  );

  const resetForm = () => {
    const nowDate = getTodayIso();
    setClientId('');
    setPlanId(defaultPlan.id);
    setBillingCycle('Monthly');
    setStartDate(nowDate);
    setEndDate(suggestEndDate(nowDate, 'Monthly'));
    setTrialStartDate('');
    setTrialEndDate('');
    setBaseAmountStr(String(defaultPlan.monthlyPrice));
    setDiscountType('None');
    setDiscountValueStr('0');
    setDiscountApprovalRef('');
    setSettlementMode('pending_invoice');
    setPaymentStatus('Pending');
    setPaymentReference('');
    setSubscriptionStatus('Active');
    setAutoRenew(false);
    setCancellationReason('');
    setOverrideReason('');
    setErrors({});
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const clearError = (key: string) => {
    if (errors[key]) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[key];
        return copy;
      });
    }
  };

  const handleTenantChange = (id: string) => {
    setClientId(id);
    clearError('clientId');
    const tenant = TENANT_LOOKUP_LIST.find((t) => t.id === id);
    if (tenant && !tenant.gatewaySupportsAutoRenew) {
      setAutoRenew(false);
    }
  };

  const syncPriceSnapshot = (nextPlanId: string, nextCycle: BillingCycle) => {
    const plan = PLAN_CATALOG_LIST.find((p) => p.id === nextPlanId);
    if (!plan) return;
    const multiplier = CYCLE_MONTH_MULTIPLIER[nextCycle] || 1;
    setBaseAmountStr(String(plan.monthlyPrice * multiplier));
  };

  const handlePlanChange = (nextPlanId: string) => {
    setPlanId(nextPlanId);
    clearError('planId');
    syncPriceSnapshot(nextPlanId, billingCycle);
    const plan = PLAN_CATALOG_LIST.find((p) => p.id === nextPlanId);
    if (plan?.tier === 'Trial') {
      setSubscriptionStatus('Trial');
      setTrialStartDate(startDate);
      setTrialEndDate(suggestEndDate(startDate, 'Monthly'));
    }
  };

  const handleCycleChange = (nextCycle: string) => {
    const cycle = nextCycle as BillingCycle;
    setBillingCycle(cycle);
    clearError('billingCycle');
    syncPriceSnapshot(planId, cycle);
    if (cycle !== 'Custom' && startDate) {
      setEndDate(suggestEndDate(startDate, cycle));
    }
  };

  const handleStartDateChange = (nextStart: string) => {
    setStartDate(nextStart);
    clearError('startDate');
    if (billingCycle !== 'Custom' && nextStart) {
      setEndDate(suggestEndDate(nextStart, billingCycle));
    }
  };

  const handleSettlementModeChange = (mode: string) => {
    const typedMode = mode as PaymentSettlementMode;
    setSettlementMode(typedMode);
    clearError('paymentReference');
    if (typedMode === 'pending_invoice') {
      setPaymentStatus('Pending');
      setPaymentReference('');
    } else if (typedMode === 'verified_payment') {
      setPaymentStatus('Paid');
    } else {
      setPaymentStatus('Paid');
    }
  };

  const allowedPaymentStatuses: { label: string; value: PaymentStatus }[] =
    useMemo(() => {
      if (settlementMode === 'pending_invoice') {
        return [
          { label: 'Pending', value: 'Pending' },
          { label: 'Failed', value: 'Failed' },
        ];
      }
      if (settlementMode === 'verified_payment') {
        return [
          { label: 'Paid', value: 'Paid' },
          { label: 'Partially Paid', value: 'Partially Paid' },
          { label: 'Refunded', value: 'Refunded' },
        ];
      }
      return [{ label: 'Paid', value: 'Paid' }];
    }, [settlementMode]);

  const validateAndSubmit = () => {
    const nextErrors: Record<string, string> = {};

    if (!clientId) nextErrors.clientId = 'Select a linked client tenant.';
    if (!planId) nextErrors.planId = 'Select a subscription plan.';
    if (!billingCycle) nextErrors.billingCycle = 'Select a billing cycle.';
    if (!startDate) nextErrors.startDate = 'Start date is required.';
    if (!endDate) nextErrors.endDate = 'End / renewal date is required.';
    if (startDate && endDate && endDate < startDate) {
      nextErrors.endDate = 'End / renewal date cannot be earlier than start date.';
    }
    if (!baseAmountStr || baseAmount < 0) {
      nextErrors.baseAmount = 'Enter a valid plan base amount.';
    }
    if (discountType === 'Percentage' && (discountValue < 0 || discountValue > 100)) {
      nextErrors.discountValue = 'Percentage discount must be between 0 and 100.';
    }
    if (discountType === 'Fixed' && discountValue > baseAmount) {
      nextErrors.discountValue = 'Fixed discount cannot exceed base amount.';
    }
    if (needsDiscountApproval && !discountApprovalRef.trim()) {
      nextErrors.discountApprovalRef =
        'Approval code required for discounts above auto-approved limit.';
    }
    if (
      settlementMode !== 'pending_invoice' &&
      !paymentReference.trim()
    ) {
      nextErrors.paymentReference =
        settlementMode === 'verified_payment'
          ? 'Verified payment transaction / UTR reference is required.'
          : 'Complimentary voucher / manual approval reference is required.';
    }
    if (
      subscriptionStatus === 'Cancelled' &&
      !cancellationReason.trim()
    ) {
      nextErrors.cancellationReason =
        'Cancellation reason is required when status is Cancelled.';
    }
    if (!overrideReason.trim()) {
      nextErrors.overrideReason =
        'Manual assignment reason is required for the audit log.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const tenant = selectedTenant!;
    const plan = selectedPlan!;
    const nowStamp = new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC';
    const invNum = Math.floor(9500 + Math.random() * 499);
    const invoiceId = `INV-2026-${invNum}`;

    const newRecord: SubscriptionRecord = {
      id: nextSubscriptionId,
      clientId: tenant.id,
      clientName: tenant.name,
      clientCity: tenant.city,
      planId: plan.id,
      planName: plan.name,
      billingCycle,
      startDate,
      endDate,
      trialStartDate,
      trialEndDate,
      baseAmount,
      discountType,
      discountValue: discountType === 'None' ? 0 : discountValue,
      discountApprovalRef: discountApprovalRef.trim() || undefined,
      taxableAmount: calculated.taxableAmount,
      gstAmount: calculated.gstAmount,
      grandTotal: calculated.grandTotal,
      paymentStatus,
      paymentSettlementMode: settlementMode,
      paymentReference: paymentReference.trim() || undefined,
      subscriptionStatus,
      autoRenew: tenant.gatewaySupportsAutoRenew ? autoRenew : false,
      gatewaySupportsAutoRenew: tenant.gatewaySupportsAutoRenew,
      cancellationReason:
        subscriptionStatus === 'Cancelled' ? cancellationReason.trim() : '',
      assignedBy: currentAdminName,
      isManualAssignment: true,
      invoices: [
        {
          invoiceId,
          issuedDate: startDate,
          dueDate: settlementMode === 'pending_invoice' ? endDate : startDate,
          billingPeriod: `${startDate} - ${endDate}`,
          taxableAmount: calculated.taxableAmount,
          gstAmount: calculated.gstAmount,
          grandTotal: calculated.grandTotal,
          paymentStatus,
          paymentMethod:
            settlementMode === 'pending_invoice'
              ? 'Invoice Issued (Awaiting Payment)'
              : settlementMode === 'verified_payment'
              ? 'Verified Payment Ref'
              : 'Explicit Complimentary / Manual-Paid Workflow',
          transactionRef: paymentReference.trim() || undefined,
          settlementMode,
        },
      ],
      auditHistory: [
        {
          id: `AUD-${Date.now()}`,
          timestamp: nowStamp,
          action: 'Assign Plan Manually',
          performedBy: currentAdminName,
          reason: overrideReason.trim(),
          changes: `Plan: ${plan.name} (${billingCycle}) | Status: ${subscriptionStatus} | Payment: ${paymentStatus} (${settlementMode})`,
        },
      ],
    };

    onSave(newRecord, overrideReason.trim());
    resetForm();
  };

  const tenantOptions = TENANT_LOOKUP_LIST.map((t) => ({
    value: t.id,
    label: t.name,
    sublabel: `${t.id} · ${t.city} · GSTIN ${t.gstin}`,
  }));

  const planOptions = PLAN_CATALOG_LIST.map((p) => ({
    value: p.id,
    label: p.name,
    sublabel: `${formatCurrencyINR(p.monthlyPrice)}/mo · ${p.productLimit}`,
  }));

  const gatewaySupported = selectedTenant?.gatewaySupportsAutoRenew ?? true;

  return (
    <CommonDrawer
      isOpen={isOpen}
      onClose={handleClose}
      title="Assign Plan Manually"
      description="Create and audit a manual tenant subscription. System amounts and payment verification rules are enforced automatically."
      width="xl"
      onSave={validateAndSubmit}
      saveText="Assign Subscription"
    >
      <div className="space-y-6">
        {/* Identity & Tenant / Plan Lookup */}
        <section className="space-y-4">
          <h3 className="text-sm font-bold text-[#100E26]">
            Subscription & Tenant Details
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputField
              label="Subscription ID"
              required
              readOnly
              value={nextSubscriptionId}
              helperText="Auto-generated unique record ID"
              prefixIcon={<Lock className="w-3.5 h-3.5" />}
            />

            <InputField
              label="Assigned By"
              readOnly
              value={currentAdminName}
              helperText="System manual assignment audit"
              prefixIcon={<ShieldCheck className="w-3.5 h-3.5" />}
            />

            <SearchableSelect
              label="Client (Tenant Lookup)"
              required
              placeholder="Search tenant name or GSTIN..."
              value={clientId}
              onChange={handleTenantChange}
              options={tenantOptions}
              error={errors.clientId}
            />

            <SearchableSelect
              label="Plan (Plan Lookup)"
              required
              placeholder="Select subscription plan..."
              value={planId}
              onChange={handlePlanChange}
              options={planOptions}
              error={errors.planId}
            />
          </div>
        </section>

        {/* Billing Cycle & Dates */}
        <section className="space-y-4 pt-4 border-t border-[#E2E1EC]">
          <h3 className="text-sm font-bold text-[#100E26]">
            Billing Cycle & Dates
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <SearchableSelect
              label="Billing Cycle"
              required
              value={billingCycle}
              onChange={handleCycleChange}
              options={BILLING_CYCLES}
              error={errors.billingCycle}
            />

            <InputField
              label="Start Date"
              type="date"
              required
              value={startDate}
              onChange={(e) => handleStartDateChange(e.target.value)}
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
              error={errors.endDate}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#F7F7FB] border border-[#E2E1EC] rounded-xl p-4">
            <InputField
              label="Trial Start Date"
              type="date"
              value={trialStartDate}
              onChange={(e) => setTrialStartDate(e.target.value)}
              helperText="Optional — populate if trial applies"
            />
            <InputField
              label="Trial End Date"
              type="date"
              value={trialEndDate}
              onChange={(e) => setTrialEndDate(e.target.value)}
              helperText="Optional — trial conversion date"
            />
          </div>
        </section>

        {/* Pricing, Discount & System Tax Calculations */}
        <section className="space-y-4 pt-4 border-t border-[#E2E1EC]">
          <h3 className="text-sm font-bold text-[#100E26]">
            Pricing, Discount & Tax Breakdown
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <InputField
              label="Base Amount (₹)"
              type="number"
              min={0}
              required
              value={baseAmountStr}
              onChange={(e) => {
                setBaseAmountStr(e.target.value);
                clearError('baseAmount');
              }}
              helperText="Plan price snapshot"
              error={errors.baseAmount}
            />

            <SearchableSelect
              label="Discount Type"
              value={discountType}
              onChange={(val) => {
                setDiscountType(val as DiscountType);
                clearError('discountValue');
                clearError('discountApprovalRef');
              }}
              options={DISCOUNT_TYPE_OPTIONS}
            />

            <InputField
              label={
                discountType === 'Percentage'
                  ? 'Discount Value (%)'
                  : 'Discount Value (₹)'
              }
              type="number"
              min={0}
              disabled={discountType === 'None'}
              value={discountType === 'None' ? '0' : discountValueStr}
              onChange={(e) => {
                setDiscountValueStr(e.target.value);
                clearError('discountValue');
              }}
              helperText={`Auto-approved <= ${DEFAULT_GRACE_AND_LOCK_POLICY.maxAutoApprovedDiscountPercent}% or ₹${DEFAULT_GRACE_AND_LOCK_POLICY.maxAutoApprovedDiscountFixed}`}
              error={errors.discountValue}
            />
          </div>

          {needsDiscountApproval && (
            <InputField
              label="Discount Approval Reference"
              required
              placeholder="e.g. FIN-APR-2026-14"
              value={discountApprovalRef}
              onChange={(e) => {
                setDiscountApprovalRef(e.target.value);
                clearError('discountApprovalRef');
              }}
              helperText="Discount exceeds auto-approved threshold; approval reference required."
              error={errors.discountApprovalRef}
            />
          )}

          {/* System Calculated Totals */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[#F7F7FB] border border-[#E2E1EC] rounded-xl p-4">
            <div>
              <p className="text-xs font-semibold text-[#5A586E]">
                Taxable Amount (System)
              </p>
              <p className="text-base font-bold text-[#100E26] font-tabular mt-1">
                {formatCurrencyINR(calculated.taxableAmount)}
              </p>
              {calculated.discountAmount > 0 && (
                <p className="text-[11px] text-[#047857] mt-0.5">
                  Discount applied: -{formatCurrencyINR(calculated.discountAmount)}
                </p>
              )}
            </div>

            <div>
              <p className="text-xs font-semibold text-[#5A586E]">
                GST Amount ({DEFAULT_GRACE_AND_LOCK_POLICY.gstRatePercent}%)
              </p>
              <p className="text-base font-bold text-[#100E26] font-tabular mt-1">
                {formatCurrencyINR(calculated.gstAmount)}
              </p>
              <p className="text-[11px] text-[#5A586E] mt-0.5">
                Calculated from configured rate
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold text-[#5A586E]">
                Grand Total (Payable)
              </p>
              <p className="text-lg font-bold text-[#4E45D5] font-tabular mt-1">
                {formatCurrencyINR(calculated.grandTotal)}
              </p>
              <p className="text-[11px] text-[#5A586E] mt-0.5">
                System invoice payable total
              </p>
            </div>
          </div>
        </section>

        {/* Payment Verification & Subscription Status */}
        <section className="space-y-4 pt-4 border-t border-[#E2E1EC]">
          <h3 className="text-sm font-bold text-[#100E26]">
            Payment Verification & Status Controls
          </h3>

          <div className="bg-[#EEF2FF]/70 border border-[#C7D2FE] rounded-xl p-3 flex items-start gap-2.5 text-xs text-[#100E26]">
            <Info className="w-4 h-4 text-[#4338CA] shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              Business rule enforced: Manual subscription creation defaults to{' '}
              <strong>Pending</strong>. Mark <strong>Paid</strong> only with verified
              payment evidence or an explicit complimentary/manual-paid workflow.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <SearchableSelect
              label="Payment Settlement Workflow"
              required
              value={settlementMode}
              onChange={handleSettlementModeChange}
              options={SETTLEMENT_MODE_OPTIONS}
            />

            <SearchableSelect
              label="Payment Status (System Controlled)"
              required
              value={paymentStatus}
              onChange={(val) => setPaymentStatus(val as PaymentStatus)}
              options={allowedPaymentStatuses}
            />
          </div>

          {settlementMode !== 'pending_invoice' && (
            <InputField
              label={
                settlementMode === 'verified_payment'
                  ? 'Verified Payment Reference / UTR'
                  : 'Complimentary Voucher / Approval Reference'
              }
              required
              placeholder={
                settlementMode === 'verified_payment'
                  ? 'e.g. RZP_PAY_881920 or NEFT_UTR_9910'
                  : 'e.g. COMP-EXHIBITION-2026-04'
              }
              value={paymentReference}
              onChange={(e) => {
                setPaymentReference(e.target.value);
                clearError('paymentReference');
              }}
              error={errors.paymentReference}
            />
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
            <SearchableSelect
              label="Subscription Status"
              required
              value={subscriptionStatus}
              onChange={(val) => {
                setSubscriptionStatus(val as SubscriptionStatus);
                clearError('cancellationReason');
              }}
              options={SUBSCRIPTION_STATUSES}
            />

            <div className="rounded-xl border border-[#E2E1EC] bg-[#F7F7FB] px-4 py-3 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#100E26]">
                  Auto-Renew
                </p>
                <p className="text-[11px] text-[#5A586E] mt-0.5">
                  {gatewaySupported
                    ? 'Gateway supports recurring charge mandates.'
                    : 'Disabled: Tenant gateway does not support Auto-Renew.'}
                </p>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={gatewaySupported ? autoRenew : false}
                aria-label="Toggle Auto-Renew"
                disabled={!gatewaySupported}
                onClick={() => setAutoRenew((prev) => !prev)}
                className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors focus:outline-none focus:ring-2 focus:ring-[#4E45D5] ${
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

          {subscriptionStatus === 'Cancelled' && (
            <TextareaField
              label="Cancellation Reason"
              required
              rows={2}
              placeholder="Required when status is Cancelled..."
              value={cancellationReason}
              onChange={(e) => {
                setCancellationReason(e.target.value);
                clearError('cancellationReason');
              }}
              error={errors.cancellationReason}
            />
          )}

          <TextareaField
            label="Manual Override / Assignment Reason (Audit Log)"
            required
            rows={2}
            placeholder="Explain why this subscription is being manually assigned..."
            value={overrideReason}
            onChange={(e) => {
              setOverrideReason(e.target.value);
              clearError('overrideReason');
            }}
            helperText="Every manual assignment is recorded chronologically in Audit History."
            error={errors.overrideReason}
          />
        </section>
      </div>
    </CommonDrawer>
  );
}
