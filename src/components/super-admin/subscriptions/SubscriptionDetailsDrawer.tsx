'use client';

import React, { useState } from 'react';
import {
  RefreshCw,
  ArrowUpDown,
  CalendarPlus,
  Percent,
  PauseCircle,
  PlayCircle,
  Ban,
  Receipt,
  History,
  FileText,
  CreditCard,
} from 'lucide-react';
import CommonDrawer from '@/components/CommonDrawer';
import StatusBadge from '@/components/StatusBadge';
import {
  DEFAULT_GRACE_AND_LOCK_POLICY,
  SubscriptionRecord,
  getPaymentStatusVariant,
  getSubscriptionStatusVariant,
} from '@/lib/superAdminSubscriptionsData';
import { formatCurrencyINR } from '@/lib/sampleData';
import { SubscriptionActionKind } from './SubscriptionActionModal';

interface SubscriptionDetailsDrawerProps {
  subscription: SubscriptionRecord | null;
  initialTab?: 'overview' | 'invoices' | 'audit';
  onClose: () => void;
  onTriggerAction: (
    kind: SubscriptionActionKind,
    sub: SubscriptionRecord
  ) => void;
}

export default function SubscriptionDetailsDrawer({
  subscription,
  initialTab = 'overview',
  onClose,
  onTriggerAction,
}: SubscriptionDetailsDrawerProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'invoices' | 'audit'>(
    initialTab
  );

  if (!subscription) return null;

  const isPaused = subscription.subscriptionStatus === 'Suspended';
  const isCancelled = subscription.subscriptionStatus === 'Cancelled';
  const canRecordPayment =
    subscription.paymentStatus === 'Pending' ||
    subscription.paymentStatus === 'Failed' ||
    subscription.paymentStatus === 'Partially Paid';

  const discountLabel =
    subscription.discountType === 'None'
      ? 'None'
      : subscription.discountType === 'Percentage'
      ? `${subscription.discountValue}%${subscription.discountApprovalRef ? ` (${subscription.discountApprovalRef})` : ''}`
      : `${formatCurrencyINR(subscription.discountValue)}${subscription.discountApprovalRef ? ` (${subscription.discountApprovalRef})` : ''}`;

  return (
    <CommonDrawer
      isOpen={Boolean(subscription)}
      onClose={onClose}
      title={`${subscription.id} — ${subscription.clientName}`}
      description={`${subscription.planName} · ${subscription.billingCycle} · Assigned by ${subscription.assignedBy}`}
      width="2xl"
      footerActions={
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge
            label={subscription.subscriptionStatus}
            variant={getSubscriptionStatusVariant(
              subscription.subscriptionStatus
            )}
            size="sm"
          />
          <StatusBadge
            label={`Payment: ${subscription.paymentStatus}`}
            variant={getPaymentStatusVariant(subscription.paymentStatus)}
            size="sm"
          />
        </div>
      }
    >
      <div className="space-y-5">
        {/* Action Bar */}
        <div className="flex flex-wrap items-center gap-2 bg-[#F7F7FB] border border-[#E2E1EC] rounded-xl p-3">
          <button
            type="button"
            onClick={() => onTriggerAction('renew', subscription)}
            className="h-8 px-3 rounded-lg border border-[#E2E1EC] bg-white hover:bg-[#EEF2FF] text-xs font-semibold text-[#100E26] inline-flex items-center gap-1.5 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#4E45D5]" />
            Renew
          </button>

          <button
            type="button"
            onClick={() => onTriggerAction('change_plan', subscription)}
            className="h-8 px-3 rounded-lg border border-[#E2E1EC] bg-white hover:bg-[#EEF2FF] text-xs font-semibold text-[#100E26] inline-flex items-center gap-1.5 transition-colors"
          >
            <ArrowUpDown className="w-3.5 h-3.5 text-[#4E45D5]" />
            Upgrade / Downgrade
          </button>

          <button
            type="button"
            onClick={() => onTriggerAction('extend', subscription)}
            className="h-8 px-3 rounded-lg border border-[#E2E1EC] bg-white hover:bg-[#EEF2FF] text-xs font-semibold text-[#100E26] inline-flex items-center gap-1.5 transition-colors"
          >
            <CalendarPlus className="w-3.5 h-3.5 text-[#4E45D5]" />
            Extend Expiry
          </button>

          <button
            type="button"
            onClick={() => onTriggerAction('discount', subscription)}
            className="h-8 px-3 rounded-lg border border-[#E2E1EC] bg-white hover:bg-[#EEF2FF] text-xs font-semibold text-[#100E26] inline-flex items-center gap-1.5 transition-colors"
          >
            <Percent className="w-3.5 h-3.5 text-[#4E45D5]" />
            Apply Discount
          </button>

          {!isCancelled && (
            <button
              type="button"
              onClick={() => onTriggerAction('toggle_pause', subscription)}
              className="h-8 px-3 rounded-lg border border-[#E2E1EC] bg-white hover:bg-[#FFFBEB] text-xs font-semibold text-[#100E26] inline-flex items-center gap-1.5 transition-colors"
            >
              {isPaused ? (
                <PlayCircle className="w-3.5 h-3.5 text-[#047857]" />
              ) : (
                <PauseCircle className="w-3.5 h-3.5 text-[#B45309]" />
              )}
              {isPaused ? 'Resume' : 'Pause'}
            </button>
          )}

          {canRecordPayment && (
            <button
              type="button"
              onClick={() => onTriggerAction('record_payment', subscription)}
              className="h-8 px-3 rounded-lg border border-[#A7F3D0] bg-[#ECFDF5] hover:bg-[#D1FAE5] text-xs font-semibold text-[#047857] inline-flex items-center gap-1.5 transition-colors"
            >
              <CreditCard className="w-3.5 h-3.5" />
              Verify / Complimentary Pay
            </button>
          )}

          {!isCancelled && (
            <button
              type="button"
              onClick={() => onTriggerAction('cancel', subscription)}
              className="h-8 px-3 rounded-lg border border-[#FECDD3] bg-[#FFF1F2] hover:bg-[#FFE4E6] text-xs font-semibold text-[#BE123C] inline-flex items-center gap-1.5 transition-colors ml-auto"
            >
              <Ban className="w-3.5 h-3.5" />
              Cancel Subscription
            </button>
          )}
        </div>

        {/* Navigation Tabs */}
        <div
          role="tablist"
          aria-label="Subscription detail tabs"
          className="inline-flex items-center bg-[#F7F7FB] border border-[#E2E1EC] rounded-xl p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'overview'}
            onClick={() => setActiveTab('overview')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
              activeTab === 'overview'
                ? 'bg-white text-[#100E26] shadow-xs'
                : 'text-[#5A586E] hover:text-[#100E26]'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            Subscription Fields
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'invoices'}
            onClick={() => setActiveTab('invoices')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
              activeTab === 'invoices'
                ? 'bg-white text-[#100E26] shadow-xs'
                : 'text-[#5A586E] hover:text-[#100E26]'
            }`}
          >
            <Receipt className="w-3.5 h-3.5" />
            Invoices & Payments ({subscription.invoices.length})
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'audit'}
            onClick={() => setActiveTab('audit')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
              activeTab === 'audit'
                ? 'bg-white text-[#100E26] shadow-xs'
                : 'text-[#5A586E] hover:text-[#100E26]'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            Audit History ({subscription.auditHistory.length})
          </button>
        </div>

        {/* Tab 1: Complete 17-Field Record */}
        {activeTab === 'overview' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <FieldCell label="Subscription ID" value={subscription.id} mono />
              <FieldCell
                label="Client"
                value={`${subscription.clientName} (${subscription.clientId})`}
              />
              <FieldCell label="Plan" value={subscription.planName} />
              <FieldCell
                label="Billing Cycle"
                value={subscription.billingCycle}
              />
              <FieldCell label="Start Date" value={subscription.startDate} mono />
              <FieldCell
                label="End / Renewal Date"
                value={subscription.endDate}
                mono
              />
              <FieldCell
                label="Trial Start / End"
                value={
                  subscription.trialStartDate || subscription.trialEndDate
                    ? `${subscription.trialStartDate || '—'} to ${subscription.trialEndDate || '—'}`
                    : 'Not applicable'
                }
              />
              <FieldCell
                label="Auto-Renew"
                value={
                  !subscription.gatewaySupportsAutoRenew
                    ? 'Unsupported by gateway'
                    : subscription.autoRenew
                    ? 'Enabled'
                    : 'Disabled'
                }
              />
              <FieldCell label="Assigned By" value={subscription.assignedBy} />
            </div>

            {/* Pricing Breakdown */}
            <div className="border border-[#E2E1EC] rounded-xl p-4 bg-[#F7F7FB] space-y-3">
              <p className="text-xs font-bold text-[#100E26]">
                Amount & Tax Breakdown (System Calculated)
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                <div>
                  <p className="text-[11px] text-[#5A586E]">Base Amount</p>
                  <p className="text-sm font-bold text-[#100E26] font-tabular mt-0.5">
                    {formatCurrencyINR(subscription.baseAmount)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#5A586E]">Discount</p>
                  <p className="text-sm font-semibold text-[#100E26] font-tabular mt-0.5">
                    {discountLabel}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#5A586E]">Taxable Amount</p>
                  <p className="text-sm font-bold text-[#100E26] font-tabular mt-0.5">
                    {formatCurrencyINR(subscription.taxableAmount)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#5A586E]">
                    GST ({DEFAULT_GRACE_AND_LOCK_POLICY.gstRatePercent}%)
                  </p>
                  <p className="text-sm font-bold text-[#100E26] font-tabular mt-0.5">
                    {formatCurrencyINR(subscription.gstAmount)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#5A586E]">Grand Total</p>
                  <p className="text-base font-bold text-[#4E45D5] font-tabular mt-0.5">
                    {formatCurrencyINR(subscription.grandTotal)}
                  </p>
                </div>
              </div>
            </div>

            {/* Payment & Cancellation */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="border border-[#E2E1EC] rounded-xl p-3.5 bg-white">
                <p className="text-[11px] font-semibold text-[#5A586E]">
                  Payment Verification Mode
                </p>
                <p className="text-xs font-semibold text-[#100E26] mt-1">
                  {subscription.paymentSettlementMode === 'pending_invoice'
                    ? 'Pending Invoice (Not yet verified)'
                    : subscription.paymentSettlementMode === 'verified_payment'
                    ? 'Verified Payment Gateway / Bank Ref'
                    : 'Explicit Complimentary / Manual-Paid Workflow'}
                </p>
                {subscription.paymentReference && (
                  <p className="text-[11px] text-[#5A586E] mt-1 font-tabular">
                    Ref: {subscription.paymentReference}
                  </p>
                )}
              </div>

              <div className="border border-[#E2E1EC] rounded-xl p-3.5 bg-white">
                <p className="text-[11px] font-semibold text-[#5A586E]">
                  Cancellation Reason
                </p>
                <p className="text-xs text-[#100E26] mt-1 leading-relaxed">
                  {subscription.cancellationReason || 'Not cancelled'}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Invoice & Payment History */}
        {activeTab === 'invoices' && (
          <div className="space-y-3">
            {subscription.invoices.map((inv) => (
              <div
                key={inv.invoiceId}
                className="border border-[#E2E1EC] rounded-xl p-4 bg-white space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-[#100E26] font-tabular">
                      {inv.invoiceId}
                    </p>
                    <p className="text-xs text-[#5A586E]">
                      Period: {inv.billingPeriod} · Issued: {inv.issuedDate} · Due:{' '}
                      {inv.dueDate}
                    </p>
                  </div>
                  <StatusBadge
                    label={inv.paymentStatus}
                    variant={getPaymentStatusVariant(inv.paymentStatus)}
                    size="sm"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#E2E1EC] text-xs">
                  <div>
                    <span className="text-[#5A586E]">Taxable:</span>{' '}
                    <span className="font-semibold text-[#100E26] font-tabular">
                      {formatCurrencyINR(inv.taxableAmount)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#5A586E]">GST:</span>{' '}
                    <span className="font-semibold text-[#100E26] font-tabular">
                      {formatCurrencyINR(inv.gstAmount)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#5A586E]">Grand Total:</span>{' '}
                    <span className="font-bold text-[#4E45D5] font-tabular">
                      {formatCurrencyINR(inv.grandTotal)}
                    </span>
                  </div>
                </div>

                <div className="text-[11px] text-[#5A586E] flex flex-wrap justify-between gap-2">
                  <span>Method: {inv.paymentMethod}</span>
                  {inv.transactionRef && (
                    <span className="font-tabular">Ref: {inv.transactionRef}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tab 3: Audit History */}
        {activeTab === 'audit' && (
          <div className="space-y-3">
            {subscription.auditHistory.map((entry) => (
              <div
                key={entry.id}
                className="border border-[#E2E1EC] rounded-xl p-4 bg-white space-y-1.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#100E26]">
                    {entry.action}
                  </span>
                  <span className="text-[11px] text-[#5A586E] font-tabular">
                    {entry.timestamp}
                  </span>
                </div>
                <p className="text-xs text-[#100E26] leading-relaxed">
                  <strong>Reason:</strong> {entry.reason}
                </p>
                <p className="text-[11px] text-[#5A586E]">{entry.changes}</p>
                <p className="text-[11px] font-semibold text-[#4338CA]">
                  Performed by: {entry.performedBy}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </CommonDrawer>
  );
}

function FieldCell({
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
        className={`text-xs font-semibold text-[#100E26] mt-1 ${
          mono ? 'font-tabular' : ''
        }`}
      >
        {value}
      </p>
    </div>
  );
}
