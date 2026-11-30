'use client';

import React from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Calendar,
  Clock,
  HardDrive,
  Layers,
  Package,
  ShoppingBag,
  Sparkles,
  Users,
  BookOpen,
} from 'lucide-react';
import CommonDrawer from '@/components/CommonDrawer';
import StatusBadge from '@/components/StatusBadge';
import {
  TenantUsageRecord,
  UsageThresholdConfig,
  computeLimitStatus,
  formatUsagePeriodDisplay,
  getEffectiveQuotas,
  getLimitStatusVariant,
  getMeterBarColor,
  getUsagePercent,
} from '@/lib/superAdminUsageLimitsData';

interface UsageHistoryDrawerProps {
  record: TenantUsageRecord | null;
  config: UsageThresholdConfig;
  onClose: () => void;
  onSendWarning: (record: TenantUsageRecord) => void;
  onApproveBoost: (record: TenantUsageRecord) => void;
}

export default function UsageHistoryDrawer({
  record,
  config,
  onClose,
  onSendWarning,
  onApproveBoost,
}: UsageHistoryDrawerProps) {
  if (!record) return null;

  const q = getEffectiveQuotas(record, config);
  const status = computeLimitStatus(record, config);
  const periodLabel = formatUsagePeriodDisplay(record, config.usagePeriodPolicy);

  const meters = [
    {
      label: 'Users Used / Allowed',
      icon: Users,
      usedLabel: `${record.usersUsed}`,
      allowedLabel: `${q.usersAllowed}`,
      percent: getUsagePercent(record.usersUsed, q.usersAllowed),
      note: 'Active tenant users',
    },
    {
      label: 'Products Used / Allowed',
      icon: Package,
      usedLabel: record.productsUsed.toLocaleString('en-IN'),
      allowedLabel: q.productsAllowed.toLocaleString('en-IN'),
      percent: getUsagePercent(record.productsUsed, q.productsAllowed),
      note: 'Product catalog records',
    },
    {
      label: 'Categories Used / Allowed',
      icon: Layers,
      usedLabel: `${record.categoriesUsed}`,
      allowedLabel: `${q.categoriesAllowed}`,
      percent: getUsagePercent(record.categoriesUsed, q.categoriesAllowed),
      note: 'Category hierarchy records',
    },
    {
      label: 'Catalogues Used / Allowed',
      icon: BookOpen,
      usedLabel: `${q.cataloguesUsed}`,
      allowedLabel: `${q.cataloguesAllowed}`,
      percent: getUsagePercent(q.cataloguesUsed, q.cataloguesAllowed),
      note: `${record.cataloguesPublished} Published · ${record.cataloguesDraft} Draft (${
        config.catalogueCountingMode === 'published_and_draft'
          ? 'Both counted'
          : 'Published only counted'
      })`,
    },
    {
      label: 'Storage Used / Allowed',
      icon: HardDrive,
      usedLabel: `${record.storageUsedGb} GB`,
      allowedLabel: `${q.storageAllowedGb} GB`,
      percent: getUsagePercent(record.storageUsedGb, q.storageAllowedGb),
      note: `Images: ${record.storageImagesGb} GB · Videos: ${record.storageVideosGb} GB · Docs: ${record.storageDocsGb} GB`,
    },
    {
      label: 'Orders / Inquiries Used / Allowed',
      icon: ShoppingBag,
      usedLabel: `${q.ordersInquiriesUsed.toLocaleString('en-IN')}`,
      allowedLabel: q.ordersInquiriesAllowed.toLocaleString('en-IN'),
      percent: getUsagePercent(q.ordersInquiriesUsed, q.ordersInquiriesAllowed),
      note: `${record.ordersUsed} Orders + ${record.inquiriesUsed} Inquiries · Resets ${record.nextResetDate}`,
    },
  ];

  return (
    <CommonDrawer
      isOpen={Boolean(record)}
      onClose={onClose}
      title={`Usage History — ${record.tenantName}`}
      description={`${record.tenantId} · ${record.planName} · Usage Period: ${periodLabel}`}
      width="xl"
      footerActions={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onSendWarning(record)}
            className="h-9 px-3.5 rounded-lg border border-[#F59E0B] bg-[#FFFBEB] hover:bg-[#FEF3C7] text-[#B45309] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            Send Warning
          </button>
          <button
            type="button"
            onClick={() => onApproveBoost(record)}
            className="h-9 px-4 rounded-lg bg-[#4E45D5] hover:bg-[#6860EF] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors shadow-xs"
          >
            <ArrowUpRight className="w-3.5 h-3.5" />
            Approve Extra Capacity
          </button>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Tenant Summary Strip */}
        <div className="p-4 rounded-xl bg-[#F7F7FB] border border-[#E2E1EC] flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="text-sm font-bold text-[#100E26]">
                {record.tenantName}
              </span>
              <StatusBadge
                label={status}
                variant={getLimitStatusVariant(status)}
                size="sm"
              />
            </div>
            <p className="text-xs text-[#5A586E] mt-1">
              Owner: {record.ownerName} · {record.tenantCity} · GSTIN: {record.gstin}
            </p>
          </div>
          <div className="text-right">
            <div className="text-xs font-semibold text-[#100E26] inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#4E45D5]" />
              {periodLabel}
            </div>
            <p className="text-[11px] text-[#5A586E] mt-0.5">
              Policy: {config.usagePeriodPolicy === 'calendar_month' ? 'Calendar Month' : 'Subscription Anniversary'}
            </p>
          </div>
        </div>

        {/* Active Temporary Capacity Boost Banner */}
        {record.activeBoost && (
          <div className="p-4 rounded-xl bg-[#EEF2FF] border border-[#C7D2FE] space-y-1.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-xs font-bold text-[#4338CA] inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Active Temporary Extra Capacity ({record.activeBoost.id})
              </span>
              <span className="text-[11px] font-semibold text-[#4338CA] bg-white px-2 py-0.5 rounded-full border border-[#C7D2FE]">
                Valid until {record.activeBoost.validUntil}
              </span>
            </div>
            <p className="text-xs text-[#312E81]">
              {record.activeBoost.reason}
            </p>
            <p className="text-[11px] text-[#4338CA] font-medium">
              Approved additions: +{record.activeBoost.extraUsers} Users, +{record.activeBoost.extraProducts} Products, +{record.activeBoost.extraCategories} Categories, +{record.activeBoost.extraCatalogues} Catalogues, +{record.activeBoost.extraStorageGb} GB Storage, +{record.activeBoost.extraOrdersInquiries} Orders/Inquiries
            </p>
          </div>
        )}

        {/* 6 Live Quota Meters */}
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#5A586E] mb-3">
            Current Quota Utilization (Server-Side Cached Snapshot)
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {meters.map((meter) => {
              const Icon = meter.icon;
              const barWidth = Math.min(meter.percent, 100);
              return (
                <div
                  key={meter.label}
                  className="p-3.5 rounded-xl border border-[#E2E1EC] bg-white space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#100E26] inline-flex items-center gap-1.5">
                      <Icon className="w-3.5 h-3.5 text-[#4E45D5]" />
                      {meter.label}
                    </span>
                    <span className="text-xs font-bold text-[#100E26] tabular-nums">
                      {meter.usedLabel} / {meter.allowedLabel} ({meter.percent}%)
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#F1F5F9] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${getMeterBarColor(
                        meter.percent,
                        config
                      )}`}
                      style={{ width: `${barWidth}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-[#5A586E]">{meter.note}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Monthly Usage History Table */}
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#5A586E] mb-3">
            Monthly Usage History
          </h4>
          <div className="border border-[#E2E1EC] rounded-xl overflow-x-auto bg-white">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F7F7FB] border-b border-[#E2E1EC] text-[10px] font-bold uppercase tracking-wider text-[#5A586E]">
                  <th className="py-2.5 px-3">Month</th>
                  <th className="py-2.5 px-3">Users</th>
                  <th className="py-2.5 px-3">Products</th>
                  <th className="py-2.5 px-3">Categories</th>
                  <th className="py-2.5 px-3">Catalogues (Pub/Draft)</th>
                  <th className="py-2.5 px-3">Storage</th>
                  <th className="py-2.5 px-3">Orders+Inq</th>
                  <th className="py-2.5 px-3 text-right">Peak %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E1EC] text-xs">
                {record.history.map((snap) => (
                  <tr key={snap.month} className="hover:bg-[#F7F6FA]">
                    <td className="py-2.5 px-3 font-semibold text-[#100E26] whitespace-nowrap">
                      {snap.month}
                    </td>
                    <td className="py-2.5 px-3 tabular-nums text-[#334155]">
                      {snap.usersUsed}
                    </td>
                    <td className="py-2.5 px-3 tabular-nums text-[#334155]">
                      {snap.productsUsed.toLocaleString('en-IN')}
                    </td>
                    <td className="py-2.5 px-3 tabular-nums text-[#334155]">
                      {snap.categoriesUsed}
                    </td>
                    <td className="py-2.5 px-3 tabular-nums text-[#334155]">
                      {snap.cataloguesPublished} / {snap.cataloguesDraft}
                    </td>
                    <td className="py-2.5 px-3 tabular-nums text-[#334155]">
                      {snap.storageUsedGb} GB
                    </td>
                    <td className="py-2.5 px-3 tabular-nums text-[#334155]">
                      {snap.ordersInquiriesUsed.toLocaleString('en-IN')}
                    </td>
                    <td className="py-2.5 px-3 text-right font-bold tabular-nums text-[#100E26]">
                      {snap.peakPercent}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Warning & Capacity Override Timeline */}
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#5A586E] mb-3">
            Limit Events & Notifications Log
          </h4>
          {record.events.length === 0 ? (
            <div className="p-4 rounded-xl border border-dashed border-[#E2E1EC] text-center text-xs text-[#5A586E]">
              No limit warnings or temporary capacity overrides recorded for this account.
            </div>
          ) : (
            <div className="space-y-2.5">
              {record.events.map((evt) => (
                <div
                  key={evt.id}
                  className="p-3.5 rounded-xl border border-[#E2E1EC] bg-white space-y-1"
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-xs font-semibold text-[#100E26]">
                      {evt.title}
                    </span>
                    <span className="text-[11px] text-[#5A586E] inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {evt.timestamp}
                    </span>
                  </div>
                  <p className="text-xs text-[#5A586E]">{evt.description}</p>
                  <p className="text-[11px] font-medium text-[#4E45D5]">
                    By {evt.performedBy}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </CommonDrawer>
  );
}
