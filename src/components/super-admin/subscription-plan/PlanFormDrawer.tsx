'use client';

import React, { useEffect, useState } from 'react';
import { AlertTriangle, IndianRupee } from 'lucide-react';
import CommonDrawer from '@/components/CommonDrawer';
import { InputField, SearchableSelect, TextareaField } from '@/components/FormControls';
import {
  BillingPeriod,
  FEATURE_ACCESS_ITEMS,
  FeatureAccessKey,
  LimitValue,
  PlanStatus,
  StorageUnit,
  SubscriptionPlan,
  createDefaultFeatureAccess,
} from '@/lib/superAdminPlansData';

interface PlanFormDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  editingPlan: SubscriptionPlan | null;
  mode: 'create' | 'edit' | 'duplicate';
  existingPlanCodes: string[];
  onSave: (plan: Omit<SubscriptionPlan, 'id'> & { id?: string }) => void;
}

const BILLING_PERIOD_OPTIONS: { label: string; value: BillingPeriod | '' }[] = [
  { label: 'Select Billing Period', value: '' },
  { label: 'Monthly', value: 'Monthly' },
  { label: 'Quarterly', value: 'Quarterly' },
  { label: 'Half-yearly', value: 'Half-yearly' },
  { label: 'Yearly', value: 'Yearly' },
  { label: 'Custom', value: 'Custom' },
];

const GST_OPTIONS = [
  { label: 'Select GST Rate (%)', value: '' },
  { label: '0%', value: '0' },
  { label: '5%', value: '5' },
  { label: '12%', value: '12' },
  { label: '18% (Default)', value: '18' },
  { label: '28%', value: '28' },
];

const PLAN_STATUS_OPTIONS: { label: string; value: PlanStatus | '' }[] = [
  { label: 'Select Plan Status', value: '' },
  { label: 'Draft', value: 'Draft' },
  { label: 'Active', value: 'Active' },
  { label: 'Archived', value: 'Archived' },
];

const STORAGE_UNIT_OPTIONS: { label: string; value: StorageUnit }[] = [
  { label: 'GB', value: 'GB' },
  { label: 'MB', value: 'MB' },
];

interface LimitFieldProps {
  label: string;
  required?: boolean;
  value: string;
  unlimited: boolean;
  onValueChange: (val: string) => void;
  onUnlimitedChange: (unlimited: boolean) => void;
  placeholder?: string;
  helperText?: string;
  error?: string;
}

function LimitInputField({
  label,
  required,
  value,
  unlimited,
  onValueChange,
  onUnlimitedChange,
  placeholder,
  helperText,
  error,
}: LimitFieldProps) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label className="block text-xs font-semibold text-[#100E26]">
          {label}
          {required && <span className="text-[#E11D48] ml-0.5">*</span>}
        </label>
        <label className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#5A586E] cursor-pointer">
          <input
            type="checkbox"
            checked={unlimited}
            onChange={(e) => onUnlimitedChange(e.target.checked)}
            className="w-3.5 h-3.5 rounded border-[#D4D2E3] text-[#4E45D5] focus:ring-[#4E45D5] cursor-pointer"
          />
          <span>Unlimited</span>
        </label>
      </div>
      <input
        type="number"
        min={0}
        disabled={unlimited}
        value={unlimited ? '' : value}
        onChange={(e) => onValueChange(e.target.value)}
        placeholder={unlimited ? 'Unlimited' : placeholder || 'Enter limit'}
        className={`w-full h-10 px-3 rounded-lg border text-xs transition-colors focus:outline-none ${
          unlimited
            ? 'bg-[#F7F7FB] text-[#9493A8] border-[#E2E1EC] cursor-not-allowed'
            : error
            ? 'bg-white text-[#100E26] border-[#E11D48] focus:ring-1 focus:ring-[#E11D48]'
            : 'bg-white text-[#100E26] border-[#E2E1EC] focus:border-[#4E45D5] focus:ring-1 focus:ring-[#4E45D5]'
        }`}
      />
      {error && <p className="text-[11px] text-[#E11D48] mt-1 font-medium">{error}</p>}
      {!error && helperText && <p className="text-[11px] text-[#5A586E] mt-1">{helperText}</p>}
    </div>
  );
}

export default function PlanFormDrawer({
  isOpen,
  onClose,
  editingPlan,
  mode,
  existingPlanCodes,
  onSave,
}: PlanFormDrawerProps) {
  const [planName, setPlanName] = useState('');
  const [planCode, setPlanCode] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [billingPeriod, setBillingPeriod] = useState<BillingPeriod | ''>('');
  const [basePrice, setBasePrice] = useState('');
  const [gstRate, setGstRate] = useState('');
  const [trialDays, setTrialDays] = useState('0');

  const [maxTenantUsers, setMaxTenantUsers] = useState('');
  const [maxTenantUsersUnlimited, setMaxTenantUsersUnlimited] = useState(false);

  const [maxProducts, setMaxProducts] = useState('');
  const [maxProductsUnlimited, setMaxProductsUnlimited] = useState(false);

  const [maxCategories, setMaxCategories] = useState('');
  const [maxCategoriesUnlimited, setMaxCategoriesUnlimited] = useState(false);

  const [maxCatalogues, setMaxCatalogues] = useState('');
  const [maxCataloguesUnlimited, setMaxCataloguesUnlimited] = useState(false);

  const [storageLimit, setStorageLimit] = useState('');
  const [storageUnit, setStorageUnit] = useState<StorageUnit>('GB');

  const [monthlyOrdersInquiries, setMonthlyOrdersInquiries] = useState('');
  const [monthlyOrdersUnlimited, setMonthlyOrdersUnlimited] = useState(false);

  const [featureAccess, setFeatureAccess] = useState<Record<FeatureAccessKey, boolean>>(
    createDefaultFeatureAccess
  );
  const [planVisibility, setPlanVisibility] = useState(true);
  const [planStatus, setPlanStatus] = useState<PlanStatus | ''>('');
  const [sortOrder, setSortOrder] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!isOpen) return;

    if (editingPlan) {
      setPlanName(mode === 'duplicate' ? `${editingPlan.planName} Copy` : editingPlan.planName);
      setPlanCode(
        mode === 'duplicate' ? `${editingPlan.planCode}_COPY` : editingPlan.planCode
      );
      setShortDescription(editingPlan.shortDescription);
      setBillingPeriod(editingPlan.billingPeriod);
      setBasePrice(String(editingPlan.basePrice));
      setGstRate(String(editingPlan.gstRate));
      setTrialDays(String(editingPlan.trialDays));

      setMaxTenantUsersUnlimited(editingPlan.maxTenantUsers === 'unlimited');
      setMaxTenantUsers(
        editingPlan.maxTenantUsers === 'unlimited' ? '' : String(editingPlan.maxTenantUsers)
      );

      setMaxProductsUnlimited(editingPlan.maxProducts === 'unlimited');
      setMaxProducts(
        editingPlan.maxProducts === 'unlimited' ? '' : String(editingPlan.maxProducts)
      );

      setMaxCategoriesUnlimited(editingPlan.maxCategories === 'unlimited');
      setMaxCategories(
        editingPlan.maxCategories === 'unlimited' ? '' : String(editingPlan.maxCategories)
      );

      setMaxCataloguesUnlimited(editingPlan.maxCatalogues === 'unlimited');
      setMaxCatalogues(
        editingPlan.maxCatalogues === 'unlimited' ? '' : String(editingPlan.maxCatalogues)
      );

      setStorageLimit(String(editingPlan.storageLimit));
      setStorageUnit(editingPlan.storageUnit);

      setMonthlyOrdersUnlimited(editingPlan.monthlyOrdersInquiries === 'unlimited');
      setMonthlyOrdersInquiries(
        editingPlan.monthlyOrdersInquiries === 'unlimited' ||
          editingPlan.monthlyOrdersInquiries === null
          ? ''
          : String(editingPlan.monthlyOrdersInquiries)
      );

      setFeatureAccess({ ...editingPlan.featureAccess });
      setPlanVisibility(editingPlan.planVisibility);
      setPlanStatus(mode === 'duplicate' ? 'Draft' : editingPlan.planStatus);
      setSortOrder(editingPlan.sortOrder !== null ? String(editingPlan.sortOrder) : '');
    } else {
      setPlanName('');
      setPlanCode('');
      setShortDescription('');
      setBillingPeriod('');
      setBasePrice('');
      setGstRate('');
      setTrialDays('0');
      setMaxTenantUsers('');
      setMaxTenantUsersUnlimited(false);
      setMaxProducts('');
      setMaxProductsUnlimited(false);
      setMaxCategories('');
      setMaxCategoriesUnlimited(false);
      setMaxCatalogues('');
      setMaxCataloguesUnlimited(false);
      setStorageLimit('');
      setStorageUnit('GB');
      setMonthlyOrdersInquiries('');
      setMonthlyOrdersUnlimited(false);
      setFeatureAccess(createDefaultFeatureAccess());
      setPlanVisibility(true);
      setPlanStatus('');
      setSortOrder('');
    }
    setErrors({});
  }, [isOpen, editingPlan, mode]);

  const toggleFeature = (key: FeatureAccessKey) => {
    setFeatureAccess((prev) => ({ ...prev, [key]: !prev[key] }));
    if (errors.featureAccess) {
      setErrors((prev) => ({ ...prev, featureAccess: '' }));
    }
  };

  const validate = () => {
    const next: Record<string, string> = {};
    const trimmedName = planName.trim();
    const trimmedCode = planCode.trim().toUpperCase();

    if (!trimmedName) next.planName = 'Plan Name is required';
    if (!trimmedCode) {
      next.planCode = 'Plan Code is required';
    } else if (
      existingPlanCodes.some(
        (code) =>
          code.toUpperCase() === trimmedCode &&
          (mode !== 'edit' || code.toUpperCase() !== editingPlan?.planCode.toUpperCase())
      )
    ) {
      next.planCode = 'Plan Code must be unique';
    }

    if (!billingPeriod) next.billingPeriod = 'Billing Period is required';

    const priceNum = Number(basePrice);
    if (basePrice === '' || isNaN(priceNum) || priceNum < 0) {
      next.basePrice = 'Valid Base Price (INR) is required';
    }

    const gstNum = Number(gstRate);
    if (gstRate === '' || isNaN(gstNum) || gstNum < 0 || gstNum > 100) {
      next.gstRate = 'Valid GST Rate (0–100) is required';
    }

    if (trialDays !== '' && (isNaN(Number(trialDays)) || Number(trialDays) < 0 || !Number.isInteger(Number(trialDays)))) {
      next.trialDays = 'Trial Days must be 0 or a positive integer';
    }

    if (!maxTenantUsersUnlimited && (maxTenantUsers === '' || Number(maxTenantUsers) < 1)) {
      next.maxTenantUsers = 'Enter a valid limit or select Unlimited';
    }
    if (!maxProductsUnlimited && (maxProducts === '' || Number(maxProducts) < 1)) {
      next.maxProducts = 'Enter a valid limit or select Unlimited';
    }
    if (!maxCategoriesUnlimited && (maxCategories === '' || Number(maxCategories) < 1)) {
      next.maxCategories = 'Enter a valid limit or select Unlimited';
    }
    if (!maxCataloguesUnlimited && (maxCatalogues === '' || Number(maxCatalogues) < 1)) {
      next.maxCatalogues = 'Enter a valid limit or select Unlimited';
    }

    if (storageLimit === '' || isNaN(Number(storageLimit)) || Number(storageLimit) <= 0) {
      next.storageLimit = 'Valid Storage Limit is required';
    }

    const hasAnyFeature = FEATURE_ACCESS_ITEMS.some((f) => featureAccess[f.key]);
    if (!hasAnyFeature) {
      next.featureAccess = 'Enable at least one feature in Feature Access';
    }

    if (!planStatus) next.planStatus = 'Plan Status is required';

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = () => {
    if (!validate() || !billingPeriod || !planStatus) return;

    const toLimit = (val: string, unlimited: boolean): LimitValue =>
      unlimited ? 'unlimited' : Number(val);

    onSave({
      id: mode === 'edit' ? editingPlan?.id : undefined,
      planName: planName.trim(),
      planCode: planCode.trim().toUpperCase(),
      shortDescription: shortDescription.trim(),
      billingPeriod,
      basePrice: Number(basePrice),
      gstRate: Number(gstRate),
      trialDays: trialDays === '' ? 0 : Number(trialDays),
      maxTenantUsers: toLimit(maxTenantUsers, maxTenantUsersUnlimited),
      maxProducts: toLimit(maxProducts, maxProductsUnlimited),
      maxCategories: toLimit(maxCategories, maxCategoriesUnlimited),
      maxCatalogues: toLimit(maxCatalogues, maxCataloguesUnlimited),
      storageLimit: Number(storageLimit),
      storageUnit,
      monthlyOrdersInquiries: monthlyOrdersUnlimited
        ? 'unlimited'
        : monthlyOrdersInquiries === ''
        ? null
        : Number(monthlyOrdersInquiries),
      featureAccess,
      planVisibility,
      planStatus,
      sortOrder: sortOrder === '' ? null : Number(sortOrder),
    });
  };

  const title =
    mode === 'edit'
      ? `Edit Plan — ${editingPlan?.planName}`
      : mode === 'duplicate'
      ? `Duplicate Plan — ${editingPlan?.planName}`
      : 'Create Subscription Plan';

  return (
    <CommonDrawer
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      description="Create and maintain packages that define what a tenant can use and how much it pays."
      onSave={handleSave}
      saveText={mode === 'edit' ? 'Save Plan' : 'Create Plan'}
      cancelText="Cancel"
      width="2xl"
    >
      <div className="space-y-5">
        {mode === 'edit' && editingPlan?.planStatus === 'Active' && (
          <div className="p-3.5 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] flex items-start gap-2.5 text-xs text-[#92400E]">
            <AlertTriangle className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Live Plan Business Rule:</span> Never silently reduce an existing tenant&apos;s entitlement when editing a live plan; define whether changes apply immediately or on next renewal and keep historical plan snapshots on subscriptions/invoices.
            </div>
          </div>
        )}

        {/* Basic Identity */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InputField
            label="Plan Name"
            required
            value={planName}
            onChange={(e) => {
              setPlanName(e.target.value);
              if (errors.planName) setErrors((p) => ({ ...p, planName: '' }));
            }}
            placeholder="e.g. Starter, Growth, Business, Enterprise"
            error={errors.planName}
          />
          <InputField
            label="Plan Code"
            required
            value={planCode}
            onChange={(e) => {
              setPlanCode(e.target.value.toUpperCase().replace(/\s+/g, '_'));
              if (errors.planCode) setErrors((p) => ({ ...p, planCode: '' }));
            }}
            placeholder="e.g. GROWTH_MONTHLY"
            helperText="Unique stable code used by billing logic"
            error={errors.planCode}
          />
        </div>

        <TextareaField
          label="Short Description"
          value={shortDescription}
          onChange={(e) => setShortDescription(e.target.value)}
          placeholder="Shown on pricing page"
          rows={2}
        />

        {/* Pricing & Billing */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 pt-2 border-t border-[#E2E1EC]">
          <SearchableSelect
            label="Billing Period"
            required
            value={billingPeriod}
            onChange={(val) => {
              setBillingPeriod(val as BillingPeriod | '');
              if (errors.billingPeriod) setErrors((p) => ({ ...p, billingPeriod: '' }));
            }}
            options={BILLING_PERIOD_OPTIONS}
            placeholder="Select Billing Period"
            error={errors.billingPeriod}
          />

          <InputField
            label="Base Price (INR)"
            required
            type="number"
            min={0}
            prefixIcon={<IndianRupee className="w-3.5 h-3.5 text-[#9493A8]" />}
            value={basePrice}
            onChange={(e) => {
              setBasePrice(e.target.value);
              if (errors.basePrice) setErrors((p) => ({ ...p, basePrice: '' }));
            }}
            placeholder="Before tax"
            helperText="Before tax"
            error={errors.basePrice}
          />

          <SearchableSelect
            label="GST Rate (%)"
            required
            value={gstRate}
            onChange={(val) => {
              setGstRate(val);
              if (errors.gstRate) setErrors((p) => ({ ...p, gstRate: '' }));
            }}
            options={GST_OPTIONS}
            placeholder="Select GST Rate (%)"
            helperText="Default 18%; configurable"
            error={errors.gstRate}
          />

          <InputField
            label="Trial Days"
            type="number"
            min={0}
            step={1}
            value={trialDays}
            onChange={(e) => {
              setTrialDays(e.target.value);
              if (errors.trialDays) setErrors((p) => ({ ...p, trialDays: '' }));
            }}
            placeholder="0"
            helperText="0 or positive integer"
            error={errors.trialDays}
          />
        </div>

        {/* Quotas & Limits */}
        <div className="space-y-4 pt-2 border-t border-[#E2E1EC]">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#4E45D5]">
            Plan Limits & Quotas
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <LimitInputField
              label="Max Tenant Users"
              required
              value={maxTenantUsers}
              unlimited={maxTenantUsersUnlimited}
              onValueChange={(val) => {
                setMaxTenantUsers(val);
                if (errors.maxTenantUsers) setErrors((p) => ({ ...p, maxTenantUsers: '' }));
              }}
              onUnlimitedChange={(u) => {
                setMaxTenantUsersUnlimited(u);
                if (errors.maxTenantUsers) setErrors((p) => ({ ...p, maxTenantUsers: '' }));
              }}
              placeholder="Tenant team member cap"
              error={errors.maxTenantUsers}
            />

            <LimitInputField
              label="Max Products"
              required
              value={maxProducts}
              unlimited={maxProductsUnlimited}
              onValueChange={(val) => {
                setMaxProducts(val);
                if (errors.maxProducts) setErrors((p) => ({ ...p, maxProducts: '' }));
              }}
              onUnlimitedChange={(u) => {
                setMaxProductsUnlimited(u);
                if (errors.maxProducts) setErrors((p) => ({ ...p, maxProducts: '' }));
              }}
              placeholder="Product count cap"
              error={errors.maxProducts}
            />

            <LimitInputField
              label="Max Categories"
              required
              value={maxCategories}
              unlimited={maxCategoriesUnlimited}
              onValueChange={(val) => {
                setMaxCategories(val);
                if (errors.maxCategories) setErrors((p) => ({ ...p, maxCategories: '' }));
              }}
              onUnlimitedChange={(u) => {
                setMaxCategoriesUnlimited(u);
                if (errors.maxCategories) setErrors((p) => ({ ...p, maxCategories: '' }));
              }}
              placeholder="Category count cap"
              error={errors.maxCategories}
            />

            <LimitInputField
              label="Max Catalogues"
              required
              value={maxCatalogues}
              unlimited={maxCataloguesUnlimited}
              onValueChange={(val) => {
                setMaxCatalogues(val);
                if (errors.maxCatalogues) setErrors((p) => ({ ...p, maxCatalogues: '' }));
              }}
              onUnlimitedChange={(u) => {
                setMaxCataloguesUnlimited(u);
                if (errors.maxCatalogues) setErrors((p) => ({ ...p, maxCatalogues: '' }));
              }}
              placeholder="Published/draft count cap"
              error={errors.maxCatalogues}
            />

            {/* Storage Limit (Number + Unit) */}
            <div>
              <label className="block text-xs font-semibold text-[#100E26] mb-1.5">
                Storage Limit<span className="text-[#E11D48] ml-0.5">*</span>
              </label>
              <div className="flex gap-2 items-start">
                <input
                  type="number"
                  min={1}
                  value={storageLimit}
                  onChange={(e) => {
                    setStorageLimit(e.target.value);
                    if (errors.storageLimit) setErrors((p) => ({ ...p, storageLimit: '' }));
                  }}
                  placeholder="e.g. 500 or 5"
                  className={`flex-1 h-10 px-3 rounded-lg border text-xs bg-white text-[#100E26] focus:outline-none ${
                    errors.storageLimit
                      ? 'border-[#E11D48] focus:ring-1 focus:ring-[#E11D48]'
                      : 'border-[#E2E1EC] focus:border-[#4E45D5] focus:ring-1 focus:ring-[#4E45D5]'
                  }`}
                />
                <div className="w-24 shrink-0">
                  <SearchableSelect
                    value={storageUnit}
                    onChange={(val) => setStorageUnit((val as StorageUnit) || 'GB')}
                    options={STORAGE_UNIT_OPTIONS}
                    className="min-w-0"
                  />
                </div>
              </div>
              {errors.storageLimit && (
                <p className="text-[11px] text-[#E11D48] mt-1 font-medium">
                  {errors.storageLimit}
                </p>
              )}
            </div>

            <LimitInputField
              label="Monthly Orders / Inquiries"
              value={monthlyOrdersInquiries}
              unlimited={monthlyOrdersUnlimited}
              onValueChange={setMonthlyOrdersInquiries}
              onUnlimitedChange={setMonthlyOrdersUnlimited}
              placeholder="Optional monthly cap"
              helperText="Shared or separate cap per month"
            />
          </div>
        </div>

        {/* Feature Access Toggle Matrix */}
        <div className="space-y-3 pt-2 border-t border-[#E2E1EC]">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold uppercase tracking-wider text-[#4E45D5]">
              Feature Access<span className="text-[#E11D48] ml-0.5">*</span>
            </label>
            <span className="text-[11px] text-[#5A586E]">
              {FEATURE_ACCESS_ITEMS.filter((f) => featureAccess[f.key]).length} /{' '}
              {FEATURE_ACCESS_ITEMS.length} enabled
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {FEATURE_ACCESS_ITEMS.map((item) => {
              const enabled = Boolean(featureAccess[item.key]);
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => toggleFeature(item.key)}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                    enabled
                      ? 'bg-[#EEF2FF]/60 border-[#4E45D5] text-[#100E26]'
                      : 'bg-white border-[#E2E1EC] text-[#5A586E] hover:bg-[#F7F7FB]'
                  }`}
                >
                  <span className="text-xs font-semibold">{item.label}</span>
                  <span
                    className={`relative inline-flex h-4 w-7 shrink-0 rounded-full transition-colors ${
                      enabled ? 'bg-[#4E45D5]' : 'bg-[#CBD5E1]'
                    }`}
                  >
                    <span
                      className={`inline-block h-3 w-3 mt-0.5 rounded-full bg-white transition-transform ${
                        enabled ? 'translate-x-3.5' : 'translate-x-0.5'
                      }`}
                    />
                  </span>
                </button>
              );
            })}
          </div>
          {errors.featureAccess && (
            <p className="text-[11px] text-[#E11D48] font-medium">{errors.featureAccess}</p>
          )}
        </div>

        {/* Visibility, Status, Sort Order */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-[#E2E1EC] items-start">
          <div>
            <label className="block text-xs font-semibold text-[#100E26] mb-1.5">
              Plan Visibility<span className="text-[#E11D48] ml-0.5">*</span>
            </label>
            <div className="h-10 px-3 rounded-lg border border-[#E2E1EC] bg-[#F7F7FB] flex items-center justify-between">
              <span className="text-xs font-medium text-[#100E26]">
                {planVisibility ? 'Visible' : 'Hidden'}
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={planVisibility}
                onClick={() => setPlanVisibility((v) => !v)}
                className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                  planVisibility ? 'bg-[#4E45D5]' : 'bg-[#CBD5E1]'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${
                    planVisibility ? 'translate-x-4' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
            <p className="text-[11px] text-[#5A586E] mt-1">
              Visible / hidden on client pricing page
            </p>
          </div>

          <SearchableSelect
            label="Plan Status"
            required
            value={planStatus}
            onChange={(val) => {
              setPlanStatus(val as PlanStatus | '');
              if (errors.planStatus) setErrors((p) => ({ ...p, planStatus: '' }));
            }}
            options={PLAN_STATUS_OPTIONS}
            placeholder="Select Plan Status"
            error={errors.planStatus}
          />

          <InputField
            label="Sort Order"
            type="number"
            min={0}
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            placeholder="e.g. 1"
            helperText="Pricing page display order"
          />
        </div>
      </div>
    </CommonDrawer>
  );
}
