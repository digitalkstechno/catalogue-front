'use client';

import React, { useMemo, useState } from 'react';
import {
  BellRing,
  Download,
  History,
  ShieldPlus,
  Sliders,
} from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import CommonTable from '@/components/CommonTable';
import FilterDropdown from '@/components/FilterDropdown';
import StatusBadge from '@/components/StatusBadge';
import { FilterOption, TableColumn } from '@/types';
import { useToast } from '@/hooks/useToast';
import { recordAuditLog } from '@/lib/superAdminAuditLogsData';
import {
  DEFAULT_USAGE_THRESHOLD_CONFIG,
  INITIAL_TENANT_USAGE_LIST,
  TemporaryCapacityBoost,
  TenantUsageRecord,
  UsageThresholdConfig,
  computeLimitStatus,
  exportUsageCsvReport,
  formatUsagePeriodDisplay,
  getEffectiveQuotas,
  getLimitStatusVariant,
  getMeterBarColor,
  getUsagePercent,
} from '@/lib/superAdminUsageLimitsData';
import UsageHistoryDrawer from './UsageHistoryDrawer';
import SendWarningDrawer from './SendWarningDrawer';
import ExtraCapacityDrawer from './ExtraCapacityDrawer';
import ThresholdConfigDrawer from './ThresholdConfigDrawer';

const CURRENT_ADMIN_NAME = 'Vikram Mehta (Super Admin)';

interface MeterCellProps {
  usedLabel: string;
  allowedLabel: string;
  percent: number;
  config: UsageThresholdConfig;
  sublabel?: string;
}

function MeterCell({
  usedLabel,
  allowedLabel,
  percent,
  config,
  sublabel,
}: MeterCellProps) {
  const barWidth = Math.min(percent, 100);
  const textTone =
    percent >= config.criticalThresholdPercent
      ? 'text-[#BE123C]'
      : percent >= config.warningThresholdPercent
      ? 'text-[#B45309]'
      : 'text-[#100E26]';

  return (
    <div className="min-w-[125px] space-y-1">
      <div className="flex items-baseline justify-between gap-2 text-[11px] tabular-nums">
        <span className={`font-bold ${textTone}`}>
          {usedLabel}
          <span className="font-normal text-[#5A586E]"> / {allowedLabel}</span>
        </span>
        <span className={`text-[10px] font-bold ${textTone}`}>{percent}%</span>
      </div>
      <div className="w-full h-1.5 rounded-full bg-[#F1F5F9] overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${getMeterBarColor(
            percent,
            config
          )}`}
          style={{ width: `${barWidth}%` }}
        />
      </div>
     
    </div>
  );
}

export default function SuperAdminUsageLimits() {
  const { showToast } = useToast();

  const [usageList, setUsageList] = useState<TenantUsageRecord[]>(
    INITIAL_TENANT_USAGE_LIST
  );
  const [thresholdConfig, setThresholdConfig] = useState<UsageThresholdConfig>(
    DEFAULT_USAGE_THRESHOLD_CONFIG
  );

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [tenantFilter, setTenantFilter] = useState('all');
  const [planFilter, setPlanFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  // Drawers
  const [historyTarget, setHistoryTarget] = useState<TenantUsageRecord | null>(
    null
  );
  const [warningTarget, setWarningTarget] = useState<TenantUsageRecord | null>(
    null
  );
  const [boostTarget, setBoostTarget] = useState<TenantUsageRecord | null>(null);
  const [isConfigOpen, setIsConfigOpen] = useState(false);

  // Dropdown Options
  const tenantOptions: FilterOption[] = useMemo(
    () => [
      { label: 'All Tenants', value: 'all' },
      ...usageList.map((r) => ({
        label: `${r.tenantName} (${r.tenantId})`,
        value: r.tenantId,
      })),
    ],
    [usageList]
  );

  const planOptions: FilterOption[] = useMemo(() => {
    const uniquePlans = Array.from(new Set(usageList.map((r) => r.planName)));
    return [
      { label: 'All Plans', value: 'all' },
      ...uniquePlans.map((p) => ({ label: p, value: p })),
    ];
  }, [usageList]);

  const statusOptions: FilterOption[] = [
    { label: 'All Statuses', value: 'all' },
    { label: 'Normal', value: 'Normal' },
    { label: 'Near Limit', value: 'Near Limit' },
    { label: 'Exceeded', value: 'Exceeded' },
  ];

  // Usage Table Data (backend handles search & filter; frontend does not filter)
  const filteredUsage = usageList;

  // Handlers
  const handleExportReport = () => {
    exportUsageCsvReport(filteredUsage, thresholdConfig);
    recordAuditLog({
      userName: CURRENT_ADMIN_NAME,
      module: 'USAGE & LIMITS',
      activity: 'CREATED',
      details: `Usage & Limits CSV report exported by Vikram Mehta (${filteredUsage.length} tenant account(s))`,
    });
    showToast(
      'success',
      'Usage report exported',
      `Exported ${filteredUsage.length} tenant usage records to CSV.`
    );
  };

  const handleSaveThresholds = (nextConfig: UsageThresholdConfig) => {
    recordAuditLog({
      userName: CURRENT_ADMIN_NAME,
      module: 'USAGE & LIMITS',
      activity: 'UPDATED',
      details: `Usage threshold rules updated by Vikram Mehta: warning changed from ${thresholdConfig.warningThresholdPercent}% to ${nextConfig.warningThresholdPercent}%, exceeded changed from ${thresholdConfig.criticalThresholdPercent}% to ${nextConfig.criticalThresholdPercent}%, period policy="${nextConfig.usagePeriodPolicy}", catalogue rule="${nextConfig.catalogueCountingMode}"`,
    });
    setThresholdConfig(nextConfig);
    showToast(
      'success',
      'Threshold rules updated',
      `Warning at ${nextConfig.warningThresholdPercent}% and Exceeded at ${nextConfig.criticalThresholdPercent}% applied live.`
    );
  };

  const handleSubmitWarning = (
    tenantId: string,
    payload: { severity: string; channels: string[]; message: string }
  ) => {
    const target = usageList.find((r) => r.tenantId === tenantId);
    const timestamp = `28 Nov 2026 · ${new Date().toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    })}`;

    setUsageList((prev) =>
      prev.map((rec) => {
        if (rec.tenantId !== tenantId) return rec;
        const updated: TenantUsageRecord = {
          ...rec,
          warningsSentCount: rec.warningsSentCount + 1,
          lastWarningAt: timestamp,
          events: [
            {
              id: `EVT-${Date.now()}`,
              timestamp,
              type: 'warning',
              title: `${payload.severity} (${payload.channels.join(', ')})`,
              description: payload.message,
              performedBy: CURRENT_ADMIN_NAME,
            },
            ...rec.events,
          ],
        };
        if (historyTarget?.tenantId === tenantId) {
          setHistoryTarget(updated);
        }
        return updated;
      })
    );

    if (target) {
      recordAuditLog({
        userName: CURRENT_ADMIN_NAME,
        module: 'USAGE & LIMITS',
        activity: 'CREATED',
        details: `${payload.severity} sent to "${target.tenantName}" (${target.tenantId}) via ${payload.channels.join(', ')} by Vikram Mehta: "${payload.message}"`,
      });
    }

    showToast(
      'success',
      'Limit warning sent',
      `${payload.severity} delivered via ${payload.channels.join(', ')}.`
    );
  };

  const handleApproveBoost = (
    tenantId: string,
    boostData: Omit<TemporaryCapacityBoost, 'id' | 'approvedBy' | 'approvedAt'>
  ) => {
    const target = usageList.find((r) => r.tenantId === tenantId);
    const timestamp = `28 Nov 2026 · ${new Date().toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    })}`;

    const fullBoost: TemporaryCapacityBoost = {
      ...boostData,
      id: `BST-${Math.floor(900 + Math.random() * 99)}`,
      approvedBy: CURRENT_ADMIN_NAME,
      approvedAt: timestamp,
    };

    setUsageList((prev) =>
      prev.map((rec) => {
        if (rec.tenantId !== tenantId) return rec;
        const prevBoost = rec.activeBoost;
        const mergedBoost: TemporaryCapacityBoost = {
          ...fullBoost,
          extraUsers: (prevBoost?.extraUsers || 0) + fullBoost.extraUsers,
          extraProducts: (prevBoost?.extraProducts || 0) + fullBoost.extraProducts,
          extraCategories:
            (prevBoost?.extraCategories || 0) + fullBoost.extraCategories,
          extraCatalogues:
            (prevBoost?.extraCatalogues || 0) + fullBoost.extraCatalogues,
          extraStorageGb: Number(
            ((prevBoost?.extraStorageGb || 0) + fullBoost.extraStorageGb).toFixed(2)
          ),
          extraOrdersInquiries:
            (prevBoost?.extraOrdersInquiries || 0) +
            fullBoost.extraOrdersInquiries,
        };
        const updated: TenantUsageRecord = {
          ...rec,
          activeBoost: mergedBoost,
          events: [
            {
              id: `EVT-${Date.now()}`,
              timestamp,
              type: 'capacity_approved',
              title: `Temporary Extra Capacity Approved (+${fullBoost.extraProducts} Products, +${fullBoost.extraCatalogues} Catalogues, +${fullBoost.extraStorageGb} GB)`,
              description: `${fullBoost.reason} (Valid until ${fullBoost.validUntil})`,
              performedBy: CURRENT_ADMIN_NAME,
            },
            ...rec.events,
          ],
        };
        if (historyTarget?.tenantId === tenantId) {
          setHistoryTarget(updated);
        }
        return updated;
      })
    );

    if (target) {
      recordAuditLog({
        userName: CURRENT_ADMIN_NAME,
        module: 'USAGE & LIMITS',
        activity: 'UPDATED',
        details: `Temporary extra capacity approved for "${target.tenantName}" (${target.tenantId}) by Vikram Mehta until ${boostData.validUntil}: +${boostData.extraUsers} Users, +${boostData.extraProducts} Products, +${boostData.extraCategories} Categories, +${boostData.extraCatalogues} Catalogues, +${boostData.extraStorageGb} GB Storage, +${boostData.extraOrdersInquiries} Orders/Inquiries (${boostData.reason})`,
      });
    }

    showToast(
      'success',
      'Temporary extra capacity approved',
      `Updated effective entitlements for ${target?.tenantName || tenantId} until ${boostData.validUntil}.`
    );
  };

  // Columns covering ALL 9 fields from Specification 6.9
  const columns: TableColumn<TenantUsageRecord>[] = [
    {
      key: 'tenant',
      header: 'Tenant',
      width: '215px',
      render: (rec) => (
        <div className="min-w-[190px]">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="font-bold text-xs text-[#100E26]">
              {rec.tenantName}
            </span>
            {rec.activeBoost && (
              <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-[#EEF2FF] text-[#4338CA] border border-[#C7D2FE] text-[9px] font-bold">
                +BOOST
              </span>
            )}
          </div>
          
        </div>
      ),
    },
    {
      key: 'users',
      header: 'Users',
      render: (rec) => {
        const q = getEffectiveQuotas(rec, thresholdConfig);
        return (
          <MeterCell
            usedLabel={`${rec.usersUsed}`}
            allowedLabel={`${q.usersAllowed}`}
            percent={getUsagePercent(rec.usersUsed, q.usersAllowed)}
            config={thresholdConfig}
            sublabel="Active users"
          />
        );
      },
    },
    {
      key: 'products',
      header: 'Products',
      render: (rec) => {
        const q = getEffectiveQuotas(rec, thresholdConfig);
        return (
          <MeterCell
            usedLabel={rec.productsUsed.toLocaleString('en-IN')}
            allowedLabel={q.productsAllowed.toLocaleString('en-IN')}
            percent={getUsagePercent(rec.productsUsed, q.productsAllowed)}
            config={thresholdConfig}
            sublabel="Product records"
          />
        );
      },
    },
    {
      key: 'categories',
      header: 'Categories',
      render: (rec) => {
        const q = getEffectiveQuotas(rec, thresholdConfig);
        return (
          <MeterCell
            usedLabel={`${rec.categoriesUsed}`}
            allowedLabel={`${q.categoriesAllowed}`}
            percent={getUsagePercent(rec.categoriesUsed, q.categoriesAllowed)}
            config={thresholdConfig}
            sublabel="Category records"
          />
        );
      },
    },
    {
      key: 'catalogues',
      header: 'Catalogues',
      render: (rec) => {
        const q = getEffectiveQuotas(rec, thresholdConfig);
        return (
          <MeterCell
            usedLabel={`${q.cataloguesUsed}`}
            allowedLabel={`${q.cataloguesAllowed}`}
            percent={getUsagePercent(q.cataloguesUsed, q.cataloguesAllowed)}
            config={thresholdConfig}
            sublabel={`${rec.cataloguesPublished} Pub · ${rec.cataloguesDraft} Draft`}
          />
        );
      },
    },
    {
      key: 'storage',
      header: 'Storage',
      render: (rec) => {
        const q = getEffectiveQuotas(rec, thresholdConfig);
        return (
          <MeterCell
            usedLabel={`${rec.storageUsedGb} GB`}
            allowedLabel={`${q.storageAllowedGb} GB`}
            percent={getUsagePercent(rec.storageUsedGb, q.storageAllowedGb)}
            config={thresholdConfig}
            sublabel={`Img ${rec.storageImagesGb} · Vid ${rec.storageVideosGb}`}
          />
        );
      },
    },
    {
      key: 'ordersInquiries',
      header: 'Orders / Inquiries',
      render: (rec) => {
        const q = getEffectiveQuotas(rec, thresholdConfig);
        return (
          <MeterCell
            usedLabel={q.ordersInquiriesUsed.toLocaleString('en-IN')}
            allowedLabel={q.ordersInquiriesAllowed.toLocaleString('en-IN')}
            percent={getUsagePercent(
              q.ordersInquiriesUsed,
              q.ordersInquiriesAllowed
            )}
            config={thresholdConfig}
            sublabel={`${rec.ordersUsed} Ord · ${rec.inquiriesUsed} Inq`}
          />
        );
      },
    },
    {
      key: 'usagePeriod',
      header: 'Usage Period',
      render: (rec) => (
        <div className="min-w-[135px] whitespace-nowrap">
          <div className="text-[11px] font-semibold text-[#100E26]">
            {formatUsagePeriodDisplay(rec, thresholdConfig.usagePeriodPolicy)}
          </div>
          
        </div>
      ),
    },
    {
      key: 'limitStatus',
      header: 'Limit Status',
      render: (rec) => {
        const status = computeLimitStatus(rec, thresholdConfig);
        return (
          <StatusBadge
            label={status}
            variant={getLimitStatusVariant(status)}
            size="sm"
          />
        );
      },
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      sticky: 'right',
      render: (rec) => (
        <div
          className="flex items-center justify-end gap-1"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => setHistoryTarget(rec)}
            title="View usage history"
            aria-label={`View usage history for ${rec.tenantName}`}
            className="p-1.5 rounded-lg text-[#5A586E] hover:text-[#4E45D5] hover:bg-[#EEF2FF] transition-colors"
          >
            <History className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setWarningTarget(rec)}
            title="Send warning"
            aria-label={`Send limit warning to ${rec.tenantName}`}
            className="p-1.5 rounded-lg text-[#5A586E] hover:text-[#B45309] hover:bg-[#FFFBEB] transition-colors"
          >
            <BellRing className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setBoostTarget(rec)}
            title="Approve temporary extra capacity"
            aria-label={`Approve temporary extra capacity for ${rec.tenantName}`}
            className="p-1.5 rounded-lg text-[#5A586E] hover:text-[#047857] hover:bg-[#ECFDF5] transition-colors"
          >
            <ShieldPlus className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Usage & Limits"
        description="Show actual tenant usage against plan entitlements and identify over-limit accounts."
        actions={
          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              type="button"
              onClick={() => setIsConfigOpen(true)}
              className="h-10 px-3.5 rounded-xl border border-[#E2E1EC] bg-white hover:bg-[#F7F6FA] text-[#100E26] text-xs font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <Sliders className="w-4 h-4 text-[#4E45D5]" />
              Threshold Rules
            </button>
            <button
              type="button"
              onClick={handleExportReport}
              className="h-10 px-4 rounded-xl bg-[#4E45D5] hover:bg-[#6860EF] text-white text-xs font-semibold inline-flex items-center gap-2 shadow-xs transition-colors"
            >
              <Download className="w-4 h-4" />
              Export Usage Report
            </button>
          </div>
        }
      />

      {/* CommonTable with Tenant / Plan / Status Filters */}
      <CommonTable<TenantUsageRecord>
        columns={columns}
        data={filteredUsage}
        searchValue={searchQuery}
        onSearch={setSearchQuery}
        searchPlaceholder="Search tenant name, ID, owner, city, or plan..."
        keyExtractor={(item) => item.tenantId}
        onRowClick={(item) => setHistoryTarget(item)}
        filters={
          <>
            <FilterDropdown
              label="Tenant"
              placeholder="All Tenants"
              options={tenantOptions}
              selected={tenantFilter}
              onSelect={setTenantFilter}
            />
            <FilterDropdown
              label="Plan"
              placeholder="All Plans"
              options={planOptions}
              selected={planFilter}
              onSelect={setPlanFilter}
            />
            <FilterDropdown
              label="Status"
              placeholder="All Statuses"
              options={statusOptions}
              selected={statusFilter}
              onSelect={setStatusFilter}
            />
          </>
        }
      />

      {/* Drawers */}
      <UsageHistoryDrawer
        record={historyTarget}
        config={thresholdConfig}
        onClose={() => setHistoryTarget(null)}
        onSendWarning={(rec) => setWarningTarget(rec)}
        onApproveBoost={(rec) => setBoostTarget(rec)}
      />

      <SendWarningDrawer
        key={warningTarget?.tenantId || 'warn-closed'}
        record={warningTarget}
        config={thresholdConfig}
        onClose={() => setWarningTarget(null)}
        onSubmitWarning={handleSubmitWarning}
      />

      <ExtraCapacityDrawer
        key={boostTarget?.tenantId || 'boost-closed'}
        record={boostTarget}
        onClose={() => setBoostTarget(null)}
        onApproveBoost={handleApproveBoost}
      />

      {isConfigOpen && (
        <ThresholdConfigDrawer
          isOpen={isConfigOpen}
          config={thresholdConfig}
          onClose={() => setIsConfigOpen(false)}
          onSaveConfig={handleSaveThresholds}
        />
      )}
    </div>
  );
}
