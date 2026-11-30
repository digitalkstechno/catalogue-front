'use client';

import React, { useMemo, useState } from 'react';
import {
  Plus,
  CreditCard,
  Eye,
  Receipt,
  MoreHorizontal,
  RefreshCw,
  ArrowUpDown,
  CalendarPlus,
  Percent,
  PauseCircle,
  PlayCircle,
  Ban,
} from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import CommonTable from '@/components/CommonTable';
import FilterDropdown from '@/components/FilterDropdown';
import StatusBadge from '@/components/StatusBadge';
import { TableColumn } from '@/types';
import { formatCurrencyINR } from '@/lib/sampleData';
import { useToast } from '@/hooks/useToast';
import {
  INITIAL_SUBSCRIPTIONS,
  PAYMENT_STATUSES,
  PLAN_CATALOG_LIST,
  SUBSCRIPTION_STATUSES,
  SubscriptionRecord,
  getPaymentStatusVariant,
  getSubscriptionStatusVariant,
} from '@/lib/superAdminSubscriptionsData';
import AssignSubscriptionDrawer from './AssignSubscriptionDrawer';
import SubscriptionDetailsDrawer from './SubscriptionDetailsDrawer';
import SubscriptionActionModal, {
  SubscriptionActionKind,
} from './SubscriptionActionModal';

const CURRENT_ADMIN_NAME = 'Vikram Mehta (Super Admin)';

export default function SuperAdminSubscriptions() {
  const { showToast } = useToast();

  const [subscriptions, setSubscriptions] = useState<SubscriptionRecord[]>(
    INITIAL_SUBSCRIPTIONS
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [planFilter, setPlanFilter] = useState('all');

  // Assign Drawer
  const [isAssignOpen, setIsAssignOpen] = useState(false);

  // Details Drawer
  const [viewingSub, setViewingSub] = useState<SubscriptionRecord | null>(null);
  const [detailsTab, setDetailsTab] = useState<'overview' | 'invoices' | 'audit'>(
    'overview'
  );

  // Row Overflow Menu & Action Modal
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [actionTarget, setActionTarget] = useState<SubscriptionRecord | null>(
    null
  );
  const [actionKind, setActionKind] = useState<SubscriptionActionKind | null>(
    null
  );

  const nextSubscriptionId = useMemo(() => {
    const num = 141 + subscriptions.length;
    return `SUB-2026-0${num}`;
  }, [subscriptions.length]);

  const filteredSubscriptions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return subscriptions.filter((item) => {
      if (
        statusFilter !== 'all' &&
        item.subscriptionStatus !== statusFilter
      ) {
        return false;
      }
      if (
        paymentFilter !== 'all' &&
        item.paymentStatus !== paymentFilter
      ) {
        return false;
      }
      if (planFilter !== 'all' && item.planId !== planFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.id.toLowerCase().includes(q) ||
        item.clientName.toLowerCase().includes(q) ||
        item.clientId.toLowerCase().includes(q) ||
        item.planName.toLowerCase().includes(q) ||
        item.assignedBy.toLowerCase().includes(q)
      );
    });
  }, [subscriptions, searchQuery, statusFilter, paymentFilter, planFilter]);

  const handleAssignSave = (record: SubscriptionRecord) => {
    setSubscriptions((prev) => [record, ...prev]);
    setIsAssignOpen(false);
    showToast(
      'success',
      'Subscription assigned manually',
      `${record.id} for ${record.clientName} created (${record.paymentStatus}). Audit log recorded.`
    );
  };

  const handleOpenDetails = (
    sub: SubscriptionRecord,
    tab: 'overview' | 'invoices' | 'audit' = 'overview'
  ) => {
    setOpenMenuId(null);
    setDetailsTab(tab);
    setViewingSub(sub);
  };

  const handleTriggerAction = (
    kind: SubscriptionActionKind,
    sub: SubscriptionRecord
  ) => {
    setOpenMenuId(null);
    setActionTarget(sub);
    setActionKind(kind);
  };

  const handleActionSubmit = (
    updated: SubscriptionRecord,
    _actionTitle: string,
    toastMessage: string
  ) => {
    setSubscriptions((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item))
    );
    if (viewingSub?.id === updated.id) {
      setViewingSub(updated);
    }
    showToast('success', toastMessage);
  };

  const statusOptions = [
    { label: 'All Statuses', value: 'all' },
    ...SUBSCRIPTION_STATUSES.map((s) => ({ label: s, value: s })),
  ];

  const paymentOptions = [
    { label: 'All Payments', value: 'all' },
    ...PAYMENT_STATUSES.map((p) => ({ label: p, value: p })),
  ];

  const planOptions = [
    { label: 'All Plans', value: 'all' },
    ...PLAN_CATALOG_LIST.map((p) => ({ label: p.name, value: p.id })),
  ];

  const columns: TableColumn<SubscriptionRecord>[] = [
    {
      key: 'id',
      header: 'Subscription ID',
      width: '150px',
      render: (sub) => (
        <div>
          <span className="font-bold text-xs text-[#100E26] font-tabular">
            {sub.id}
          </span>
          <p className="text-[11px] text-[#5A586E] truncate max-w-[145px]">
            {sub.assignedBy}
          </p>
        </div>
      ),
    },
    {
      key: 'clientName',
      header: 'Client',
      width: '175px',
      render: (sub) => (
        <div className="max-w-[170px]">
          <p
            className="font-semibold text-xs text-[#100E26] truncate"
            title={sub.clientName}
          >
            {sub.clientName}
          </p>
          <p className="text-[11px] text-[#5A586E] truncate">
            {sub.clientId} · {sub.clientCity}
          </p>
        </div>
      ),
    },
    {
      key: 'planName',
      header: 'Plan & Cycle',
      width: '145px',
      render: (sub) => (
        <div>
          <span className="inline-block px-2 py-0.5 rounded bg-[#EEF2FF] text-[#4338CA] border border-[#C7D2FE] text-xs font-semibold">
            {sub.planName}
          </span>
          <p className="text-[11px] text-[#5A586E] mt-0.5">
            {sub.billingCycle} ·{' '}
            {sub.autoRenew ? 'Auto-Renew On' : 'Auto-Renew Off'}
          </p>
        </div>
      ),
    },
    {
      key: 'period',
      header: 'Start / Renewal Date',
      width: '160px',
      render: (sub) => (
        <div className="text-xs font-tabular">
          <p className="font-semibold text-[#100E26]">
            {sub.startDate} → {sub.endDate}
          </p>
          <p className="text-[11px] text-[#5A586E]">
            {sub.trialEndDate
              ? `Trial: ${sub.trialStartDate} - ${sub.trialEndDate}`
              : sub.graceDaysRemaining !== undefined
              ? `Grace left: ${sub.graceDaysRemaining} days`
              : 'Standard term'}
          </p>
        </div>
      ),
    },
    {
      key: 'grandTotal',
      header: 'Grand Total (GST)',
      width: '165px',
      render: (sub) => (
        <div>
          <p className="font-bold text-xs text-[#100E26] font-tabular">
            {formatCurrencyINR(sub.grandTotal)}
          </p>
          <p className="text-[11px] text-[#5A586E] font-tabular">
            Taxable {formatCurrencyINR(sub.taxableAmount)} + GST{' '}
            {formatCurrencyINR(sub.gstAmount)}
          </p>
        </div>
      ),
    },
    {
      key: 'paymentStatus',
      header: 'Payment Status',
      width: '130px',
      render: (sub) => (
        <StatusBadge
          label={sub.paymentStatus}
          variant={getPaymentStatusVariant(sub.paymentStatus)}
          size="sm"
        />
      ),
    },
    {
      key: 'subscriptionStatus',
      header: 'Sub Status',
      width: '125px',
      render: (sub) => (
        <StatusBadge
          label={sub.subscriptionStatus}
          variant={getSubscriptionStatusVariant(sub.subscriptionStatus)}
          size="sm"
        />
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      width: '125px',
      align: 'right',
      sticky: 'right',
      render: (sub) => {
        const isMenuOpen = openMenuId === sub.id;
        const isPaused = sub.subscriptionStatus === 'Suspended';
        const isCancelled = sub.subscriptionStatus === 'Cancelled';

        return (
          <div
            className="inline-flex items-center justify-end gap-1 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => handleOpenDetails(sub, 'overview')}
              title="View full subscription details"
              aria-label={`View subscription ${sub.id}`}
              className="p-1.5 rounded-lg text-[#5A586E] hover:text-[#100E26] hover:bg-[#F7F7FB] transition-colors"
            >
              <Eye className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => handleOpenDetails(sub, 'invoices')}
              title="View invoice and payment history"
              aria-label={`View invoices for ${sub.id}`}
              className="p-1.5 rounded-lg text-[#5A586E] hover:text-[#4E45D5] hover:bg-[#EEF2FF] transition-colors"
            >
              <Receipt className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setOpenMenuId(isMenuOpen ? null : sub.id)}
              title="More subscription actions"
              aria-label={`Actions for ${sub.id}`}
              aria-expanded={isMenuOpen}
              className="p-1.5 rounded-lg text-[#5A586E] hover:text-[#100E26] hover:bg-[#F7F7FB] transition-colors"
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>

            {isMenuOpen && (
              <div className="absolute right-0 top-9 z-40 w-52 bg-white border border-[#E2E1EC] rounded-xl shadow-xl p-1.5 text-left animate-in fade-in-50 zoom-in-95 duration-100">
                <button
                  type="button"
                  onClick={() => handleTriggerAction('renew', sub)}
                  className="w-full px-2.5 py-2 rounded-lg text-xs font-medium text-[#100E26] hover:bg-[#F7F7FB] flex items-center gap-2"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-[#4E45D5]" />
                  Renew
                </button>
                <button
                  type="button"
                  onClick={() => handleTriggerAction('change_plan', sub)}
                  className="w-full px-2.5 py-2 rounded-lg text-xs font-medium text-[#100E26] hover:bg-[#F7F7FB] flex items-center gap-2"
                >
                  <ArrowUpDown className="w-3.5 h-3.5 text-[#4E45D5]" />
                  Upgrade / Downgrade
                </button>
                <button
                  type="button"
                  onClick={() => handleTriggerAction('extend', sub)}
                  className="w-full px-2.5 py-2 rounded-lg text-xs font-medium text-[#100E26] hover:bg-[#F7F7FB] flex items-center gap-2"
                >
                  <CalendarPlus className="w-3.5 h-3.5 text-[#4E45D5]" />
                  Extend Expiry
                </button>
                <button
                  type="button"
                  onClick={() => handleTriggerAction('discount', sub)}
                  className="w-full px-2.5 py-2 rounded-lg text-xs font-medium text-[#100E26] hover:bg-[#F7F7FB] flex items-center gap-2"
                >
                  <Percent className="w-3.5 h-3.5 text-[#4E45D5]" />
                  Apply Approved Discount
                </button>
                <button
                  type="button"
                  onClick={() => handleTriggerAction('record_payment', sub)}
                  className="w-full px-2.5 py-2 rounded-lg text-xs font-medium text-[#047857] hover:bg-[#ECFDF5] flex items-center gap-2"
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  Verify / Complimentary Pay
                </button>
                {!isCancelled && (
                  <button
                    type="button"
                    onClick={() => handleTriggerAction('toggle_pause', sub)}
                    className="w-full px-2.5 py-2 rounded-lg text-xs font-medium text-[#B45309] hover:bg-[#FFFBEB] flex items-center gap-2"
                  >
                    {isPaused ? (
                      <PlayCircle className="w-3.5 h-3.5" />
                    ) : (
                      <PauseCircle className="w-3.5 h-3.5" />
                    )}
                    {isPaused ? 'Resume Subscription' : 'Pause / Suspend'}
                  </button>
                )}
                {!isCancelled && (
                  <button
                    type="button"
                    onClick={() => handleTriggerAction('cancel', sub)}
                    className="w-full px-2.5 py-2 rounded-lg text-xs font-medium text-[#BE123C] hover:bg-[#FFF1F2] flex items-center gap-2"
                  >
                    <Ban className="w-3.5 h-3.5" />
                    Cancel Subscription
                  </button>
                )}
              </div>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div
      className="space-y-6"
      onClick={() => {
        if (openMenuId) setOpenMenuId(null);
      }}
    >
      <PageHeader
        title="Subscription Management"
        description="Track each tenant's purchased, trial, manually assigned, renewed, upgraded, downgraded, or cancelled subscription."
        actions={
          <button
            type="button"
            onClick={() => setIsAssignOpen(true)}
            className="h-10 px-4 rounded-xl bg-[#4E45D5] hover:bg-[#6860EF] text-white text-xs font-semibold inline-flex items-center gap-2 shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            Assign Plan Manually
          </button>
        }
      />

      {/* Subscriptions Table */}
      <CommonTable<SubscriptionRecord>
        columns={columns}
        data={filteredSubscriptions}
        searchValue={searchQuery}
        onSearch={setSearchQuery}
        searchPlaceholder="Search ID, client, plan, or admin..."
        keyExtractor={(item) => item.id}
        onRowClick={(item) => handleOpenDetails(item, 'overview')}
        filters={
          <>
            <FilterDropdown
              label="Plan"
              options={planOptions}
              selected={planFilter}
              onSelect={setPlanFilter}
            />
            <FilterDropdown
              label="Status"
              options={statusOptions}
              selected={statusFilter}
              onSelect={setStatusFilter}
            />
            <FilterDropdown
              label="Payment"
              options={paymentOptions}
              selected={paymentFilter}
              onSelect={setPaymentFilter}
            />
          </>
        }
      />

      {/* Assign Plan Manually Drawer */}
      <AssignSubscriptionDrawer
        isOpen={isAssignOpen}
        onClose={() => setIsAssignOpen(false)}
        nextSubscriptionId={nextSubscriptionId}
        currentAdminName={CURRENT_ADMIN_NAME}
        onSave={handleAssignSave}
      />

      {/* View Full Record, Invoice & Audit History Drawer */}
      <SubscriptionDetailsDrawer
        key={`${viewingSub?.id ?? 'none'}-${detailsTab}`}
        subscription={viewingSub}
        initialTab={detailsTab}
        onClose={() => setViewingSub(null)}
        onTriggerAction={handleTriggerAction}
      />

      {/* Row / Drawer Override Action Modal */}
      <SubscriptionActionModal
        key={`${actionTarget?.id ?? 'none'}-${actionKind ?? 'none'}`}
        isOpen={Boolean(actionTarget && actionKind)}
        actionKind={actionKind}
        subscription={actionTarget}
        currentAdminName={CURRENT_ADMIN_NAME}
        onClose={() => {
          setActionTarget(null);
          setActionKind(null);
        }}
        onSubmit={handleActionSubmit}
      />
    </div>
  );
}
