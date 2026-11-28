'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  Building2,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Ban,
  BadgeCheck,
  IndianRupee,
  Receipt,
  LifeBuoy,
  ArrowUpRight,
  Calendar,
  TrendingUp,
  Layers,
  Gauge,
} from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import FilterDropdown from '@/components/FilterDropdown';
import StatusBadge from '@/components/StatusBadge';
import { formatCurrencyINR } from '@/lib/sampleData';
import {
  KPI_DATA_BY_RANGE,
  REVENUE_BY_RANGE,
  CLIENT_GROWTH_DATA,
  SUBSCRIPTION_MIX_DATA,
  RECENT_ACTIVITY_DATA,
  EXPIRING_SOON_DATA,
  USAGE_ALERTS_DATA,
  DashboardTimeRange,
  ExpiringWindow,
  SuperAdminKpiItem,
} from '@/lib/superAdminDashboardData';

const DATE_RANGE_OPTIONS = [
  { label: 'Last 7 Days', value: '7d' },
  { label: 'Last 30 Days', value: '30d' },
  { label: 'Last 90 Days', value: '90d' },
  { label: 'Last 12 Months', value: '12m' },
];

const PLAN_FILTER_OPTIONS = [
  { label: 'All Plans', value: 'all' },
  ...SUBSCRIPTION_MIX_DATA.map((p) => ({ label: p.planName, value: p.planId })),
];

const KPI_STYLE_MAP: Record<
  SuperAdminKpiItem['tone'],
  { iconBg: string; iconText: string }
> = {
  indigo: { iconBg: 'bg-[#EEF2FF]', iconText: 'text-[#4E45D5]' },
  green: { iconBg: 'bg-[#ECFDF5]', iconText: 'text-[#047857]' },
  blue: { iconBg: 'bg-[#EFF6FF]', iconText: 'text-[#2563EB]' },
  amber: { iconBg: 'bg-[#FFFBEB]', iconText: 'text-[#B45309]' },
  red: { iconBg: 'bg-[#FFF1F2]', iconText: 'text-[#BE123C]' },
};

const KPI_ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  'total-clients': Building2,
  'active-clients': CheckCircle2,
  'trial-clients': Clock,
  'expired-clients': AlertTriangle,
  'suspended-clients': Ban,
  'active-subs': BadgeCheck,
  mrr: IndianRupee,
  'pending-payments': Receipt,
  'tickets-open': LifeBuoy,
};

export default function SuperAdminDashboard() {
  const [dateRange, setDateRange] = useState<DashboardTimeRange>('30d');
  const [revenueRange, setRevenueRange] = useState<DashboardTimeRange>('30d');
  const [growthWindow, setGrowthWindow] = useState<'6m' | '12m'>('12m');
  const [planFilter, setPlanFilter] = useState<string>('all');
  const [expiringDays, setExpiringDays] = useState<ExpiringWindow>(30);

  const kpis = KPI_DATA_BY_RANGE[dateRange];
  const revenue = REVENUE_BY_RANGE[revenueRange];

  const maxTrendCollected = useMemo(
    () => Math.max(...revenue.trend.map((t) => t.collected), 1),
    [revenue.trend]
  );

  const growthMonths = useMemo(
    () => (growthWindow === '6m' ? CLIENT_GROWTH_DATA.slice(-6) : CLIENT_GROWTH_DATA),
    [growthWindow]
  );

  const growthTotals = useMemo(
    () =>
      growthMonths.reduce(
        (acc, m) => ({
          registrations: acc.registrations + m.registrations,
          activated: acc.activated + m.activated,
          churned: acc.churned + m.churned,
        }),
        { registrations: 0, activated: 0, churned: 0 }
      ),
    [growthMonths]
  );

  const maxGrowthValue = useMemo(
    () => Math.max(...growthMonths.map((m) => m.registrations), 1),
    [growthMonths]
  );

  const filteredPlans = useMemo(
    () =>
      planFilter === 'all'
        ? SUBSCRIPTION_MIX_DATA
        : SUBSCRIPTION_MIX_DATA.filter((p) => p.planId === planFilter),
    [planFilter]
  );

  const filteredExpiring = useMemo(
    () => EXPIRING_SOON_DATA.filter((c) => c.daysRemaining <= expiringDays),
    [expiringDays]
  );

  return (
    <div className="space-y-6">
      {/* Page Header with Global Date Range Filter */}
      <PageHeader
        title="Super Admin Dashboard"
        description="Real-time operational, tenant subscription, usage, and platform revenue snapshot."
        actions={
          <FilterDropdown
            label="Date Range"
            options={DATE_RANGE_OPTIONS}
            selected={dateRange}
            onSelect={(val) => {
              const next = val as DashboardTimeRange;
              setDateRange(next);
              setRevenueRange(next);
            }}
            icon={<Calendar className="w-4 h-4" />}
          />
        }
      />

      {/* 1. KPI Cards (9 metrics — click any card to open filtered list) */}
      <section aria-labelledby="sa-kpi-heading" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2
            id="sa-kpi-heading"
            className="text-base font-bold text-[#100E26]"
            style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
          >
            Platform KPIs
          </h2>
          <span className="text-xs text-[#5A586E]">
            Click any card to open filtered records
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {kpis.map((item) => {
            const Icon = KPI_ICON_MAP[item.id] || Building2;
            const tone = KPI_STYLE_MAP[item.tone];
            return (
              <Link
                key={item.id}
                href={item.href}
                className="group bg-white border border-[#E2E1EC] hover:border-[#4E45D5] rounded-xl p-4 sm:p-5 shadow-[0_1px_3px_rgba(16,14,38,0.05)] hover:shadow-md transition-all flex items-start justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#5A586E] flex items-center gap-1">
                    <span className="truncate">{item.label}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#9493A8] group-hover:text-[#4E45D5] shrink-0 transition-colors" />
                  </p>
                  <div className="mt-2 text-2xl font-bold text-[#100E26] font-tabular tracking-tight leading-none">
                    {item.value}
                  </div>
                  <p className="text-xs text-[#5A586E] mt-2">{item.sublabel}</p>
                </div>

                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${tone.iconBg} ${tone.iconText}`}
                >
                  <Icon className="w-5 h-5" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 2. Revenue Overview & Client Growth */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Overview */}
        <section className="bg-white border border-[#E2E1EC] rounded-xl p-5 sm:p-6 shadow-[0_1px_3px_rgba(16,14,38,0.05)] flex flex-col justify-between space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2
                className="text-lg font-bold text-[#100E26]"
                style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
              >
                Revenue Overview
              </h2>
              <p className="text-xs text-[#5A586E] mt-0.5">
                Collections, refunds, GST tax, and net platform revenue.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Revenue timeframe"
              className="inline-flex items-center p-1 bg-[#F7F7FB] border border-[#E2E1EC] rounded-lg shrink-0"
            >
              {(
                [
                  { label: '7d', value: '7d' },
                  { label: '30d', value: '30d' },
                  { label: '90d', value: '90d' },
                  { label: '12m', value: '12m' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.value}
                  type="button"
                  role="tab"
                  aria-selected={revenueRange === tab.value}
                  onClick={() => setRevenueRange(tab.value)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                    revenueRange === tab.value
                      ? 'bg-white text-[#100E26] shadow-xs border border-[#E2E1EC]/60'
                      : 'text-[#5A586E] hover:text-[#100E26]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* 5 Revenue Breakdown Fields */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {[
              { label: 'Collected', val: revenue.collected, color: 'text-[#100E26]' },
              { label: 'Refunds', val: revenue.refunds, color: 'text-[#BE123C]' },
              { label: 'Pending', val: revenue.pending, color: 'text-[#B45309]' },
              { label: 'Tax (GST)', val: revenue.tax, color: 'text-[#5A586E]' },
              { label: 'Net Revenue', val: revenue.net, color: 'text-[#047857]' },
            ].map((metric) => (
              <div
                key={metric.label}
                className="p-3 rounded-lg bg-[#F7F7FB] border border-[#E2E1EC]"
              >
                <span className="text-xs text-[#5A586E] block">{metric.label}</span>
                <span className={`text-sm font-bold font-tabular mt-1 block ${metric.color}`}>
                  {formatCurrencyINR(metric.val)}
                </span>
              </div>
            ))}
          </div>

          {/* Compact Revenue Bar Comparison */}
          <div className="pt-2 space-y-2">
            <div className="flex items-center justify-between text-xs text-[#5A586E]">
              <span>Collected vs Net Trend</span>
              <span className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#C7D2FE]" /> Collected
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#4E45D5]" /> Net
                </span>
              </span>
            </div>

            <div className="grid grid-cols-4 sm:grid-cols-7 gap-2 items-end h-36 pt-2">
              {revenue.trend.map((point) => {
                const collectedPct = Math.max(12, Math.round((point.collected / maxTrendCollected) * 100));
                const netPct = Math.max(10, Math.round((point.net / maxTrendCollected) * 100));
                return (
                  <div key={point.label} className="flex flex-col items-center h-full justify-end gap-1.5">
                    <div className="w-full flex items-end justify-center gap-1 flex-1">
                      <div
                        className="w-3 bg-[#C7D2FE] rounded-t"
                        style={{ height: `${collectedPct}%` }}
                        title={`Collected: ${formatCurrencyINR(point.collected)}`}
                      />
                      <div
                        className="w-3 bg-[#4E45D5] rounded-t"
                        style={{ height: `${netPct}%` }}
                        title={`Net: ${formatCurrencyINR(point.net)}`}
                      />
                    </div>
                    <span className="text-xs text-[#5A586E] font-medium">{point.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Client Growth (Month-wise Chart) */}
        <section className="bg-white border border-[#E2E1EC] rounded-xl p-5 sm:p-6 shadow-[0_1px_3px_rgba(16,14,38,0.05)] flex flex-col justify-between space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2
                className="text-lg font-bold text-[#100E26]"
                style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
              >
                Client Growth
              </h2>
              <p className="text-xs text-[#5A586E] mt-0.5">
                Month-wise new registrations, activated clients, and churn.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Client growth window"
              className="inline-flex items-center p-1 bg-[#F7F7FB] border border-[#E2E1EC] rounded-lg shrink-0"
            >
              {(['6m', '12m'] as const).map((w) => (
                <button
                  key={w}
                  type="button"
                  role="tab"
                  aria-selected={growthWindow === w}
                  onClick={() => setGrowthWindow(w)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                    growthWindow === w
                      ? 'bg-white text-[#100E26] shadow-xs border border-[#E2E1EC]/60'
                      : 'text-[#5A586E] hover:text-[#100E26]'
                  }`}
                >
                  {w === '6m' ? '6 Months' : '12 Months'}
                </button>
              ))}
            </div>
          </div>

          {/* 3 Summary Metrics */}
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 rounded-lg bg-[#F7F7FB] border border-[#E2E1EC]">
              <span className="text-xs text-[#5A586E] block">New Registrations</span>
              <span className="text-base font-bold text-[#4E45D5] font-tabular mt-1 block">
                {growthTotals.registrations.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="p-3 rounded-lg bg-[#F7F7FB] border border-[#E2E1EC]">
              <span className="text-xs text-[#5A586E] block">Activated Clients</span>
              <span className="text-base font-bold text-[#047857] font-tabular mt-1 block">
                {growthTotals.activated.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="p-3 rounded-lg bg-[#F7F7FB] border border-[#E2E1EC]">
              <span className="text-xs text-[#5A586E] block">Churned Clients</span>
              <span className="text-base font-bold text-[#BE123C] font-tabular mt-1 block">
                {growthTotals.churned.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          {/* Month-wise Grouped Bar Chart */}
          <div className="pt-2 space-y-2">
            <div className="flex items-center justify-between text-xs text-[#5A586E]">
              <span className="inline-flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5 text-[#4E45D5]" /> Monthly Cohort Trend
              </span>
              <span className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <span className="w-2 h-2 rounded-xs bg-[#4E45D5]" /> Reg.
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2 h-2 rounded-xs bg-[#047857]" /> Active
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2 h-2 rounded-xs bg-[#BE123C]" /> Churn
                </span>
              </span>
            </div>

            <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5 items-end h-36 pt-2">
              {growthMonths.map((m) => {
                const regH = Math.max(12, Math.round((m.registrations / maxGrowthValue) * 100));
                const actH = Math.max(10, Math.round((m.activated / maxGrowthValue) * 100));
                const churnH = Math.max(6, Math.round((m.churned / maxGrowthValue) * 100));
                return (
                  <div key={m.month} className="flex flex-col items-center h-full justify-end gap-1.5">
                    <div className="w-full flex items-end justify-center gap-0.5 flex-1">
                      <div
                        className="w-1.5 bg-[#4E45D5] rounded-t"
                        style={{ height: `${regH}%` }}
                        title={`${m.month} Registrations: ${m.registrations}`}
                      />
                      <div
                        className="w-1.5 bg-[#047857] rounded-t"
                        style={{ height: `${actH}%` }}
                        title={`${m.month} Activated: ${m.activated}`}
                      />
                      <div
                        className="w-1.5 bg-[#BE123C] rounded-t"
                        style={{ height: `${churnH}%` }}
                        title={`${m.month} Churned: ${m.churned}`}
                      />
                    </div>
                    <span className="text-[11px] text-[#5A586E] font-medium">{m.month}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      {/* 3. Subscription Mix & Usage Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Subscription Mix */}
        <section className="bg-white border border-[#E2E1EC] rounded-xl p-5 sm:p-6 shadow-[0_1px_3px_rgba(16,14,38,0.05)] space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2
                className="text-lg font-bold text-[#100E26]"
                style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
              >
                Subscription Mix
              </h2>
              <p className="text-xs text-[#5A586E] mt-0.5">
                Plan-wise active tenant count and recurring revenue.
              </p>
            </div>

            <FilterDropdown
              label="Plan"
              options={PLAN_FILTER_OPTIONS}
              selected={planFilter}
              onSelect={setPlanFilter}
              icon={<Layers className="w-4 h-4" />}
            />
          </div>

          <div className="space-y-4">
            {filteredPlans.map((plan) => (
              <div
                key={plan.planId}
                className="p-4 rounded-xl bg-[#F7F7FB] border border-[#E2E1EC] space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="text-sm font-bold text-[#100E26]">{plan.planName}</span>
                    <span className="text-xs text-[#5A586E] ml-2 font-tabular">
                      ({plan.activeTenants} active tenants)
                    </span>
                  </div>
                  <span className="text-sm font-bold text-[#100E26] font-tabular">
                    {formatCurrencyINR(plan.monthlyRevenue)} / mo
                  </span>
                </div>

                <div className="w-full bg-white border border-[#E2E1EC] h-2.5 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${plan.barColor}`}
                    style={{ width: `${plan.sharePercent}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-xs text-[#5A586E]">
                  <span>Tenant share: {plan.sharePercent}%</span>
                  <Link
                    href="/super-admin/subscriptions"
                    className="font-semibold text-[#4E45D5] hover:underline inline-flex items-center gap-1"
                  >
                    <span>View subscribers</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Usage Alerts */}
        <section className="bg-white border border-[#E2E1EC] rounded-xl p-5 sm:p-6 shadow-[0_1px_3px_rgba(16,14,38,0.05)] space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2
                className="text-lg font-bold text-[#100E26]"
                style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
              >
                Usage Alerts
              </h2>
              <p className="text-xs text-[#5A586E] mt-0.5">
                Tenants near product, catalogue, storage, or user limits.
              </p>
            </div>
            <Link
              href="/super-admin/usage-limits"
              className="btn-secondary !h-9 !px-3 !text-xs shrink-0"
            >
              <Gauge className="w-3.5 h-3.5 text-[#4E45D5]" />
              <span>All Usage</span>
            </Link>
          </div>

          <div className="space-y-3">
            {USAGE_ALERTS_DATA.map((alert) => (
              <div
                key={alert.id}
                className="p-3.5 rounded-xl border border-[#E2E1EC] bg-[#F7F7FB] flex flex-col gap-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#100E26] truncate">
                      {alert.tenantName}
                    </div>
                    <div className="text-xs text-[#5A586E]">
                      {alert.plan} · {alert.resourceType}:{' '}
                      <span className="font-semibold text-[#100E26] font-tabular">
                        {alert.usedLabel} / {alert.limitLabel}
                      </span>
                    </div>
                  </div>
                  <StatusBadge
                    label={`${alert.percentage}% Used`}
                    variant={alert.percentage >= 95 ? 'red' : 'amber'}
                    size="sm"
                  />
                </div>

                <div className="w-full bg-white border border-[#E2E1EC] h-2 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      alert.percentage >= 95 ? 'bg-[#BE123C]' : 'bg-[#B45309]'
                    }`}
                    style={{ width: `${alert.percentage}%` }}
                  />
                </div>

                <div className="flex justify-end">
                  <Link
                    href={alert.href}
                    className="text-xs font-semibold text-[#4E45D5] hover:underline inline-flex items-center gap-1"
                  >
                    <span>Open tenant usage</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* 4. Expiring Soon & Recent Activity */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Expiring Soon (2 cols on xl) */}
        <section className="xl:col-span-2 bg-white border border-[#E2E1EC] rounded-xl shadow-[0_1px_3px_rgba(16,14,38,0.05)] overflow-hidden flex flex-col">
          <div className="p-5 border-b border-[#E2E1EC] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2
                className="text-lg font-bold text-[#100E26]"
                style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
              >
                Expiring Soon
              </h2>
              <p className="text-xs text-[#5A586E] mt-0.5">
                Client subscriptions expiring within the selected renewal window.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Expiring days window"
              className="inline-flex items-center p-1 bg-[#F7F7FB] border border-[#E2E1EC] rounded-lg shrink-0"
            >
              {([7, 15, 30] as const).map((days) => (
                <button
                  key={days}
                  type="button"
                  role="tab"
                  aria-selected={expiringDays === days}
                  onClick={() => setExpiringDays(days)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                    expiringDays === days
                      ? 'bg-white text-[#100E26] shadow-xs border border-[#E2E1EC]/60'
                      : 'text-[#5A586E] hover:text-[#100E26]'
                  }`}
                >
                  {days} Days
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2E1EC] bg-[#F7F7FB] text-xs font-semibold text-[#5A586E] uppercase tracking-wider">
                  <th className="h-11 px-4 py-2.5">Client</th>
                  <th className="h-11 px-4 py-2.5">Plan</th>
                  <th className="h-11 px-4 py-2.5">Expiry Date</th>
                  <th className="h-11 px-4 py-2.5">Days Remaining</th>
                  <th className="h-11 px-4 py-2.5">Renewal Status</th>
                  <th className="h-11 px-4 py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E1EC] text-xs text-[#100E26]">
                {filteredExpiring.map((row) => (
                  <tr key={row.id} className="hover:bg-[#F7F7FB]/70 transition-colors">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-[#100E26]">{row.client}</div>
                      <div className="text-[11px] text-[#5A586E]">{row.city}</div>
                    </td>
                    <td className="px-4 py-3 font-medium whitespace-nowrap">{row.plan}</td>
                    <td className="px-4 py-3 text-[#5A586E] font-tabular whitespace-nowrap">
                      {row.expiryDate}
                    </td>
                    <td className="px-4 py-3 font-bold font-tabular whitespace-nowrap">
                      {row.daysRemaining} days
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <StatusBadge
                        label={row.renewalStatus}
                        variant={row.statusVariant}
                        size="sm"
                      />
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <Link
                        href={row.href}
                        className="font-semibold text-[#4E45D5] hover:underline inline-flex items-center gap-1"
                      >
                        <span>Manage</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Recent Activity */}
        <section className="bg-white border border-[#E2E1EC] rounded-xl p-5 shadow-[0_1px_3px_rgba(16,14,38,0.05)] space-y-4">
          <div>
            <h2
              className="text-lg font-bold text-[#100E26]"
              style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
            >
              Recent Activity
            </h2>
            <p className="text-xs text-[#5A586E] mt-0.5">
              Signups, plan upgrades, payments, suspensions, and tickets.
            </p>
          </div>

          <div className="space-y-3">
            {RECENT_ACTIVITY_DATA.map((act) => (
              <div
                key={act.id}
                className="p-3 rounded-xl border border-[#E2E1EC] bg-[#F7F7FB] space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <StatusBadge label={act.type} variant={act.variant} size="sm" />
                  <span className="text-[11px] text-[#5A586E] font-tabular">
                    {act.timestamp}
                  </span>
                </div>
                <div className="text-xs font-bold text-[#100E26]">{act.clientName}</div>
                <p className="text-xs text-[#5A586E] leading-relaxed">{act.summary}</p>
                <div>
                  <Link
                    href={act.href}
                    className="text-xs font-semibold text-[#4E45D5] hover:underline inline-flex items-center gap-1"
                  >
                    <span>Open related record</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
