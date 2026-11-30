'use client';

import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  Check,
  CreditCard,
  History,
  Lock,
  Mail,
  MessageSquare,
  PlugZap,
  Save,
  ShieldAlert,
  Smartphone,
  UploadCloud,
  X,
} from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import StatusBadge from '@/components/StatusBadge';
import {
  InputField,
  SearchableSelect,
  TextareaField,
} from '@/components/FormControls';
import { useToast } from '@/hooks/useToast';
import { recordAuditLog } from '@/lib/superAdminAuditLogsData';
import {
  CURRENCY_OPTIONS,
  ConfigurationHistoryEntry,
  EMAIL_PROVIDERS,
  INITIAL_CONFIG_HISTORY,
  INITIAL_PLATFORM_SETTINGS,
  PAYMENT_GATEWAY_PROVIDERS,
  PlatformSettingsState,
  RENEWAL_REMINDER_OPTIONS,
  TRIAL_ELIGIBILITY_OPTIONS,
  WHATSAPP_PROVIDERS,
  getConnectionVariant,
} from '@/lib/superAdminSettingsData';
import ConfigurationHistoryDrawer from './ConfigurationHistoryDrawer';

const CURRENT_ADMIN_NAME = 'Vikram Mehta (Super Admin)';

export default function SuperAdminSettings() {
  const { showToast } = useToast();
  const logoInputRef = useRef<HTMLInputElement>(null);

  const [savedSnapshot, setSavedSnapshot] = useState<PlatformSettingsState>(
    INITIAL_PLATFORM_SETTINGS
  );
  const [form, setForm] = useState<PlatformSettingsState>(
    INITIAL_PLATFORM_SETTINGS
  );

  // Write-only secret inputs (never pre-populated from saved secrets)
  const [newPaymentSecret, setNewPaymentSecret] = useState('');
  const [newEmailSecret, setNewEmailSecret] = useState('');
  const [newWhatsappSecret, setNewWhatsappSecret] = useState('');

  const [history, setHistory] = useState<ConfigurationHistoryEntry[]>(
    INITIAL_CONFIG_HISTORY
  );
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [testingProvider, setTestingProvider] = useState<
    'payment' | 'email' | 'whatsapp' | null
  >(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const updateField = <K extends keyof PlatformSettingsState>(
    key: K,
    value: PlatformSettingsState[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key as string]) {
      setErrors((prev) => ({ ...prev, [key as string]: '' }));
    }
  };

  const handleLogoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const previewUrl = URL.createObjectURL(file);
    setForm((prev) => ({
      ...prev,
      platformLogoName: file.name,
      platformLogoUrl: previewUrl,
    }));
    if (errors.platformLogoName) {
      setErrors((prev) => ({ ...prev, platformLogoName: '' }));
    }
  };

  const handleClearLogo = () => {
    setForm((prev) => ({
      ...prev,
      platformLogoName: '',
      platformLogoUrl: '',
    }));
    if (logoInputRef.current) {
      logoInputRef.current.value = '';
    }
  };

  const toggleReminderSchedule = (option: string) => {
    setForm((prev) => {
      const exists = prev.renewalReminderSchedule.includes(option);
      return {
        ...prev,
        renewalReminderSchedule: exists
          ? prev.renewalReminderSchedule.filter((item) => item !== option)
          : [...prev.renewalReminderSchedule, option],
      };
    });
  };

  const validateForm = (): boolean => {
    const nextErrors: Record<string, string> = {};

    if (!form.platformName.trim()) {
      nextErrors.platformName = 'Platform name is required.';
    }
    if (!form.platformLogoName.trim()) {
      nextErrors.platformLogoName = 'Platform logo is required.';
    }
    if (!form.supportEmail.trim()) {
      nextErrors.supportEmail = 'Support email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.supportEmail.trim())) {
      nextErrors.supportEmail = 'Enter a valid support email address.';
    }
    const cleanSupportPhone = form.supportPhone.trim().replace(/[^0-9]/g, '');
    if (!cleanSupportPhone) {
      nextErrors.supportPhone = 'Support phone number is required.';
    } else if (cleanSupportPhone.length !== 10) {
      nextErrors.supportPhone = 'Enter a valid 10-digit mobile number.';
    }
    if (!form.defaultCurrency.trim()) {
      nextErrors.defaultCurrency = 'Default currency is required.';
    }

    if (form.defaultTaxRate !== '') {
      const taxNum = Number(form.defaultTaxRate);
      if (isNaN(taxNum) || taxNum < 0 || taxNum > 100) {
        nextErrors.defaultTaxRate = 'Tax rate must be between 0 and 100%.';
      }
    }
    if (form.trialDurationDays !== '') {
      const trialNum = Number(form.trialDurationDays);
      if (isNaN(trialNum) || trialNum < 0 || trialNum > 365) {
        nextErrors.trialDurationDays = 'Trial days must be between 0 and 365.';
      }
    }
    if (form.gracePeriodDays !== '') {
      const graceNum = Number(form.gracePeriodDays);
      if (isNaN(graceNum) || graceNum < 0 || graceNum > 90) {
        nextErrors.gracePeriodDays = 'Grace period must be between 0 and 90 days.';
      }
    }
    if (
      form.termsUrl.trim() &&
      !/^https?:\/\/.+/i.test(form.termsUrl.trim())
    ) {
      nextErrors.termsUrl = 'Terms URL must start with http:// or https://.';
    }
    if (
      form.privacyUrl.trim() &&
      !/^https?:\/\/.+/i.test(form.privacyUrl.trim())
    ) {
      nextErrors.privacyUrl = 'Privacy URL must start with http:// or https://.';
    }
    if (form.maintenanceMode && !form.maintenanceMessage.trim()) {
      nextErrors.maintenanceMessage =
        'Provide a maintenance notice message when Maintenance Mode is enabled.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSaveSettings = () => {
    if (!validateForm()) {
      showToast(
        'error',
        'Fix validation errors',
        'Complete all required fields marked in red before saving.'
      );
      return;
    }

    const changes: string[] = [];
    if (savedSnapshot.platformName !== form.platformName) {
      changes.push(
        `platformName changed from "${savedSnapshot.platformName}" to "${form.platformName}"`
      );
    }
    if (savedSnapshot.platformLogoName !== form.platformLogoName) {
      changes.push(
        `platformLogo changed from "${savedSnapshot.platformLogoName}" to "${form.platformLogoName}"`
      );
    }
    if (savedSnapshot.supportEmail !== form.supportEmail) {
      changes.push(
        `supportEmail changed from "${savedSnapshot.supportEmail}" to "${form.supportEmail}"`
      );
    }
    if (savedSnapshot.supportPhone !== form.supportPhone) {
      changes.push(
        `supportPhone changed from "${savedSnapshot.supportPhone}" to "${form.supportPhone}"`
      );
    }
    if (savedSnapshot.defaultCurrency !== form.defaultCurrency) {
      changes.push(
        `defaultCurrency changed from "${savedSnapshot.defaultCurrency}" to "${form.defaultCurrency}"`
      );
    }
    if (savedSnapshot.defaultTaxRate !== form.defaultTaxRate) {
      changes.push(
        `defaultTaxRate changed from "${savedSnapshot.defaultTaxRate}%" to "${form.defaultTaxRate}%"`
      );
    }
    if (savedSnapshot.trialDurationDays !== form.trialDurationDays) {
      changes.push(
        `trialDurationDays changed from "${savedSnapshot.trialDurationDays}" to "${form.trialDurationDays}"`
      );
    }
    if (savedSnapshot.gracePeriodDays !== form.gracePeriodDays) {
      changes.push(
        `gracePeriodDays changed from "${savedSnapshot.gracePeriodDays}" to "${form.gracePeriodDays}"`
      );
    }
    if (
      savedSnapshot.renewalReminderSchedule.join(',') !==
      form.renewalReminderSchedule.join(',')
    ) {
      changes.push(
        `renewalReminderSchedule updated to [${form.renewalReminderSchedule.join(', ')}]`
      );
    }
    if (savedSnapshot.paymentGatewayProvider !== form.paymentGatewayProvider) {
      changes.push(
        `paymentGatewayProvider changed from "${savedSnapshot.paymentGatewayProvider}" to "${form.paymentGatewayProvider}"`
      );
    }
    if (savedSnapshot.emailProvider !== form.emailProvider) {
      changes.push(
        `emailProvider changed from "${savedSnapshot.emailProvider}" to "${form.emailProvider}"`
      );
    }
    if (savedSnapshot.whatsappProvider !== form.whatsappProvider) {
      changes.push(
        `whatsappProvider changed from "${savedSnapshot.whatsappProvider}" to "${form.whatsappProvider}"`
      );
    }
    if (savedSnapshot.maintenanceMode !== form.maintenanceMode) {
      changes.push(
        `maintenanceMode changed from "${savedSnapshot.maintenanceMode ? 'ON' : 'OFF'}" to "${
          form.maintenanceMode ? 'ON' : 'OFF'
        }"`
      );
    }

    // Rotate any write-only secrets safely without storing/exposing plaintext in UI state
    const nextState: PlatformSettingsState = {
      ...form,
      paymentSecretConfigured:
        form.paymentSecretConfigured || Boolean(newPaymentSecret.trim()),
      paymentSecretMask: newPaymentSecret.trim()
        ? `••••••••••••${newPaymentSecret.trim().slice(-4).toUpperCase()}`
        : form.paymentSecretMask,
      emailSecretConfigured:
        form.emailSecretConfigured || Boolean(newEmailSecret.trim()),
      emailSecretMask: newEmailSecret.trim()
        ? `••••••••••••${newEmailSecret.trim().slice(-4).toUpperCase()}`
        : form.emailSecretMask,
      whatsappSecretConfigured:
        form.whatsappSecretConfigured || Boolean(newWhatsappSecret.trim()),
      whatsappSecretMask: newWhatsappSecret.trim()
        ? `••••••••••••${newWhatsappSecret.trim().slice(-4).toUpperCase()}`
        : form.whatsappSecretMask,
    };

    if (newPaymentSecret.trim()) {
      changes.push('paymentGateway secret rotated in encrypted server vault');
    }
    if (newEmailSecret.trim()) {
      changes.push('emailProvider credentials rotated in encrypted server vault');
    }
    if (newWhatsappSecret.trim()) {
      changes.push('whatsappProvider token rotated in encrypted server vault');
    }

    const timestamp = `30 Nov 2026 · ${new Date().toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    })}`;

    const entry: ConfigurationHistoryEntry = {
      id: `CFG-${Date.now()}`,
      timestamp,
      performedBy: CURRENT_ADMIN_NAME,
      actionType: 'Settings Updated',
      section: 'Platform Settings',
      summary:
        changes.length > 0
          ? `Updated ${changes.length} global platform setting(s)`
          : 'Re-confirmed global SaaS platform configuration',
      changes:
        changes.length > 0
          ? changes
          : ['All current platform settings verified and saved'],
    };

    setForm(nextState);
    setSavedSnapshot(nextState);
    setNewPaymentSecret('');
    setNewEmailSecret('');
    setNewWhatsappSecret('');
    setHistory((prev) => [entry, ...prev]);

    recordAuditLog({
      userName: CURRENT_ADMIN_NAME,
      module: 'SETTINGS',
      activity: 'UPDATED',
      details:
        changes.length > 0
          ? `Platform settings updated by Vikram Mehta: ${changes.join(', ')}`
          : 'Platform settings saved and confirmed by Vikram Mehta',
    });

    showToast(
      'success',
      'Platform settings saved',
      'Global configuration updated across billing, onboarding, and notifications.'
    );
  };

  const handleTestProvider = (providerKey: 'payment' | 'email' | 'whatsapp') => {
    setTestingProvider(providerKey);
    const nowTime = new Date().toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
    const timestamp = `30 Nov 2026 · ${nowTime}`;

    window.setTimeout(() => {
      setTestingProvider(null);

      if (providerKey === 'payment') {
        const ok = Boolean(form.paymentPublicKeyId.trim() && form.paymentSecretConfigured);
        const nextStatus = ok ? 'Connected' : 'Failed';
        setForm((p) => ({
          ...p,
          paymentConnectionStatus: nextStatus,
          paymentLastTestedAt: timestamp,
        }));
        const entry: ConfigurationHistoryEntry = {
          id: `CFG-${Date.now()}`,
          timestamp,
          performedBy: CURRENT_ADMIN_NAME,
          actionType: 'Provider Tested',
          section: 'Payment Gateway',
          summary: `${form.paymentGatewayProvider} (${form.paymentGatewayMode}) connection test ${
            ok ? 'succeeded' : 'failed'
          }`,
          changes: [`Status: ${nextStatus}`],
        };
        setHistory((p) => [entry, ...p]);
        recordAuditLog({
          userName: CURRENT_ADMIN_NAME,
          module: 'SETTINGS',
          activity: 'UPDATED',
          details: `Payment gateway "${form.paymentGatewayProvider}" connection tested by Vikram Mehta: ${nextStatus}`,
        });
        showToast(
          ok ? 'success' : 'error',
          ok ? 'Payment gateway connected' : 'Payment gateway test failed',
          `${form.paymentGatewayProvider} (${form.paymentGatewayMode}) returned ${nextStatus}.`
        );
      } else if (providerKey === 'email') {
        const ok = Boolean(form.emailSenderAddress.trim() && form.emailSecretConfigured);
        const nextStatus = ok ? 'Connected' : 'Failed';
        setForm((p) => ({
          ...p,
          emailConnectionStatus: nextStatus,
          emailLastTestedAt: timestamp,
        }));
        const entry: ConfigurationHistoryEntry = {
          id: `CFG-${Date.now()}`,
          timestamp,
          performedBy: CURRENT_ADMIN_NAME,
          actionType: 'Provider Tested',
          section: 'Email Provider',
          summary: `${form.emailProvider} SMTP/API health check ${
            ok ? 'succeeded' : 'failed'
          }`,
          changes: [`Sender: ${form.emailSenderAddress} · Status: ${nextStatus}`],
        };
        setHistory((p) => [entry, ...p]);
        recordAuditLog({
          userName: CURRENT_ADMIN_NAME,
          module: 'SETTINGS',
          activity: 'UPDATED',
          details: `Email provider "${form.emailProvider}" connection tested by Vikram Mehta: ${nextStatus}`,
        });
        showToast(
          ok ? 'success' : 'error',
          ok ? 'Email provider connected' : 'Email provider test failed',
          `${form.emailProvider} verified for ${form.emailSenderAddress}.`
        );
      } else {
        const ok = Boolean(form.whatsappPhoneNumberId.trim() && form.whatsappSecretConfigured);
        const nextStatus = ok ? 'Connected' : 'Failed';
        setForm((p) => ({
          ...p,
          whatsappConnectionStatus: nextStatus,
          whatsappLastTestedAt: timestamp,
        }));
        const entry: ConfigurationHistoryEntry = {
          id: `CFG-${Date.now()}`,
          timestamp,
          performedBy: CURRENT_ADMIN_NAME,
          actionType: 'Provider Tested',
          section: 'WhatsApp Provider',
          summary: `${form.whatsappProvider} webhook & template check ${
            ok ? 'succeeded' : 'failed'
          }`,
          changes: [`WABA: ${form.whatsappWabaId} · Status: ${nextStatus}`],
        };
        setHistory((p) => [entry, ...p]);
        recordAuditLog({
          userName: CURRENT_ADMIN_NAME,
          module: 'SETTINGS',
          activity: 'UPDATED',
          details: `WhatsApp provider "${form.whatsappProvider}" connection tested by Vikram Mehta: ${nextStatus}`,
        });
        showToast(
          ok ? 'success' : 'error',
          ok ? 'WhatsApp provider connected' : 'WhatsApp provider test failed',
          `${form.whatsappProvider} (${form.whatsappWabaId}) returned ${nextStatus}.`
        );
      }
    }, 350);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Platform Settings"
        description="Maintain global SaaS configuration used by billing, onboarding, notifications, and tenant provisioning."
        actions={
          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              type="button"
              onClick={() => setIsHistoryOpen(true)}
              className="h-10 px-3.5 rounded-xl border border-[#E2E1EC] bg-white hover:bg-[#F7F6FA] text-[#100E26] text-xs font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <History className="w-4 h-4 text-[#4E45D5]" />
              Configuration History
            </button>
            <button
              type="button"
              onClick={handleSaveSettings}
              className="h-10 px-4 rounded-xl bg-[#4E45D5] hover:bg-[#6860EF] text-white text-xs font-semibold inline-flex items-center gap-2 shadow-xs transition-colors"
            >
              <Save className="w-4 h-4" />
              Save Settings
            </button>
          </div>
        }
      />

      {/* Section 1: Branding, Support Contact & Legal URLs */}
      <section className="bg-white border border-[#E2E1EC] rounded-xl p-6 shadow-xs space-y-5">
        <div className="flex items-center gap-2.5 pb-3 border-b border-[#E2E1EC]">
          <div className="w-8 h-8 rounded-lg bg-[#EEF2FF] text-[#4E45D5] flex items-center justify-center">
            <Building2 className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#100E26]">
              Branding, Support Contact & Legal Links
            </h2>
            <p className="text-xs text-[#5A586E]">
              Core identity shown across tenant onboarding, invoices, and client support channels.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <InputField
            label="Platform Name"
            required
            value={form.platformName}
            onChange={(e) => updateField('platformName', e.target.value)}
            placeholder="e.g. TexLoom"
            error={errors.platformName}
          />

          {/* Platform Logo Upload */}
          <div>
            <label className="block text-xs font-semibold text-[#100E26] mb-1.5">
              Platform Logo <span className="text-[#E11D48]">*</span>
            </label>
            <div
              className={`flex items-center justify-between gap-3 px-3 py-2 rounded-xl border bg-white ${
                errors.platformLogoName
                  ? 'border-[#E11D48]'
                  : 'border-[#E2E1EC]'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                {form.platformLogoUrl ? (
                  <img
                    src={form.platformLogoUrl}
                    alt="Platform logo preview"
                    className="w-9 h-9 rounded-lg object-cover border border-[#E2E1EC] shrink-0"
                  />
                ) : (
                  <div className="w-9 h-9 rounded-lg bg-[#EEF2FF] text-[#4E45D5] font-bold text-xs flex items-center justify-center border border-[#C7D2FE] shrink-0">
                    {(form.platformName || 'TL').slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#100E26] truncate">
                    {form.platformLogoName || 'No logo uploaded'}
                  </p>
                  <p className="text-[10px] text-[#5A586E]">
                    PNG, JPG, or SVG branding mark
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <input
                  ref={logoInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleLogoFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => logoInputRef.current?.click()}
                  className="h-8 px-2.5 rounded-lg border border-[#E2E1EC] bg-[#F7F7FB] hover:bg-[#EEF2FF] text-[11px] font-semibold text-[#100E26] inline-flex items-center gap-1 transition-colors"
                >
                  <UploadCloud className="w-3.5 h-3.5 text-[#4E45D5]" />
                  Upload
                </button>
                {form.platformLogoName && (
                  <button
                    type="button"
                    onClick={handleClearLogo}
                    title="Clear logo"
                    aria-label="Clear platform logo"
                    className="h-8 w-8 rounded-lg border border-[#E2E1EC] bg-white hover:bg-[#FFF1F2] text-[#5A586E] hover:text-[#BE123C] flex items-center justify-center transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
            {errors.platformLogoName && (
              <p className="text-[11px] font-medium text-[#E11D48] mt-1">
                {errors.platformLogoName}
              </p>
            )}
          </div>

          <InputField
            label="Support Email"
            required
            type="email"
            value={form.supportEmail}
            onChange={(e) => updateField('supportEmail', e.target.value)}
            placeholder="support@texloom.in"
            error={errors.supportEmail}
          />

          <InputField
            label="Support Phone"
            required
            type="tel"
            prefixIcon={<Smartphone className="w-4 h-4 text-[#9493A8] shrink-0" />}
            value={form.supportPhone}
            onChange={(e) =>
              updateField(
                'supportPhone',
                e.target.value.replace(/[^0-9]/g, '').slice(0, 10)
              )
            }
            placeholder="Phone number"
            maxLength={10}
            error={errors.supportPhone}
          />

          <InputField
            label="Terms of Service URL"
            type="url"
            value={form.termsUrl}
            onChange={(e) => updateField('termsUrl', e.target.value)}
            placeholder="https://texloom.in/legal/terms-of-service"
            error={errors.termsUrl}
          />

          <InputField
            label="Privacy Policy URL"
            type="url"
            value={form.privacyUrl}
            onChange={(e) => updateField('privacyUrl', e.target.value)}
            placeholder="https://texloom.in/legal/privacy-policy"
            error={errors.privacyUrl}
          />
        </div>
      </section>

      {/* Section 2: Currency, Tax, Trial & Renewal Policies */}
      <section className="bg-white border border-[#E2E1EC] rounded-xl p-6 shadow-xs space-y-5">
        <div className="flex items-center gap-2.5 pb-3 border-b border-[#E2E1EC]">
          <div className="w-8 h-8 rounded-lg bg-[#EEF2FF] text-[#4E45D5] flex items-center justify-center">
            <CreditCard className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#100E26]">
              Billing Defaults, Trial, Grace Period & Renewal Reminders
            </h2>
            <p className="text-xs text-[#5A586E]">
              Finance-approved billing defaults and automated subscription lifecycle timings.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <SearchableSelect
            label="Default Currency"
            required
            placeholder="Select default currency"
            value={form.defaultCurrency}
            onChange={(val) => updateField('defaultCurrency', val)}
            options={CURRENCY_OPTIONS}
            helperText="INR initially for India-first SaaS billing"
            error={errors.defaultCurrency}
          />

          <InputField
            label="Default Tax Rate (%)"
            type="number"
            min="0"
            max="100"
            value={form.defaultTaxRate}
            onChange={(e) => updateField('defaultTaxRate', e.target.value)}
            helperText="Finance-approved default GST rate"
            error={errors.defaultTaxRate}
          />

          <InputField
            label="Trial Duration (Days)"
            type="number"
            min="0"
            max="365"
            value={form.trialDurationDays}
            onChange={(e) => updateField('trialDurationDays', e.target.value)}
            helperText="Default free trial window for new tenants"
            error={errors.trialDurationDays}
          />

          <SearchableSelect
            label="Trial Eligibility Rule"
            placeholder="Select trial eligibility"
            value={form.trialEligibility}
            onChange={(val) => updateField('trialEligibility', val)}
            options={TRIAL_ELIGIBILITY_OPTIONS}
          />

          <InputField
            label="Grace Period (Days)"
            type="number"
            min="0"
            max="90"
            value={form.gracePeriodDays}
            onChange={(e) => updateField('gracePeriodDays', e.target.value)}
            helperText="Days after due date before tenant restrictions apply"
            error={errors.gracePeriodDays}
          />
        </div>

        {/* Multi-select Renewal Reminder Schedule */}
        <div className="pt-2">
          <label className="block text-xs font-semibold text-[#100E26] mb-1.5">
            Renewal Reminder Schedule (Multi-select)
          </label>
          <div className="flex flex-wrap gap-2">
            {RENEWAL_REMINDER_OPTIONS.map((opt) => {
              const selected = form.renewalReminderSchedule.includes(opt);
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => toggleReminderSchedule(opt)}
                  className={`h-9 px-3 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                    selected
                      ? 'bg-[#EEF2FF] border-[#4E45D5] text-[#4338CA]'
                      : 'bg-white border-[#E2E1EC] text-[#5A586E] hover:bg-[#F7F6FA]'
                  }`}
                >
                  {selected && <Check className="w-3.5 h-3.5" />}
                  {opt}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 3: Payment Gateway & Messaging Providers */}
      <section className="bg-white border border-[#E2E1EC] rounded-xl p-6 shadow-xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E2E1EC]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#EEF2FF] text-[#4E45D5] flex items-center justify-center">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#100E26]">
                Payment Gateway & Messaging Providers
              </h2>
              <p className="text-xs text-[#5A586E]">
                Secrets are encrypted in the server vault and never exposed in the UI after saving.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Payment Gateway Card */}
          <div className="p-4 rounded-xl border border-[#E2E1EC] bg-[#F7F7FB]/50 space-y-3.5 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#100E26] inline-flex items-center gap-1.5">
                  <CreditCard className="w-3.5 h-3.5 text-[#4E45D5]" />
                  Payment Gateway
                </span>
                <StatusBadge
                  label={form.paymentConnectionStatus}
                  variant={getConnectionVariant(form.paymentConnectionStatus)}
                  size="sm"
                />
              </div>

              <SearchableSelect
                label="Gateway Provider"
                value={form.paymentGatewayProvider}
                onChange={(val) => updateField('paymentGatewayProvider', val)}
                options={PAYMENT_GATEWAY_PROVIDERS}
              />

              <SearchableSelect
                label="Environment Mode"
                value={form.paymentGatewayMode}
                onChange={(val) =>
                  updateField('paymentGatewayMode', val as 'Live' | 'Sandbox')
                }
                options={[
                  { label: 'Live Production', value: 'Live' },
                  { label: 'Sandbox Testing', value: 'Sandbox' },
                ]}
              />

              <InputField
                label="Public Key ID"
                value={form.paymentPublicKeyId}
                onChange={(e) =>
                  updateField('paymentPublicKeyId', e.target.value)
                }
              />

              <InputField
                label="Rotate Secret Key (Write-Only)"
                type="password"
                autoComplete="new-password"
                value={newPaymentSecret}
                onChange={(e) => setNewPaymentSecret(e.target.value)}
                placeholder={
                  form.paymentSecretConfigured
                    ? `Vault configured (${form.paymentSecretMask})`
                    : 'Enter new API secret'
                }
                helperText="Never exposed after save"
              />
            </div>

            <div className="pt-2 border-t border-[#E2E1EC] flex items-center justify-between gap-2">
              <span className="text-[10px] text-[#5A586E]">
                Tested: {form.paymentLastTestedAt}
              </span>
              <button
                type="button"
                onClick={() => handleTestProvider('payment')}
                disabled={testingProvider === 'payment'}
                className="h-8 px-3 rounded-lg border border-[#E2E1EC] bg-white hover:bg-[#EEF2FF] text-[11px] font-semibold text-[#4E45D5] inline-flex items-center gap-1.5 transition-colors disabled:opacity-60"
              >
                <PlugZap className="w-3.5 h-3.5" />
                {testingProvider === 'payment' ? 'Testing...' : 'Test Connection'}
              </button>
            </div>
          </div>

          {/* Email Provider Card */}
          <div className="p-4 rounded-xl border border-[#E2E1EC] bg-[#F7F7FB]/50 space-y-3.5 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#100E26] inline-flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-[#4E45D5]" />
                  Email Provider
                </span>
                <StatusBadge
                  label={form.emailConnectionStatus}
                  variant={getConnectionVariant(form.emailConnectionStatus)}
                  size="sm"
                />
              </div>

              <SearchableSelect
                label="Email Provider"
                value={form.emailProvider}
                onChange={(val) => updateField('emailProvider', val)}
                options={EMAIL_PROVIDERS}
              />

              <InputField
                label="Verified Sender Email"
                type="email"
                value={form.emailSenderAddress}
                onChange={(e) =>
                  updateField('emailSenderAddress', e.target.value)
                }
              />

              <InputField
                label="SMTP Host / Cloud Region"
                value={form.emailRegionOrHost}
                onChange={(e) =>
                  updateField('emailRegionOrHost', e.target.value)
                }
              />

              <InputField
                label="Rotate API / SMTP Secret (Write-Only)"
                type="password"
                autoComplete="new-password"
                value={newEmailSecret}
                onChange={(e) => setNewEmailSecret(e.target.value)}
                placeholder={
                  form.emailSecretConfigured
                    ? `Vault configured (${form.emailSecretMask})`
                    : 'Enter SMTP/API token'
                }
                helperText="Credentials managed securely"
              />
            </div>

            <div className="pt-2 border-t border-[#E2E1EC] flex items-center justify-between gap-2">
              <span className="text-[10px] text-[#5A586E]">
                Tested: {form.emailLastTestedAt}
              </span>
              <button
                type="button"
                onClick={() => handleTestProvider('email')}
                disabled={testingProvider === 'email'}
                className="h-8 px-3 rounded-lg border border-[#E2E1EC] bg-white hover:bg-[#EEF2FF] text-[11px] font-semibold text-[#4E45D5] inline-flex items-center gap-1.5 transition-colors disabled:opacity-60"
              >
                <PlugZap className="w-3.5 h-3.5" />
                {testingProvider === 'email' ? 'Testing...' : 'Test Connection'}
              </button>
            </div>
          </div>

          {/* WhatsApp Provider Card */}
          <div className="p-4 rounded-xl border border-[#E2E1EC] bg-[#F7F7FB]/50 space-y-3.5 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#100E26] inline-flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-[#4E45D5]" />
                  WhatsApp Provider
                </span>
                <StatusBadge
                  label={form.whatsappConnectionStatus}
                  variant={getConnectionVariant(form.whatsappConnectionStatus)}
                  size="sm"
                />
              </div>

              <SearchableSelect
                label="WhatsApp Provider"
                value={form.whatsappProvider}
                onChange={(val) => updateField('whatsappProvider', val)}
                options={WHATSAPP_PROVIDERS}
              />

              <InputField
                label="Phone Number ID"
                value={form.whatsappPhoneNumberId}
                onChange={(e) =>
                  updateField('whatsappPhoneNumberId', e.target.value)
                }
              />

              <InputField
                label="WABA Account ID"
                value={form.whatsappWabaId}
                onChange={(e) => updateField('whatsappWabaId', e.target.value)}
              />

              <InputField
                label="Rotate Access Token (Write-Only)"
                type="password"
                autoComplete="new-password"
                value={newWhatsappSecret}
                onChange={(e) => setNewWhatsappSecret(e.target.value)}
                placeholder={
                  form.whatsappSecretConfigured
                    ? `Vault configured (${form.whatsappSecretMask})`
                    : 'Enter permanent Meta token'
                }
                helperText="Credentials managed securely"
              />
            </div>

            <div className="pt-2 border-t border-[#E2E1EC] flex items-center justify-between gap-2">
              <span className="text-[10px] text-[#5A586E]">
                Tested: {form.whatsappLastTestedAt}
              </span>
              <button
                type="button"
                onClick={() => handleTestProvider('whatsapp')}
                disabled={testingProvider === 'whatsapp'}
                className="h-8 px-3 rounded-lg border border-[#E2E1EC] bg-white hover:bg-[#EEF2FF] text-[11px] font-semibold text-[#4E45D5] inline-flex items-center gap-1.5 transition-colors disabled:opacity-60"
              >
                <PlugZap className="w-3.5 h-3.5" />
                {testingProvider === 'whatsapp'
                  ? 'Testing...'
                  : 'Test Connection'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Maintenance Mode */}
      <section className="bg-white border border-[#E2E1EC] rounded-xl p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div
              className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                form.maintenanceMode
                  ? 'bg-[#FEF3C7] text-[#B45309]'
                  : 'bg-[#EEF2FF] text-[#4E45D5]'
              }`}
            >
              <ShieldAlert className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#100E26]">
                Platform Maintenance Mode
              </h2>
              <p className="text-xs text-[#5A586E]">
                Show a platform-wide maintenance notice to tenant accounts during scheduled upgrades.
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={form.maintenanceMode}
            onClick={() => updateField('maintenanceMode', !form.maintenanceMode)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              form.maintenanceMode ? 'bg-[#D97706]' : 'bg-[#CBD5E1]'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                form.maintenanceMode ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {form.maintenanceMode && (
          <div className="p-3 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-xs text-[#92400E] flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>
              Maintenance Mode is currently <strong>ON</strong>. Saving will display the notice below across tenant dashboards.
            </span>
          </div>
        )}

        <TextareaField
          label="Maintenance Notice Message"
          rows={3}
          value={form.maintenanceMessage}
          onChange={(e) => updateField('maintenanceMessage', e.target.value)}
          placeholder="Describe maintenance window timing and tenant impact..."
          error={errors.maintenanceMessage}
        />
      </section>

      <ConfigurationHistoryDrawer
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        history={history}
      />
    </div>
  );
}
