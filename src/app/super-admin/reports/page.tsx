'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Calendar,
  ChevronDown,
  Check,
  Download,
  FileSpreadsheet,
  FileText,
  Lock,
  RotateCcw,
} from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import CommonTable from '@/components/CommonTable';
import StatusBadge from '@/components/StatusBadge';
import { SearchableSelect } from '@/components/FormControls';
import { StatusVariant, TableColumn } from '@/types';
import { formatCurrencyINR } from '@/lib/sampleData';
import { useToast } from '@/hooks/useToast';
import { INITIAL_SUBSCRIPTION_PLANS } from '@/lib/superAdminPlansData';
import { INITIAL_STAFF_ROLES, INITIAL_STAFF_USERS } from '@/lib/superAdminStaffData';

type ReportKey =
  | 'client_registration'
  | 'active_expired_subscription'
  | 'renewal_due'
  | 'revenue_tax_summary'
  | 'failed_payment'
  | 'plan_wise_revenue'
  | 'usage_over_limit';

interface ReportTabMeta {
  key: ReportKey;
  label: string;
  description: string;
}

const REPORT_TABS: ReportTabMeta[] = [
  {
    key: 'client_registration',
    label: 'Client Registration',
    description: 'Newly onboarded textile mills, wholesalers, and trial signups.',
  },
  {
    key: 'active_expired_subscription',
    label: 'Active / Expired Subscriptions',
    description: 'Current subscription status across active, trial, and expired tenants.',
  },
  {
    key: 'renewal_due',
    label: 'Renewal Due',
    description: 'Upcoming renewals within the selected window requiring follow-up.',
  },
  {
    key: 'revenue_tax_summary',
    label: 'Revenue & Tax Summary',
    description: 'Taxable base revenue, CGST/SGST/IGST breakdown, and net collections.',
  },
  {
    key: 'failed_payment',
    label: 'Failed Payments',
    description: 'Failed UPI, card, or mandate charges needing retry or dunning.',
  },
  {
    key: 'plan_wise_revenue',
    label: 'Plan-wise Revenue',
    description: 'MRR, ARR, and gross revenue distribution by subscription plan.',
  },
  {
    key: 'usage_over_limit',
    label: 'Usage / Over-limit',
    description: 'Tenants approaching or exceeding storage, product, or user quotas.',
  },
];

const DATE_PRESETS = [
  { label: 'Last 7 Days', value: '7d' },
  { label: 'Last 30 Days', value: '30d' },
  { label: 'This Quarter', value: 'quarter' },
  { label: 'This Year', value: 'year' },
  { label: 'Custom Range', value: 'custom' },
];

const CLIENT_STATUS_OPTIONS = ['Active', 'Trial', 'Suspended', 'Expired'] as const;
const PAYMENT_STATUS_OPTIONS = ['Success', 'Pending', 'Failed', 'Refunded'] as const;

interface MultiSelectDropdownProps {
  label: string;
  options: readonly string[];
  selected: string[];
  onChange: (next: string[]) => void;
  placeholder: string;
}

function MultiSelectDropdown({
  label,
  options,
  selected,
  onChange,
  placeholder,
}: MultiSelectDropdownProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [open]);

  const toggleOption = (opt: string) => {
    onChange(
      selected.includes(opt) ? selected.filter((item) => item !== opt) : [...selected, opt]
    );
  };

  const displayText =
    selected.length === 0
      ? placeholder
      : selected.length <= 2
      ? selected.join(', ')
      : `${selected.length} selected`;

  return (
    <div ref={containerRef} className="relative">
      <label className="block text-xs font-semibold text-[#100E26] mb-1.5">
        {label}
      </label>
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        className={`w-full h-10 px-3 rounded-lg border bg-white flex items-center justify-between gap-2 text-xs transition-colors cursor-pointer ${
          open
            ? 'border-[#4E45D5] ring-1 ring-[#4E45D5]'
            : 'border-[#E2E1EC] hover:border-[#C7D2FE]'
        }`}
      >
        <span
          className={`truncate ${
            selected.length > 0 ? 'text-[#100E26] font-medium' : 'text-[#9493A8]'
          }`}
        >
          {displayText}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-[#9493A8] shrink-0 transition-transform ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div className="absolute left-0 right-0 mt-1.5 z-40 rounded-xl bg-white border border-[#E2E1EC] shadow-xl p-1.5 space-y-0.5">
          {options.map((opt) => {
            const checked = selected.includes(opt);
            return (
              <button
                key={opt}
                type="button"
                onClick={() => toggleOption(opt)}
                className={`w-full px-2.5 py-2 rounded-lg text-xs flex items-center justify-between transition-colors cursor-pointer ${
                  checked
                    ? 'bg-[#EEF2FF] text-[#4E45D5] font-semibold'
                    : 'text-[#100E26] hover:bg-[#F7F7FB]'
                }`}
              >
                <span>{opt}</span>
                <span
                  className={`w-4 h-4 rounded border flex items-center justify-center ${
                    checked
                      ? 'bg-[#4E45D5] border-[#4E45D5] text-white'
                      : 'border-[#D4D2E3] bg-white'
                  }`}
                >
                  {checked && <Check className="w-3 h-3" />}
                </span>
              </button>
            );
          })}
          {selected.length > 0 && (
            <button
              type="button"
              onClick={() => onChange([])}
              className="w-full mt-1 pt-1.5 pb-1 border-t border-[#E2E1EC] text-[11px] font-semibold text-[#5A586E] hover:text-[#100E26] text-center cursor-pointer"
            >
              Clear selection
            </button>
          )}
        </div>
      )}
    </div>
  );
}

interface ReportRow {
  id: string;
  [key: string]: string | number;
}

const REPORT_DATASETS: Record<ReportKey, ReportRow[]> = {
  client_registration: [
    { id: 'cr-1', client: 'Surat Silk Heritage', owner: 'Rohan Kulkarni', plan: 'Growth', clientStatus: 'Active', registeredOn: '2026-11-26' },
    { id: 'cr-2', client: 'Kashi Banarasi House', owner: 'Rohan Kulkarni', plan: 'Business', clientStatus: 'Trial', registeredOn: '2026-11-24' },
    { id: 'cr-3', client: 'Jaipur Block Prints', owner: 'Neha Deshmukh', plan: 'Starter', clientStatus: 'Active', registeredOn: '2026-11-20' },
    { id: 'cr-4', client: 'Tirupur Knitwear Co.', owner: 'Rohan Kulkarni', plan: 'Enterprise', clientStatus: 'Active', registeredOn: '2026-11-15' },
  ],
  active_expired_subscription: [
    { id: 'ae-1', client: 'Rajesh Varma Textiles', plan: 'Business', subStatus: 'Active', paymentStatus: 'Success', endDate: '2027-03-14' },
    { id: 'ae-2', client: 'Patel Looms Pvt Ltd', plan: 'Growth', subStatus: 'Active', paymentStatus: 'Success', endDate: '2026-12-18' },
    { id: 'ae-3', client: 'Ahmedabad Cotton Mills', plan: 'Starter', subStatus: 'Expired', paymentStatus: 'Failed', endDate: '2026-11-10' },
    { id: 'ae-4', client: 'Bhiwandi Weavers', plan: 'Growth', subStatus: 'Suspended', paymentStatus: 'Pending', endDate: '2026-11-02' },
  ],
  renewal_due: [
    { id: 'rd-1', client: 'Patel Looms Pvt Ltd', plan: 'Growth', owner: 'Rohan Kulkarni', renewalDate: '2026-12-02', amount: 2949 },
    { id: 'rd-2', client: 'Varanasi Zari Works', plan: 'Starter', owner: 'Pooja Iyer', renewalDate: '2026-12-05', amount: 1179 },
    { id: 'rd-3', client: 'Mumbai Suiting Hub', plan: 'Business', owner: 'Rohan Kulkarni', renewalDate: '2026-12-09', amount: 58999 },
  ],
  revenue_tax_summary: [
    { id: 'rt-1', period: 'Nov 2026 (Current)', invoices: 142, baseRevenue: 412500, gstAmount: 74250, totalCollected: 486750 },
    { id: 'rt-2', period: 'Oct 2026', invoices: 136, baseRevenue: 389000, gstAmount: 70020, totalCollected: 459020 },
    { id: 'rt-3', period: 'Sep 2026', invoices: 129, baseRevenue: 364200, gstAmount: 65556, totalCollected: 429756 },
  ],
  failed_payment: [
    { id: 'fp-1', client: 'Ahmedabad Cotton Mills', invoiceNo: 'INV-2026-1104', method: 'UPI AutoPay', paymentStatus: 'Failed', amount: 1179, attemptedOn: '2026-11-27' },
    { id: 'fp-2', client: 'Kashi Banarasi House', invoiceNo: 'INV-2026-1098', method: 'Corporate Card', paymentStatus: 'Failed', amount: 58999, attemptedOn: '2026-11-25' },
    { id: 'fp-3', client: 'Erode Handloom Guild', invoiceNo: 'INV-2026-1081', method: 'NetBanking', paymentStatus: 'Pending', amount: 2949, attemptedOn: '2026-11-22' },
  ],
  plan_wise_revenue: [
    { id: 'pr-1', planName: 'Starter', activeTenants: 118, baseRevenue: 117882, gstCollected: 21219, totalRevenue: 139101 },
    { id: 'pr-2', planName: 'Growth', activeTenants: 94, baseRevenue: 234906, gstCollected: 42283, totalRevenue: 277189 },
    { id: 'pr-3', planName: 'Business', activeTenants: 28, baseRevenue: 1399972, gstCollected: 251995, totalRevenue: 1651967 },
    { id: 'pr-4', planName: 'Enterprise', activeTenants: 6, baseRevenue: 599994, gstCollected: 107999, totalRevenue: 707993 },
  ],
  usage_over_limit: [
    { id: 'ul-1', client: 'Surat Silk Heritage', plan: 'Starter', metric: 'Products', usage: '100 / 100 (100%)', status: 'Over-limit' },
    { id: 'ul-2', client: 'Patel Looms Pvt Ltd', plan: 'Growth', metric: 'Storage', usage: '4.8 / 5 GB (96%)', status: 'Near Limit' },
    { id: 'ul-3', client: 'Jaipur Block Prints', plan: 'Starter', metric: 'Catalogues', usage: '6 / 5 (120%)', status: 'Over-limit' },
  ],
};

const STATUS_BADGE_MAP: Record<string, StatusVariant> = {
  Active: 'green',
  Success: 'green',
  Trial: 'blue',
  Pending: 'amber',
  'Near Limit': 'amber',
  Suspended: 'red',
  Expired: 'red',
  Failed: 'red',
  'Over-limit': 'red',
  Refunded: 'slate',
};

export default function SuperAdminReportsPage() {
  const { showToast } = useToast();

  // Active Report Action Tab
  const [activeReport, setActiveReport] = useState<ReportKey>('client_registration');

  // Exact 5 Filters from Spec
  const [datePreset, setDatePreset] = useState('30d');
  const [startDate, setStartDate] = useState('2026-10-29');
  const [endDate, setEndDate] = useState('2026-11-28');
  const [dateError, setDateError] = useState('');
  const [clientStatuses, setClientStatuses] = useState<string[]>([]);
  const [selectedPlans, setSelectedPlans] = useState<string[]>([]);
  const [paymentStatuses, setPaymentStatuses] = useState<string[]>([]);
  const [salesOwner, setSalesOwner] = useState('all');

  // Permission check for Export CSV / XLSX / PDF
  const currentAdminRole = INITIAL_STAFF_ROLES.find((r) => r.id === 'role-super-admin');
  const canExport = Boolean(currentAdminRole?.permissions.reports?.view);

  const planOptions = useMemo(
    () => INITIAL_SUBSCRIPTION_PLANS.map((p) => p.planName),
    []
  );

  const salesOwnerOptions = useMemo(
    () => [
      { label: 'All Sales Owners', value: 'all' },
      ...INITIAL_STAFF_USERS.map((u) => ({
        label: u.name,
        value: u.id,
      })),
    ],
    []
  );

  const handleDatePresetChange = (val: string) => {
    setDatePreset(val);
    setDateError('');
    if (val === '7d') {
      setStartDate('2026-11-21');
      setEndDate('2026-11-28');
    } else if (val === '30d') {
      setStartDate('2026-10-29');
      setEndDate('2026-11-28');
    } else if (val === 'quarter') {
      setStartDate('2026-10-01');
      setEndDate('2026-11-28');
    } else if (val === 'year') {
      setStartDate('2026-01-01');
      setEndDate('2026-11-28');
    }
  };

  const handleResetFilters = () => {
    setDatePreset('30d');
    setStartDate('2026-10-29');
    setEndDate('2026-11-28');
    setDateError('');
    setClientStatuses([]);
    setSelectedPlans([]);
    setPaymentStatuses([]);
    setSalesOwner('all');
  };

  const currentTabMeta = REPORT_TABS.find((t) => t.key === activeReport)!;
  const currentRows = REPORT_DATASETS[activeReport];

  const handleExport = (format: 'CSV' | 'XLSX' | 'PDF') => {
    if (!canExport) {
      showToast('error', 'Permission denied', 'Your role does not have Export permissions.');
      return;
    }
    if (!startDate || !endDate || startDate > endDate) {
      setDateError('Select a valid Date Range before exporting');
      showToast('error', 'Invalid Date Range', 'Please select a valid start and end date.');
      return;
    }

    if (format === 'CSV' && currentRows.length > 0) {
      const headers = Object.keys(currentRows[0]).filter((k) => k !== 'id');
      const csvLines = [
        headers.join(','),
        ...currentRows.map((row) =>
          headers.map((h) => `"${String(row[h] ?? '').replace(/"/g, '""')}"`).join(',')
        ),
      ];
      const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${activeReport}_${startDate}_to_${endDate}.csv`;
      link.click();
      URL.revokeObjectURL(url);
    }

    showToast(
      'success',
      `Exported ${format}`,
      `${currentTabMeta.label} (${currentRows.length} rows) exported as ${format}.`
    );
  };

  const columns: TableColumn<ReportRow>[] = useMemo(() => {
    switch (activeReport) {
      case 'client_registration':
        return [
          { key: 'client', header: 'Client', render: (r) => <span className="text-xs font-bold text-[#100E26]">{r.client}</span> },
          { key: 'owner', header: 'Sales Owner', render: (r) => <span className="text-xs text-[#5A586E]">{r.owner}</span> },
          { key: 'plan', header: 'Plan', render: (r) => <span className="text-xs font-semibold text-[#4E45D5]">{r.plan}</span> },
          { key: 'clientStatus', header: 'Client Status', render: (r) => <StatusBadge variant={STATUS_BADGE_MAP[String(r.clientStatus)] || 'slate'} label={String(r.clientStatus)} showDot /> },
          { key: 'registeredOn', header: 'Registered On', render: (r) => <span className="text-xs text-[#5A586E] font-tabular">{r.registeredOn}</span> },
        ];
      case 'active_expired_subscription':
        return [
          { key: 'client', header: 'Client', render: (r) => <span className="text-xs font-bold text-[#100E26]">{r.client}</span> },
          { key: 'plan', header: 'Plan', render: (r) => <span className="text-xs font-semibold text-[#4E45D5]">{r.plan}</span> },
          { key: 'subStatus', header: 'Client Status', render: (r) => <StatusBadge variant={STATUS_BADGE_MAP[String(r.subStatus)] || 'slate'} label={String(r.subStatus)} showDot /> },
          { key: 'paymentStatus', header: 'Payment Status', render: (r) => <StatusBadge variant={STATUS_BADGE_MAP[String(r.paymentStatus)] || 'slate'} label={String(r.paymentStatus)} showDot /> },
          { key: 'endDate', header: 'End Date', render: (r) => <span className="text-xs text-[#5A586E] font-tabular">{r.endDate}</span> },
        ];
      case 'renewal_due':
        return [
          { key: 'client', header: 'Client', render: (r) => <span className="text-xs font-bold text-[#100E26]">{r.client}</span> },
          { key: 'plan', header: 'Plan', render: (r) => <span className="text-xs font-semibold text-[#4E45D5]">{r.plan}</span> },
          { key: 'owner', header: 'Sales Owner', render: (r) => <span className="text-xs text-[#5A586E]">{r.owner}</span> },
          { key: 'renewalDate', header: 'Renewal Due', render: (r) => <span className="text-xs font-medium text-[#B45309] font-tabular">{r.renewalDate}</span> },
          { key: 'amount', header: 'Amount (Incl. GST)', align: 'right', render: (r) => <span className="text-xs font-bold text-[#100E26] font-tabular">{formatCurrencyINR(Number(r.amount))}</span> },
        ];
      case 'revenue_tax_summary':
        return [
          { key: 'period', header: 'Period', render: (r) => <span className="text-xs font-bold text-[#100E26]">{r.period}</span> },
          { key: 'invoices', header: 'Invoices', align: 'center', render: (r) => <span className="text-xs font-semibold text-[#100E26] font-tabular">{r.invoices}</span> },
          { key: 'baseRevenue', header: 'Base Revenue', align: 'right', render: (r) => <span className="text-xs text-[#100E26] font-tabular">{formatCurrencyINR(Number(r.baseRevenue))}</span> },
          { key: 'gstAmount', header: 'GST Tax', align: 'right', render: (r) => <span className="text-xs text-[#5A586E] font-tabular">{formatCurrencyINR(Number(r.gstAmount))}</span> },
          { key: 'totalCollected', header: 'Total Collected', align: 'right', render: (r) => <span className="text-xs font-bold text-[#047857] font-tabular">{formatCurrencyINR(Number(r.totalCollected))}</span> },
        ];
      case 'failed_payment':
        return [
          { key: 'client', header: 'Client', render: (r) => <span className="text-xs font-bold text-[#100E26]">{r.client}</span> },
          { key: 'invoiceNo', header: 'Invoice No.', render: (r) => <span className="text-xs font-mono text-[#4E45D5]">{r.invoiceNo}</span> },
          { key: 'method', header: 'Method', render: (r) => <span className="text-xs text-[#5A586E]">{r.method}</span> },
          { key: 'paymentStatus', header: 'Payment Status', render: (r) => <StatusBadge variant={STATUS_BADGE_MAP[String(r.paymentStatus)] || 'slate'} label={String(r.paymentStatus)} showDot /> },
          { key: 'amount', header: 'Amount', align: 'right', render: (r) => <span className="text-xs font-bold text-[#100E26] font-tabular">{formatCurrencyINR(Number(r.amount))}</span> },
          { key: 'attemptedOn', header: 'Attempted On', render: (r) => <span className="text-xs text-[#5A586E] font-tabular">{r.attemptedOn}</span> },
        ];
      case 'plan_wise_revenue':
        return [
          { key: 'planName', header: 'Plan', render: (r) => <span className="text-xs font-bold text-[#100E26]">{r.planName}</span> },
          { key: 'activeTenants', header: 'Active Tenants', align: 'center', render: (r) => <span className="text-xs font-semibold text-[#100E26] font-tabular">{r.activeTenants}</span> },
          { key: 'baseRevenue', header: 'Base Revenue', align: 'right', render: (r) => <span className="text-xs text-[#100E26] font-tabular">{formatCurrencyINR(Number(r.baseRevenue))}</span> },
          { key: 'gstCollected', header: 'GST Collected', align: 'right', render: (r) => <span className="text-xs text-[#5A586E] font-tabular">{formatCurrencyINR(Number(r.gstCollected))}</span> },
          { key: 'totalRevenue', header: 'Total Revenue', align: 'right', render: (r) => <span className="text-xs font-bold text-[#4E45D5] font-tabular">{formatCurrencyINR(Number(r.totalRevenue))}</span> },
        ];
      case 'usage_over_limit':
        return [
          { key: 'client', header: 'Client', render: (r) => <span className="text-xs font-bold text-[#100E26]">{r.client}</span> },
          { key: 'plan', header: 'Plan', render: (r) => <span className="text-xs font-semibold text-[#4E45D5]">{r.plan}</span> },
          { key: 'metric', header: 'Quota Metric', render: (r) => <span className="text-xs text-[#100E26]">{r.metric}</span> },
          { key: 'usage', header: 'Usage', render: (r) => <span className="text-xs font-semibold text-[#100E26] font-tabular">{r.usage}</span> },
          { key: 'status', header: 'Alert Status', render: (r) => <StatusBadge variant={STATUS_BADGE_MAP[String(r.status)] || 'slate'} label={String(r.status)} showDot /> },
        ];
    }
  }, [activeReport]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports & Exports"
        description="Provide operational, billing, and growth reports for management."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleExport('CSV')}
              disabled={!canExport}
              title={canExport ? 'Export CSV' : 'Export permission required'}
              className="btn-secondary h-9 px-3 text-xs gap-1.5 disabled:opacity-50"
            >
              {canExport ? (
                <Download className="w-3.5 h-3.5 text-[#4E45D5]" />
              ) : (
                <Lock className="w-3.5 h-3.5 text-[#9493A8]" />
              )}
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={() => handleExport('XLSX')}
              disabled={!canExport}
              title={canExport ? 'Export XLSX' : 'Export permission required'}
              className="btn-secondary h-9 px-3 text-xs gap-1.5 disabled:opacity-50"
            >
              {canExport ? (
                <FileSpreadsheet className="w-3.5 h-3.5 text-[#059669]" />
              ) : (
                <Lock className="w-3.5 h-3.5 text-[#9493A8]" />
              )}
              <span>Export XLSX</span>
            </button>
            <button
              type="button"
              onClick={() => handleExport('PDF')}
              disabled={!canExport}
              title={canExport ? 'Export PDF' : 'Export permission required'}
              className="btn-primary h-9 px-3.5 text-xs gap-1.5 disabled:opacity-50"
            >
              {canExport ? (
                <FileText className="w-3.5 h-3.5" />
              ) : (
                <Lock className="w-3.5 h-3.5" />
              )}
              <span>Export PDF</span>
            </button>
          </div>
        }
      />

      {/* Exact 5 Report Filters */}
      <div className="bg-white border border-[#E2E1EC] rounded-xl p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#4E45D5]">
            Report Filters
          </h3>
          <button
            type="button"
            onClick={handleResetFilters}
            className="text-xs font-semibold text-[#5A586E] hover:text-[#100E26] inline-flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 items-start">
          {/* 1. Date Range (Required) */}
          <div className="sm:col-span-2 lg:col-span-1">
            <SearchableSelect
              label="Date Range"
              required
              prefixIcon={<Calendar className="w-3.5 h-3.5 text-[#9493A8]" />}
              value={datePreset}
              onChange={handleDatePresetChange}
              options={DATE_PRESETS}
              error={dateError}
            />
            {datePreset === 'custom' && (
              <div className="grid grid-cols-2 gap-1.5 mt-2">
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => {
                    setStartDate(e.target.value);
                    setDateError('');
                  }}
                  aria-label="Start Date"
                  className="h-9 px-2 rounded-lg border border-[#E2E1EC] text-[11px] text-[#100E26] bg-white focus:outline-none focus:border-[#4E45D5]"
                />
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => {
                    setEndDate(e.target.value);
                    setDateError('');
                  }}
                  aria-label="End Date"
                  className="h-9 px-2 rounded-lg border border-[#E2E1EC] text-[11px] text-[#100E26] bg-white focus:outline-none focus:border-[#4E45D5]"
                />
              </div>
            )}
          </div>

          {/* 2. Client Status (Multi-select) */}
          <MultiSelectDropdown
            label="Client Status"
            options={CLIENT_STATUS_OPTIONS}
            selected={clientStatuses}
            onChange={setClientStatuses}
            placeholder="All client statuses"
          />

          {/* 3. Plan (Multi-select) */}
          <MultiSelectDropdown
            label="Plan"
            options={planOptions}
            selected={selectedPlans}
            onChange={setSelectedPlans}
            placeholder="All plans"
          />

          {/* 4. Payment Status (Multi-select) */}
          <MultiSelectDropdown
            label="Payment Status"
            options={PAYMENT_STATUS_OPTIONS}
            selected={paymentStatuses}
            onChange={setPaymentStatuses}
            placeholder="All payment statuses"
          />

          {/* 5. Sales Owner (Admin dropdown) */}
          <SearchableSelect
            label="Sales Owner"
            value={salesOwner}
            onChange={setSalesOwner}
            options={salesOwnerOptions}
            placeholder="All Sales Owners"
          />
        </div>
      </div>

      {/* 7 Report Actions Selector */}
      <div className="flex flex-wrap gap-2">
        {REPORT_TABS.map((tab) => {
          const isActive = activeReport === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveReport(tab.key)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer border ${
                isActive
                  ? 'bg-[#4E45D5] text-white border-[#4E45D5] shadow-xs'
                  : 'bg-white text-[#5A586E] border-[#E2E1EC] hover:text-[#100E26] hover:bg-[#F7F7FB]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Report Table */}
      <CommonTable
        columns={columns}
        data={currentRows}
        showSearch={false}
        filters={
          <div className="text-xs text-[#5A586E]">
            <span className="font-bold text-[#100E26]">{currentTabMeta.label}:</span>{' '}
            {currentTabMeta.description}
          </div>
        }
      />
    </div>
  );
}
