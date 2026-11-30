'use client';

import React, { useEffect, useState } from 'react';
import {
  Plus,
  Pencil,
  Copy,
  Eye,
  MoreHorizontal,
  CheckCircle2,
  PauseCircle,
  Archive,
  Columns3,
  ShieldAlert,
} from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import CommonTable from '@/components/CommonTable';
import FilterDropdown from '@/components/FilterDropdown';
import StatusBadge from '@/components/StatusBadge';
import ConfirmationModal from '@/components/ConfirmationModal';
import { StatusVariant, TableColumn } from '@/types';
import { formatCurrencyINR } from '@/lib/sampleData';
import { useToast } from '@/hooks/useToast';
import {
  FEATURE_ACCESS_ITEMS,
  INITIAL_SUBSCRIPTION_PLANS,
  PlanStatus,
  SubscriptionPlan,
  formatLimitValue,
} from '@/lib/superAdminPlansData';
import PlanFormDrawer from '@/components/super-admin/subscription-plan/PlanFormDrawer';
import PreviewPricingCardModal from '@/components/super-admin/subscription-plan/PreviewPricingCardModal';
import ComparePlansModal from '@/components/super-admin/subscription-plan/ComparePlansModal';

const STATUS_VARIANT_MAP: Record<PlanStatus, StatusVariant> = {
  Active: 'green',
  Draft: 'amber',
  Archived: 'slate',
};

const STATUS_FILTER_OPTIONS = [
  { label: 'All Status', value: 'all' },
  { label: 'Draft', value: 'Draft' },
  { label: 'Active', value: 'Active' },
  { label: 'Archived', value: 'Archived' },
];

const BILLING_FILTER_OPTIONS = [
  { label: 'All Billing', value: 'all' },
  { label: 'Monthly', value: 'Monthly' },
  { label: 'Quarterly', value: 'Quarterly' },
  { label: 'Half-yearly', value: 'Half-yearly' },
  { label: 'Yearly', value: 'Yearly' },
  { label: 'Custom', value: 'Custom' },
];

export default function SubscriptionPlanPage() {
  const { showToast } = useToast();

  const [plans, setPlans] = useState<SubscriptionPlan[]>(INITIAL_SUBSCRIPTION_PLANS);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [billingFilter, setBillingFilter] = useState('all');

  // Create / Edit / Duplicate Drawer
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerMode, setDrawerMode] = useState<'create' | 'edit' | 'duplicate'>('create');
  const [editingPlan, setEditingPlan] = useState<SubscriptionPlan | null>(null);

  // Preview & Compare Modals
  const [previewPlan, setPreviewPlan] = useState<SubscriptionPlan | null>(null);
  const [compareOpen, setCompareOpen] = useState(false);

  // Fixed-position Row Overflow Menu
  const [openMenu, setOpenMenu] = useState<{
    plan: SubscriptionPlan;
    top: number;
    right: number;
  } | null>(null);

  // Status Action Confirmation Modal
  const [statusModal, setStatusModal] = useState<{
    type: 'activate' | 'deactivate' | 'archive';
    plan: SubscriptionPlan;
  } | null>(null);

  useEffect(() => {
    if (!openMenu) return;
    const closeMenu = () => setOpenMenu(null);
    window.addEventListener('click', closeMenu);
    window.addEventListener('scroll', closeMenu, true);
    return () => {
      window.removeEventListener('click', closeMenu);
      window.removeEventListener('scroll', closeMenu, true);
    };
  }, [openMenu]);

  const handleOpenCreate = () => {
    setDrawerMode('create');
    setEditingPlan(null);
    setDrawerOpen(true);
  };

  const handleOpenEdit = (plan: SubscriptionPlan) => {
    setDrawerMode('edit');
    setEditingPlan(plan);
    setDrawerOpen(true);
  };

  const handleOpenDuplicate = (plan: SubscriptionPlan) => {
    setDrawerMode('duplicate');
    setEditingPlan(plan);
    setDrawerOpen(true);
  };

  const handleSavePlan = (data: Omit<SubscriptionPlan, 'id'> & { id?: string }) => {
    if (drawerMode === 'edit' && data.id) {
      setPlans((prev) =>
        prev.map((p) => (p.id === data.id ? { ...data, id: data.id } : p))
      );
      showToast('success', 'Plan updated', `${data.planName} (${data.planCode}) saved.`);
    } else {
      const created: SubscriptionPlan = {
        ...data,
        id: `plan-${Date.now()}`,
      };
      setPlans((prev) => [...prev, created]);
      showToast(
        'success',
        drawerMode === 'duplicate' ? 'Plan duplicated' : 'Plan created',
        `${data.planName} (${data.planCode}) added.`
      );
    }
    setDrawerOpen(false);
    setEditingPlan(null);
  };

  const handleConfirmStatusAction = () => {
    if (!statusModal) return;
    const { type, plan } = statusModal;
    const nextStatus: PlanStatus =
      type === 'activate' ? 'Active' : type === 'deactivate' ? 'Draft' : 'Archived';

    setPlans((prev) =>
      prev.map((p) =>
        p.id === plan.id
          ? {
              ...p,
              planStatus: nextStatus,
              planVisibility: type === 'archive' ? false : p.planVisibility,
            }
          : p
      )
    );

    showToast(
      'success',
      `Plan ${type}d`,
      `${plan.planName} status changed to ${nextStatus}.`
    );
    setStatusModal(null);
  };

  const columns: TableColumn<SubscriptionPlan>[] = [
    {
      key: 'planName',
      header: 'Plan Name',
      width: '170px',
      render: (plan) => (
        <div className="flex items-center gap-2 py-1">
          {/* {plan.sortOrder !== null && (
            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#F7F7FB] text-[#5A586E] border border-[#E2E1EC] font-tabular">
              #{plan.sortOrder}
            </span>
          )} */}
          <span className="text-[13px] font-bold text-[#100E26]">{plan.planName}</span>
        </div>
      ),
    },
    {
      key: 'planCode',
      header: 'Plan Code',
      width: '185px',
      render: (plan) => (
        <span className="inline-block px-2 py-1 rounded-md bg-[#F7F7FB] border border-[#E2E1EC] text-[11px] font-mono font-semibold text-[#4E45D5]">
          {plan.planCode}
        </span>
      ),
    },
    {
      key: 'pricing',
      header: 'Pricing & Billing',
      width: '185px',
      render: (plan) => (
        <div className="text-xs space-y-1 py-1">
          <div className="font-bold text-[#100E26] font-tabular">
            {formatCurrencyINR(plan.basePrice)}{' '}
            <span className="font-normal text-[#5A586E]">/ {plan.billingPeriod}</span>
          </div>
          <div className="text-[11px] text-[#5A586E] font-tabular">
            GST {plan.gstRate}% • {plan.trialDays > 0 ? `${plan.trialDays}d trial` : 'No trial'}
          </div>
        </div>
      ),
    },
    {
      key: 'limits',
      header: 'Usage Limits',
      width: '260px',
      render: (plan) => (
        <div className="text-[11px] text-[#5A586E] space-y-1 py-1 font-tabular">
          <div>
            Users: <span className="font-semibold text-[#100E26]">{formatLimitValue(plan.maxTenantUsers)}</span> • Products:{' '}
            <span className="font-semibold text-[#100E26]">{formatLimitValue(plan.maxProducts)}</span>
          </div>
          <div>
            Cats: <span className="font-semibold text-[#100E26]">{formatLimitValue(plan.maxCategories)}</span> • Catalogues:{' '}
            <span className="font-semibold text-[#100E26]">{formatLimitValue(plan.maxCatalogues)}</span>
          </div>
          <div>
            Storage:{' '}
            <span className="font-semibold text-[#100E26]">
              {plan.storageLimit} {plan.storageUnit}
            </span>{' '}
            • Orders/Inq:{' '}
            <span className="font-semibold text-[#100E26]">
              {formatLimitValue(plan.monthlyOrdersInquiries)}
            </span>
          </div>
        </div>
      ),
    },
    {
      key: 'features',
      header: 'Feature Access',
      width: '130px',
      render: (plan) => {
        const enabledCount = FEATURE_ACCESS_ITEMS.filter(
          (f) => plan.featureAccess[f.key]
        ).length;
        return (
          <span className="text-xs font-semibold text-[#100E26] font-tabular">
            {enabledCount} / {FEATURE_ACCESS_ITEMS.length} enabled
          </span>
        );
      },
    },
    {
      key: 'status',
      header: 'Status',
      width: '120px',
      render: (plan) => (
        <StatusBadge
          variant={STATUS_VARIANT_MAP[plan.planStatus]}
          label={plan.planStatus}
          showDot
        />
      ),
    },
    {
      key: 'visibility',
      header: 'Visibility',
      width: '120px',
      render: (plan) => (
        <StatusBadge
          variant={plan.planVisibility ? 'blue' : 'slate'}
          label={plan.planVisibility ? 'Visible' : 'Hidden'}
          showDot
        />
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      width: '130px',
      align: 'right',
      render: (plan) => {
        const menuOpen = openMenu?.plan.id === plan.id;
        return (
          <div className="inline-flex items-center justify-end gap-1">
            <button
              type="button"
              onClick={() => setPreviewPlan(plan)}
              className="h-8 w-8 inline-flex items-center justify-center rounded-lg text-[#5A586E] hover:text-[#4E45D5] hover:bg-[#EEF2FF] transition-colors cursor-pointer"
              title="Preview pricing card"
              aria-label={`Preview ${plan.planName}`}
            >
              <Eye className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => handleOpenEdit(plan)}
              className="h-8 w-8 inline-flex items-center justify-center rounded-lg text-[#4E45D5] hover:bg-[#EEF2FF] transition-colors cursor-pointer"
              title="Edit plan"
              aria-label={`Edit ${plan.planName}`}
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (menuOpen) {
                  setOpenMenu(null);
                  return;
                }
                const rect = e.currentTarget.getBoundingClientRect();
                const menuHeight = 172;
                const openUpwards = rect.bottom + menuHeight > window.innerHeight - 16;
                setOpenMenu({
                  plan,
                  top: openUpwards ? rect.top - menuHeight - 4 : rect.bottom + 6,
                  right: window.innerWidth - rect.right,
                });
              }}
              className={`h-8 w-8 inline-flex items-center justify-center rounded-lg transition-colors cursor-pointer ${
                menuOpen
                  ? 'bg-[#EEF2FF] text-[#4E45D5]'
                  : 'text-[#64748B] hover:text-[#100E26] hover:bg-[#F7F7FB]'
              }`}
              title="More plan actions"
              aria-label={`More actions for ${plan.planName}`}
              aria-expanded={menuOpen}
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Subscription Plan Management"
        description="Create and maintain packages that define what a tenant can use and how much it pays."
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setCompareOpen(true)}
              className="btn-secondary h-10 px-4 text-xs gap-1.5"
            >
              <Columns3 className="w-4 h-4 text-[#4E45D5]" />
              <span>Compare Plan Features</span>
            </button>
            <button
              type="button"
              onClick={handleOpenCreate}
              className="btn-primary h-10 px-4 text-xs gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Create Plan</span>
            </button>
          </div>
        }
      />

      {/* Business Rules Notice */}
      <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#EEF2FF]/70 border border-[#C7D2FE] text-xs text-[#3730A3]">
        <ShieldAlert className="w-4 h-4 text-[#4E45D5] shrink-0 mt-0.5" />
        <div>
          <span className="font-bold text-[#100E26]">Business Rules:</span>{' '}
          Never silently reduce an existing tenant&apos;s entitlement when editing a live plan; define whether changes apply immediately or on next renewal. Keep historical plan snapshots on subscriptions/invoices.
        </div>
      </div>

      <CommonTable
        columns={columns}
        data={plans}
        filters={
          <div className="flex flex-wrap items-center gap-2">
            <FilterDropdown
              label="Status"
              options={STATUS_FILTER_OPTIONS}
              selected={statusFilter}
              onSelect={setStatusFilter}
            />
            <FilterDropdown
              label="Billing"
              options={BILLING_FILTER_OPTIONS}
              selected={billingFilter}
              onSelect={setBillingFilter}
            />
          </div>
        }
        searchPlaceholder="Search by plan name or plan code..."
        searchValue={searchQuery}
        onSearch={setSearchQuery}
      />

      <PlanFormDrawer
        isOpen={drawerOpen}
        onClose={() => {
          setDrawerOpen(false);
          setEditingPlan(null);
        }}
        editingPlan={editingPlan}
        mode={drawerMode}
        existingPlanCodes={plans.map((p) => p.planCode)}
        onSave={handleSavePlan}
      />

      <PreviewPricingCardModal
        plan={previewPlan}
        onClose={() => setPreviewPlan(null)}
      />

      <ComparePlansModal
        isOpen={compareOpen}
        onClose={() => setCompareOpen(false)}
        plans={plans}
      />

      <ConfirmationModal
        isOpen={Boolean(statusModal)}
        onClose={() => setStatusModal(null)}
        onConfirm={handleConfirmStatusAction}
        title={
          statusModal?.type === 'activate'
            ? 'Activate Plan'
            : statusModal?.type === 'deactivate'
            ? 'Deactivate Plan'
            : 'Archive Plan'
        }
        description={
          statusModal?.type === 'activate'
            ? `Activate "${statusModal.plan.planName}" (${statusModal.plan.planCode})? Tenants will be able to subscribe to this package.`
            : statusModal?.type === 'deactivate'
            ? `Deactivate "${statusModal?.plan.planName}" back to Draft? Existing tenant entitlements and historical plan snapshots remain intact.`
            : `Archive "${statusModal?.plan.planName}"? It will be hidden from new signups while preserving historical plan snapshots on existing subscriptions and invoices.`
        }
        confirmText={
          statusModal?.type === 'activate'
            ? 'Activate'
            : statusModal?.type === 'deactivate'
            ? 'Deactivate'
            : 'Archive Plan'
        }
        variant={statusModal?.type === 'archive' ? 'danger' : 'primary'}
      />

      {openMenu && (
        <div
          onClick={(e) => e.stopPropagation()}
          style={{ top: openMenu.top, right: openMenu.right }}
          className="fixed z-50 w-52 rounded-xl bg-white border border-[#E2E1EC] shadow-xl p-1.5 text-left"
        >
          <button
            type="button"
            onClick={() => {
              const target = openMenu.plan;
              setOpenMenu(null);
              handleOpenDuplicate(target);
            }}
            className="w-full px-3 py-2 rounded-lg text-xs font-medium text-[#100E26] hover:bg-[#F7F7FB] flex items-center gap-2 cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5 text-[#4E45D5]" />
            <span>Duplicate Plan</span>
          </button>
          {openMenu.plan.planStatus !== 'Active' ? (
            <button
              type="button"
              onClick={() => {
                const target = openMenu.plan;
                setOpenMenu(null);
                setStatusModal({ type: 'activate', plan: target });
              }}
              className="w-full px-3 py-2 rounded-lg text-xs font-medium text-[#047857] hover:bg-[#ECFDF5] flex items-center gap-2 cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Activate Plan</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                const target = openMenu.plan;
                setOpenMenu(null);
                setStatusModal({ type: 'deactivate', plan: target });
              }}
              className="w-full px-3 py-2 rounded-lg text-xs font-medium text-[#B45309] hover:bg-[#FFFBEB] flex items-center gap-2 cursor-pointer"
            >
              <PauseCircle className="w-3.5 h-3.5" />
              <span>Deactivate Plan</span>
            </button>
          )}
          {openMenu.plan.planStatus !== 'Archived' && (
            <button
              type="button"
              onClick={() => {
                const target = openMenu.plan;
                setOpenMenu(null);
                setStatusModal({ type: 'archive', plan: target });
              }}
              className="w-full px-3 py-2 rounded-lg text-xs font-medium text-[#E11D48] hover:bg-[#FFF1F2] flex items-center gap-2 cursor-pointer"
            >
              <Archive className="w-3.5 h-3.5" />
              <span>Archive Plan</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
