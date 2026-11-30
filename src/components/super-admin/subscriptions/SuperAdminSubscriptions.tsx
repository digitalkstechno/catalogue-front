'use client';

import React, { useMemo, useState } from 'react';
import {
  Plus,
  Eye,
  Receipt,
  SlidersHorizontal,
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
import SubscriptionManageDrawer from './SubscriptionManageDrawer';
import { recordAuditLog } from '@/lib/superAdminAuditLogsData';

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

  // Read-Only View Drawer
  const [viewingSub, setViewingSub] = useState<SubscriptionRecord | null>(null);
  const [detailsTab, setDetailsTab] = useState<'overview' | 'invoices' | 'audit'>(
    'overview'
  );

  // Single Unified Manage Modal
  const [managingSub, setManagingSub] = useState<SubscriptionRecord | null>(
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
    recordAuditLog({
      userName: record.assignedBy || CURRENT_ADMIN_NAME,
      module: 'SUBSCRIPTION',
      activity: 'CREATED',
      details: `Subscription "${record.id}" (${record.clientName}) for plan "${record.planName}" (${record.billingCycle}) was assigned manually by Vikram Mehta`,
    });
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
    setDetailsTab(tab);
    setViewingSub(sub);
  };

  const handleSaveManage = (
    updated: SubscriptionRecord,
    toastMessage: string
  ) => {
    const previous = subscriptions.find((item) => item.id === updated.id);
    const changes: string[] = [];
    if (previous) {
      if (previous.planName !== updated.planName) {
        changes.push(`plan changed from "${previous.planName}" to "${updated.planName}"`);
      }
      if (previous.billingCycle !== updated.billingCycle) {
        changes.push(`billingCycle changed from "${previous.billingCycle}" to "${updated.billingCycle}"`);
      }
      if (previous.endDate !== updated.endDate) {
        changes.push(`endDate changed from "${previous.endDate}" to "${updated.endDate}"`);
      }
      if (previous.grandTotal !== updated.grandTotal) {
        changes.push(
          `grandTotal changed from "${formatCurrencyINR(previous.grandTotal)}" to "${formatCurrencyINR(updated.grandTotal)}"`
        );
      }
      if (previous.paymentStatus !== updated.paymentStatus) {
        changes.push(`paymentStatus changed from "${previous.paymentStatus}" to "${updated.paymentStatus}"`);
      }
      if (previous.subscriptionStatus !== updated.subscriptionStatus) {
        changes.push(
          `status changed from "${previous.subscriptionStatus}" to "${updated.subscriptionStatus}"`
        );
      }
      if (previous.autoRenew !== updated.autoRenew) {
        changes.push(
          `autoRenew changed from "${previous.autoRenew ? 'Enabled' : 'Disabled'}" to "${
            updated.autoRenew ? 'Enabled' : 'Disabled'
          }"`
        );
      }
    }

    const isCancelled =
      updated.subscriptionStatus === 'Cancelled' &&
      previous?.subscriptionStatus !== 'Cancelled';
    const isStatusOnly =
      !isCancelled &&
      previous &&
      previous.subscriptionStatus !== updated.subscriptionStatus &&
      changes.length === 1;

    recordAuditLog({
      userName: CURRENT_ADMIN_NAME,
      module: 'SUBSCRIPTION',
      activity: isCancelled ? 'CANCELLED' : isStatusOnly ? 'STATUS CHANGED' : 'UPDATED',
      details:
        changes.length > 0
          ? `Subscription "${updated.id}" (${updated.clientName}) was updated by Vikram Mehta: ${changes.join(', ')}`
          : `Subscription "${updated.id}" (${updated.clientName}) was updated by Vikram Mehta (${toastMessage})`,
    });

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
        </div>
      ),
    },
    {
      key: 'planName',
      header: 'Plan',
      width: '145px',
      render: (sub) => (
        <span className="inline-block px-2 py-0.5 rounded bg-[#EEF2FF] text-[#4338CA] border border-[#C7D2FE] text-xs font-semibold">
          {sub.planName}
        </span>
      ),
    },
    {
      key: 'period',
      header: 'Start / Renewal Date',
      width: '165px',
      render: (sub) => (
        <span className="text-xs font-semibold text-[#100E26] font-tabular whitespace-nowrap">
          {sub.startDate} → {sub.endDate}
        </span>
      ),
    },
    {
      key: 'grandTotal',
      header: 'Grand Total',
      width: '130px',
      render: (sub) => (
        <span className="font-bold text-xs text-[#100E26] font-tabular whitespace-nowrap">
          {formatCurrencyINR(sub.grandTotal)}
        </span>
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
      render: (sub) => (
        <div
          className="inline-flex items-center justify-end gap-1"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => handleOpenDetails(sub, 'overview')}
            title="View subscription details (read-only)"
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
            onClick={() => setManagingSub(sub)}
            title="Manage subscription (Renew, Plan, Extend, Discount, Pay, Pause, Cancel)"
            aria-label={`Manage actions for ${sub.id}`}
            className="p-1.5 rounded-lg text-[#5A586E] hover:text-[#4E45D5] hover:bg-[#EEF2FF] transition-colors"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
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

      <AssignSubscriptionDrawer
        isOpen={isAssignOpen}
        onClose={() => setIsAssignOpen(false)}
        nextSubscriptionId={nextSubscriptionId}
        currentAdminName={CURRENT_ADMIN_NAME}
        onSave={handleAssignSave}
      />

      {/* Read-Only View Drawer */}
      <SubscriptionDetailsDrawer
        key={`${viewingSub?.id ?? 'none'}-${detailsTab}`}
        subscription={viewingSub}
        initialTab={detailsTab}
        onClose={() => setViewingSub(null)}
      />

      {/* Unified Single Drawer (All Subscription Actions in One Place) */}
      <SubscriptionManageDrawer
        key={managingSub?.id ?? 'none'}
        isOpen={Boolean(managingSub)}
        subscription={managingSub}
        currentAdminName={CURRENT_ADMIN_NAME}
        onClose={() => setManagingSub(null)}
        onSaveAll={handleSaveManage}
      />
    </div>
  );
}
