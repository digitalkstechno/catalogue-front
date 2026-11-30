'use client';

import React, { useEffect, useState } from 'react';
import {
  Eye,
  KeyRound,
  Download,
  ShieldAlert,
  Clock,
  CheckCircle2,
  Save,
  Building2,
  UserCheck,
  CreditCard,
  Users,
  Gauge,
  Receipt,
  Activity,
  LifeBuoy,
  Smartphone,
} from 'lucide-react';
import CommonDrawer from '@/components/CommonDrawer';
import StatusBadge from '@/components/StatusBadge';
import { InputField, SearchableSelect, TextareaField } from '@/components/FormControls';
import { StatusVariant } from '@/types';
import { formatCurrencyINR } from '@/lib/sampleData';
import { useToast } from '@/hooks/useToast';
import {
  CLIENT_BUSINESS_CATEGORIES,
  ClientTenant,
  ClientUsageMetric,
} from '@/lib/superAdminClientsData';
import { formatLimitValue } from '@/lib/superAdminPlansData';

export type ClientDetailTab =
  | 'overview'
  | 'business_profile'
  | 'subscription'
  | 'users'
  | 'usage'
  | 'payments'
  | 'activity'
  | 'support';

interface ClientDetailDrawerProps {
  client: ClientTenant | null;
  initialTab?: ClientDetailTab;
  onClose: () => void;
  onUpdateProfile: (
    clientId: string,
    profile: Pick<
      ClientTenant,
      'businessName' | 'contact' | 'email' | 'mobile' | 'gstin' | 'address' | 'category'
    >
  ) => void;
  onLogAdminAction: (clientId: string, summary: string) => void;
}

const TABS: {
  key: ClientDetailTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { key: 'overview', label: 'Overview', icon: Building2 },
  { key: 'business_profile', label: 'Business Profile', icon: UserCheck },
  { key: 'subscription', label: 'Subscription', icon: CreditCard },
  { key: 'users', label: 'Users', icon: Users },
  { key: 'usage', label: 'Usage', icon: Gauge },
  { key: 'payments', label: 'Payments', icon: Receipt },
  { key: 'activity', label: 'Activity', icon: Activity },
  { key: 'support', label: 'Support', icon: LifeBuoy },
];

const STATUS_BADGE: Record<string, StatusVariant> = {
  Active: 'green',
  Success: 'green',
  Resolved: 'green',
  Trial: 'blue',
  Lead: 'blue',
  Open: 'amber',
  Invited: 'amber',
  Pending: 'amber',
  Suspended: 'red',
  Expired: 'red',
  Failed: 'red',
  Disabled: 'slate',
  Closed: 'slate',
  Refunded: 'slate',
};

const CATEGORY_OPTIONS = CLIENT_BUSINESS_CATEGORIES.map((c) => ({
  label: c,
  value: c,
}));

const SUPPORT_TIME_LIMITS = [
  { label: '15 minutes', value: '15 mins' },
  { label: '30 minutes', value: '30 mins' },
  { label: '60 minutes', value: '60 mins' },
];

export default function ClientDetailDrawer({
  client,
  initialTab = 'overview',
  onClose,
  onUpdateProfile,
  onLogAdminAction,
}: ClientDetailDrawerProps) {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<ClientDetailTab>(initialTab);

  // Business Profile editable form state
  const [businessName, setBusinessName] = useState('');
  const [contact, setContact] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [gstin, setGstin] = useState('');
  const [address, setAddress] = useState('');
  const [category, setCategory] = useState('');
  const [profileErrors, setProfileErrors] = useState<Record<string, string>>({});

  // Support Mode (Impersonation) sub-drawer state (Drawer, NOT popup)
  const [supportDrawerOpen, setSupportDrawerOpen] = useState(false);
  const [supportReason, setSupportReason] = useState('');
  const [supportTimeLimit, setSupportTimeLimit] = useState('30 mins');
  const [supportReasonError, setSupportReasonError] = useState('');
  const [activeSupportSession, setActiveSupportSession] = useState<{
    reason: string;
    timeLimit: string;
    startedAt: string;
  } | null>(null);

  // Password Reset / Verification Email sub-drawer (Drawer, NOT popup)
  const [emailActionDrawerOpen, setEmailActionDrawerOpen] = useState(false);
  const [emailActionType, setEmailActionType] = useState<'password_reset' | 'verification'>(
    'password_reset'
  );

  useEffect(() => {
    if (!client) return;
    setActiveTab(initialTab);
    setBusinessName(client.businessName);
    setContact(client.contact);
    setEmail(client.email);
    setMobile(client.mobile);
    setGstin(client.gstin);
    setAddress(client.address);
    setCategory(client.category);
    setProfileErrors({});
    setActiveSupportSession(null);
  }, [client, initialTab]);

  const handleSaveProfile = () => {
    if (!client) return;
    const next: Record<string, string> = {};
    if (!businessName.trim()) next.businessName = 'Business name is required';
    if (!contact.trim()) next.contact = 'Contact person is required';
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Valid email is required';
    }
    if (!mobile.trim() || mobile.replace(/[^0-9]/g, '').length < 10) {
      next.mobile = 'Valid 10-digit mobile is required';
    }
    setProfileErrors(next);
    if (Object.keys(next).length > 0) return;

    onUpdateProfile(client.id, {
      businessName: businessName.trim(),
      contact: contact.trim(),
      email: email.trim(),
      mobile: mobile.replace(/[^0-9]/g, '').slice(0, 10),
      gstin: gstin.trim().toUpperCase(),
      address: address.trim(),
      category,
    });
  };

  const handleStartSupportSession = () => {
    if (!client) return;
    if (!supportReason.trim()) {
      setSupportReasonError('Audit reason is required before opening read-only support mode');
      return;
    }
    const startedAt = new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    });
    setActiveSupportSession({
      reason: supportReason.trim(),
      timeLimit: supportTimeLimit,
      startedAt,
    });
    onLogAdminAction(
      client.id,
      `Opened read-only support mode (${supportTimeLimit}) — Reason: ${supportReason.trim()}`
    );
    setSupportDrawerOpen(false);
    setSupportReason('');
    setSupportReasonError('');
    showToast(
      'info',
      'Read-Only Support Mode Active',
      `Session started for ${client.businessName} (${supportTimeLimit}). Audit log recorded.`
    );
  };

  const handleSendAuthEmail = () => {
    if (!client) return;
    const label =
      emailActionType === 'password_reset'
        ? 'Password reset email'
        : 'Account verification email';
    onLogAdminAction(client.id, `Sent ${label.toLowerCase()} to ${client.email}`);
    setEmailActionDrawerOpen(false);
    showToast('success', `${label} sent`, `Dispatched to ${client.email}.`);
  };

  const handleDownloadTenantData = () => {
    if (!client) return;
    const blob = new Blob([JSON.stringify(client, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${client.businessName.toLowerCase().replace(/\s+/g, '_')}_tenant_data.json`;
    a.click();
    URL.revokeObjectURL(url);
    onLogAdminAction(client.id, 'Downloaded tenant data export (permitted admin action)');
    showToast('success', 'Tenant data downloaded', `${client.businessName} export saved.`);
  };

  const renderUsageMeter = (metric: ClientUsageMetric) => {
    const isUnlimited = metric.limit === 'unlimited';
    const pct =
      isUnlimited || Number(metric.limit) === 0
        ? 0
        : Math.min(100, Math.round((metric.used / Number(metric.limit)) * 100));
    const barColor =
      pct >= 90 ? 'bg-[#E11D48]' : pct >= 75 ? 'bg-[#D97706]' : 'bg-[#4E45D5]';

    return (
      <div
        key={metric.label}
        className="p-3.5 rounded-xl border border-[#E2E1EC] bg-white space-y-2"
      >
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-[#100E26]">{metric.label}</span>
          <span className="font-bold text-[#100E26] font-tabular">
            {metric.used.toLocaleString('en-IN')}
            {metric.unit ? ` ${metric.unit}` : ''} /{' '}
            {isUnlimited
              ? 'Unlimited'
              : `${formatLimitValue(metric.limit)}${metric.unit ? ` ${metric.unit}` : ''}`}
          </span>
        </div>
        <div className="h-2 rounded-full bg-[#F1F0F7] overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${
              isUnlimited ? 'bg-[#059669] w-1/4' : barColor
            }`}
            style={isUnlimited ? undefined : { width: `${pct}%` }}
          />
        </div>
        <div className="text-[11px] text-[#5A586E] font-tabular">
          {isUnlimited ? 'Unlimited quota on current plan' : `${pct}% utilized`}
        </div>
      </div>
    );
  };

  return (
    <>
      <CommonDrawer
        isOpen={Boolean(client)}
        onClose={onClose}
        title={client ? client.businessName : 'Client Details'}
        description={
          client
            ? `${client.clientId} • ${client.category} • ${client.email}`
            : 'Single operational view of a tenant'
        }
        cancelText="Close"
        width="2xl"
      >
        {client && (
          <div className="space-y-5">
            {activeSupportSession && (
              <div className="p-3.5 rounded-xl bg-[#FFFBEB] border border-[#F59E0B] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <ShieldAlert className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" />
                  <div className="text-xs text-[#92400E]">
                    <div className="font-bold">
                      READ-ONLY SUPPORT MODE ACTIVE ({activeSupportSession.timeLimit})
                    </div>
                    <div className="text-[11px]">
                      Started at {activeSupportSession.startedAt} • Reason:{' '}
                      {activeSupportSession.reason}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveSupportSession(null);
                    showToast('info', 'Support session ended', 'Exited read-only support mode.');
                  }}
                  className="btn-secondary h-8 px-3 text-xs"
                >
                  End Session
                </button>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2 p-3 rounded-xl bg-[#F7F7FB] border border-[#E2E1EC]">
              <button
                type="button"
                onClick={() => {
                  setSupportReason('');
                  setSupportReasonError('');
                  setSupportDrawerOpen(true);
                }}
                className="btn-primary h-8 px-3 text-xs gap-1.5"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Open Read-Only Support Mode</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setEmailActionType('password_reset');
                  setEmailActionDrawerOpen(true);
                }}
                className="btn-secondary h-8 px-3 text-xs gap-1.5"
              >
                <KeyRound className="w-3.5 h-3.5 text-[#4E45D5]" />
                <span>Send Password Reset / Verification Email</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadTenantData}
                className="btn-secondary h-8 px-3 text-xs gap-1.5"
              >
                <Download className="w-3.5 h-3.5 text-[#059669]" />
                <span>Download Tenant Data</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5 border-b border-[#E2E1EC] pb-3">
              {TABS.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveTab(tab.key)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#4E45D5] text-white shadow-xs'
                        : 'bg-[#F7F7FB] text-[#5A586E] hover:text-[#100E26] hover:bg-[#EEF2FF]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {activeTab === 'overview' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                <div className="p-4 rounded-xl border border-[#E2E1EC] bg-white">
                  <span className="text-[11px] font-medium text-[#5A586E] block mb-1.5">
                    Account Status
                  </span>
                  <StatusBadge
                    variant={STATUS_BADGE[client.accountStatus] || 'slate'}
                    label={client.accountStatus}
                    showDot
                  />
                </div>
                <div className="p-4 rounded-xl border border-[#E2E1EC] bg-white">
                  <span className="text-[11px] font-medium text-[#5A586E] block mb-1">
                    Created Date
                  </span>
                  <span className="text-sm font-bold text-[#100E26] font-tabular">
                    {client.createdDate}
                  </span>
                </div>
                <div className="p-4 rounded-xl border border-[#E2E1EC] bg-white">
                  <span className="text-[11px] font-medium text-[#5A586E] block mb-1">
                    Last Login
                  </span>
                  <span className="text-sm font-bold text-[#100E26] font-tabular">
                    {client.lastLogin || 'Never'}
                  </span>
                </div>
                <div className="p-4 rounded-xl border border-[#E2E1EC] bg-white">
                  <span className="text-[11px] font-medium text-[#5A586E] block mb-1">
                    Current Plan
                  </span>
                  <span className="text-sm font-bold text-[#4E45D5]">{client.currentPlan}</span>
                </div>
                <div className="p-4 rounded-xl border border-[#E2E1EC] bg-white">
                  <span className="text-[11px] font-medium text-[#5A586E] block mb-1">
                    Renewal Date
                  </span>
                  <span className="text-sm font-bold text-[#100E26] font-tabular">
                    {client.renewalDate}
                  </span>
                </div>
              </div>
            )}

            {activeTab === 'business_profile' && (
              <div className="space-y-4 bg-white border border-[#E2E1EC] rounded-xl p-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <InputField
                    label="Business Name"
                    required
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    error={profileErrors.businessName}
                  />
                  <InputField
                    label="Contact Person"
                    required
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    error={profileErrors.contact}
                  />
                  <InputField
                    label="Email"
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    error={profileErrors.email}
                  />
                  <InputField
                    label="Phone Number"
                    required
                    type="tel"
                    prefixIcon={<Smartphone className="w-4 h-4 text-[#9493A8] shrink-0" />}
                    value={mobile}
                    onChange={(e) =>
                      setMobile(e.target.value.replace(/[^0-9]/g, '').slice(0, 10))
                    }
                    placeholder="Phone number"
                    maxLength={10}
                    error={profileErrors.mobile}
                  />
                  <InputField
                    label="GSTIN"
                    value={gstin}
                    onChange={(e) => setGstin(e.target.value.toUpperCase())}
                    maxLength={15}
                  />
                  <SearchableSelect
                    label="Category"
                    value={category}
                    onChange={setCategory}
                    options={CATEGORY_OPTIONS}
                  />
                </div>
                <TextareaField
                  label="Address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  rows={2}
                />
                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    onClick={handleSaveProfile}
                    className="btn-primary h-9 px-4 text-xs gap-1.5"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save Business Profile</span>
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'subscription' && (
              <div className="bg-white border border-[#E2E1EC] rounded-xl p-5 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                  <div>
                    <span className="text-[#5A586E] block mb-1">Plan</span>
                    <span className="font-bold text-sm text-[#4E45D5]">
                      {client.subscription.plan}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#5A586E] block mb-1">Billing Cycle</span>
                    <span className="font-bold text-[#100E26]">
                      {client.subscription.billingCycle}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#5A586E] block mb-1">Status</span>
                    <StatusBadge
                      variant={STATUS_BADGE[client.subscription.status] || 'slate'}
                      label={client.subscription.status}
                      showDot
                    />
                  </div>
                  <div>
                    <span className="text-[#5A586E] block mb-1">Start Date</span>
                    <span className="font-semibold text-[#100E26] font-tabular">
                      {client.subscription.startDate}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#5A586E] block mb-1">End Date</span>
                    <span className="font-semibold text-[#100E26] font-tabular">
                      {client.subscription.endDate}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#5A586E] block mb-1">Renewal</span>
                    <span className="font-semibold text-[#100E26]">
                      {client.subscription.renewal}
                    </span>
                  </div>
                </div>
                <div className="pt-3 border-t border-[#E2E1EC]">
                  <span className="text-xs font-semibold text-[#100E26] block mb-2">
                    Add-ons
                  </span>
                  {client.subscription.addOns.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {client.subscription.addOns.map((addon) => (
                        <span
                          key={addon}
                          className="px-2.5 py-1 rounded-lg bg-[#EEF2FF] text-[#4E45D5] border border-[#C7D2FE] text-xs font-semibold"
                        >
                          {addon}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="text-xs text-[#5A586E]">No active add-ons</span>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'users' && (
              <div className="border border-[#E2E1EC] rounded-xl overflow-hidden bg-white">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#F7F7FB] border-b border-[#E2E1EC] text-[11px] font-bold uppercase text-[#5A586E]">
                      <th className="py-2.5 px-3.5">Tenant User</th>
                      <th className="py-2.5 px-3.5">Role</th>
                      <th className="py-2.5 px-3.5">Email</th>
                      <th className="py-2.5 px-3.5">Status</th>
                      <th className="py-2.5 px-3.5">Last Login</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E1EC]">
                    {client.users.map((u) => (
                      <tr key={u.id}>
                        <td className="py-2.5 px-3.5 font-bold text-[#100E26]">{u.name}</td>
                        <td className="py-2.5 px-3.5 text-[#100E26]">{u.role}</td>
                        <td className="py-2.5 px-3.5 text-[#5A586E]">{u.email}</td>
                        <td className="py-2.5 px-3.5">
                          <StatusBadge
                            variant={STATUS_BADGE[u.status] || 'slate'}
                            label={u.status}
                            showDot
                          />
                        </td>
                        <td className="py-2.5 px-3.5 text-[#5A586E] font-tabular">
                          {u.lastLogin || 'Never'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'usage' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {renderUsageMeter(client.usage.products)}
                {renderUsageMeter(client.usage.categories)}
                {renderUsageMeter(client.usage.catalogues)}
                {renderUsageMeter(client.usage.storage)}
                {renderUsageMeter(client.usage.monthlyOrders)}
                {renderUsageMeter(client.usage.users)}
              </div>
            )}

            {activeTab === 'payments' && (
              <div className="border border-[#E2E1EC] rounded-xl overflow-hidden bg-white">
                {client.payments.length === 0 ? (
                  <div className="p-6 text-center text-xs text-[#5A586E]">
                    No payment transactions recorded yet.
                  </div>
                ) : (
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#F7F7FB] border-b border-[#E2E1EC] text-[11px] font-bold uppercase text-[#5A586E]">
                        <th className="py-2.5 px-3.5">Invoice</th>
                        <th className="py-2.5 px-3.5">Amount</th>
                        <th className="py-2.5 px-3.5">Tax</th>
                        <th className="py-2.5 px-3.5">Payment Mode</th>
                        <th className="py-2.5 px-3.5">Gateway Ref</th>
                        <th className="py-2.5 px-3.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E1EC]">
                      {client.payments.map((p) => (
                        <tr key={p.id}>
                          <td className="py-2.5 px-3.5 font-mono text-[#4E45D5] font-semibold">
                            {p.invoice}
                          </td>
                          <td className="py-2.5 px-3.5 font-bold text-[#100E26] font-tabular">
                            {formatCurrencyINR(p.amount)}
                          </td>
                          <td className="py-2.5 px-3.5 text-[#5A586E] font-tabular">
                            {formatCurrencyINR(p.tax)}
                          </td>
                          <td className="py-2.5 px-3.5 text-[#100E26]">{p.paymentMode}</td>
                          <td className="py-2.5 px-3.5 font-mono text-[11px] text-[#5A586E]">
                            {p.gatewayReference}
                          </td>
                          <td className="py-2.5 px-3.5">
                            <StatusBadge
                              variant={STATUS_BADGE[p.status] || 'slate'}
                              label={p.status}
                              showDot
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            )}

            {activeTab === 'activity' && (
              <div className="space-y-3">
                {client.activity.map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-xl border border-[#E2E1EC] bg-white flex items-start justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-[#EEF2FF] text-[#4E45D5]">
                          {item.type}
                        </span>
                        <span className="text-xs font-semibold text-[#100E26]">
                          {item.summary}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#5A586E]">Actor: {item.actor}</div>
                    </div>
                    <span className="text-[11px] text-[#5A586E] font-tabular shrink-0">
                      {item.timestamp}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'support' && (
              <div className="space-y-3">
                {client.supportTickets.length === 0 ? (
                  <div className="p-6 rounded-xl border border-[#E2E1EC] bg-white text-center text-xs text-[#5A586E]">
                    No support tickets for this tenant.
                  </div>
                ) : (
                  client.supportTickets.map((t) => (
                    <div
                      key={t.id}
                      className="p-4 rounded-xl border border-[#E2E1EC] bg-white space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono font-bold text-[#4E45D5]">
                            {t.id}
                          </span>
                          <span className="text-xs font-bold text-[#100E26]">{t.subject}</span>
                        </div>
                        <StatusBadge
                          variant={STATUS_BADGE[t.status] || 'slate'}
                          label={t.status}
                          showDot
                        />
                      </div>
                      <div className="p-2.5 rounded-lg bg-[#F7F7FB] text-[11px] text-[#5A586E]">
                        <span className="font-semibold text-[#100E26]">Internal Note:</span>{' '}
                        {t.internalNote}
                      </div>
                      <div className="text-[11px] text-[#9493A8]">Last updated: {t.updatedAt}</div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}
      </CommonDrawer>

      <CommonDrawer
        isOpen={supportDrawerOpen}
        onClose={() => setSupportDrawerOpen(false)}
        title="Open Read-Only Support Mode"
        description="Impersonation & support access requires reason, time limit, visible banner, and audit log."
        onSave={handleStartSupportSession}
        saveText="Start Read-Only Session"
        cancelText="Cancel"
        width="md"
        zIndex="z-[60]"
      >
        <div className="space-y-4">
          <div className="p-3.5 rounded-xl bg-[#EEF2FF]/70 border border-[#C7D2FE] text-xs text-[#3730A3] flex items-start gap-2">
            <ShieldAlert className="w-4 h-4 text-[#4E45D5] shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-[#100E26]">Business Rule:</span> Support access
              defaults to <strong>Read-Only</strong>, displays a visible banner, and records an
              immutable audit log entry.
            </div>
          </div>

          <TextareaField
            label="Reason for Support Access"
            required
            value={supportReason}
            onChange={(e) => {
              setSupportReason(e.target.value);
              if (supportReasonError) setSupportReasonError('');
            }}
            placeholder="e.g. Investigating PDF catalogue watermark alignment ticket TKT-408"
            rows={3}
            error={supportReasonError}
          />

          <SearchableSelect
            label="Session Time Limit"
            required
            prefixIcon={<Clock className="w-4 h-4 text-[#9493A8]" />}
            value={supportTimeLimit}
            onChange={setSupportTimeLimit}
            options={SUPPORT_TIME_LIMITS}
          />
        </div>
      </CommonDrawer>

      <CommonDrawer
        isOpen={emailActionDrawerOpen}
        onClose={() => setEmailActionDrawerOpen(false)}
        title="Send Account Email"
        description={`Dispatch a security email to ${client?.email || ''}`}
        onSave={handleSendAuthEmail}
        saveText="Send Email"
        cancelText="Cancel"
        width="md"
        zIndex="z-[60]"
      >
        <div className="space-y-4">
          <SearchableSelect
            label="Email Type"
            required
            value={emailActionType}
            onChange={(val) => setEmailActionType(val as 'password_reset' | 'verification')}
            options={[
              { label: 'Password Reset Email', value: 'password_reset' },
              { label: 'Account Verification Email', value: 'verification' },
            ]}
          />
          <div className="p-3.5 rounded-xl bg-[#F7F7FB] border border-[#E2E1EC] text-xs text-[#5A586E] flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
            <span>
              An email will be sent to{' '}
              <strong className="text-[#100E26]">{client?.email}</strong> and logged in the tenant
              Activity timeline.
            </span>
          </div>
        </div>
      </CommonDrawer>
    </>
  );
}
