'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Building2, Clock, Globe, Hash, Mail, MapPin, Phone, User } from 'lucide-react';
import CommonDrawer from '@/components/CommonDrawer';
import StatusBadge from '@/components/StatusBadge';
import { InputField, SearchableSelect, TextareaField } from '@/components/FormControls';
import {
  CLIENT_BUSINESS_CATEGORIES,
  ClientAccountStatus,
  ClientTenant,
  INDIAN_STATES_LIST,
  SIGNUP_SOURCE_OPTIONS,
  SignupSource,
} from '@/lib/superAdminClientsData';
import { INITIAL_SUBSCRIPTION_PLANS } from '@/lib/superAdminPlansData';
import { INITIAL_STAFF_USERS } from '@/lib/superAdminStaffData';

interface ClientFormDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  editingClient: ClientTenant | null;
  onSave: (client: ClientTenant, isEdit: boolean) => void;
}

const CATEGORY_OPTIONS = [
  { label: 'Select Business Category', value: '' },
  ...CLIENT_BUSINESS_CATEGORIES.map((c) => ({ label: c, value: c })),
];

const STATE_OPTIONS = [
  { label: 'Select State', value: '' },
  ...INDIAN_STATES_LIST.map((s) => ({ label: s, value: s })),
];

const SIGNUP_SOURCE_SELECT = [
  { label: 'Select Signup Source', value: '' },
  ...SIGNUP_SOURCE_OPTIONS.map((s) => ({ label: s, value: s })),
];

const ACCOUNT_STATUS_OPTIONS: { label: string; value: ClientAccountStatus | '' }[] = [
  { label: 'Select Account Status', value: '' },
  { label: 'Lead', value: 'Lead' },
  { label: 'Trial', value: 'Trial' },
  { label: 'Active', value: 'Active' },
  { label: 'Suspended', value: 'Suspended' },
  { label: 'Closed', value: 'Closed' },
];

const COUNTRY_CODE_OPTIONS = [
  { label: '+91 (IN)', value: '+91' },
  { label: '+971 (AE)', value: '+971' },
  { label: '+1 (US)', value: '+1' },
  { label: '+44 (UK)', value: '+44' },
];

const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;

export default function ClientFormDrawer({
  isOpen,
  onClose,
  editingClient,
  onSave,
}: ClientFormDrawerProps) {
  const [clientId, setClientId] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [contact, setContact] = useState('');
  const [email, setEmail] = useState('');
  const [countryCode, setCountryCode] = useState('+91');
  const [mobile, setMobile] = useState('');
  const [category, setCategory] = useState('');
  const [gstin, setGstin] = useState('');
  const [state, setState] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [website, setWebsite] = useState('');
  const [signupSource, setSignupSource] = useState<SignupSource | ''>('');
  const [assignedSalesOwner, setAssignedSalesOwner] = useState('');
  const [accountStatus, setAccountStatus] = useState<ClientAccountStatus | ''>('');
  const [internalNotes, setInternalNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!isOpen) return;
    if (editingClient) {
      setClientId(editingClient.clientId);
      setBusinessName(editingClient.businessName);
      setContact(editingClient.contact);
      setEmail(editingClient.email);
      setCountryCode(editingClient.countryCode || '+91');
      setMobile(editingClient.mobile);
      setCategory(editingClient.category);
      setGstin(editingClient.gstin);
      setState(editingClient.state);
      setCity(editingClient.city);
      setAddress(editingClient.address);
      setWebsite(editingClient.website);
      setSignupSource(editingClient.signupSource);
      setAssignedSalesOwner(editingClient.assignedSalesOwner);
      setAccountStatus(editingClient.accountStatus);
      setInternalNotes(editingClient.internalNotes);
    } else {
      setClientId(`TEN-2026-${Math.floor(1000 + Math.random() * 9000)}`);
      setBusinessName('');
      setContact('');
      setEmail('');
      setCountryCode('+91');
      setMobile('');
      setCategory('');
      setGstin('');
      setState('');
      setCity('');
      setAddress('');
      setWebsite('');
      setSignupSource('');
      setAssignedSalesOwner('');
      setAccountStatus('');
      setInternalNotes('');
    }
    setErrors({});
  }, [isOpen, editingClient]);

  const salesOwnerOptions = useMemo(
    () => [
      { label: 'Select Sales Owner', value: '' },
      ...INITIAL_STAFF_USERS.map((u) => ({ label: u.name, value: u.name })),
    ],
    []
  );

  const validate = () => {
    const next: Record<string, string> = {};
    if (!businessName.trim()) next.businessName = 'Business / Organization Name is required';
    if (!contact.trim()) next.contact = 'Primary Contact Name is required';
    if (!email.trim()) {
      next.email = 'Email Address is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Enter a valid email address';
    }
    const cleanMobile = mobile.replace(/[^0-9]/g, '');
    if (!cleanMobile || cleanMobile.length < 10) {
      next.mobile = 'Valid 10-digit mobile number is required';
    }
    if (!category) next.category = 'Business Category is required';

    const trimmedGstin = gstin.trim().toUpperCase();
    if (trimmedGstin && !GSTIN_REGEX.test(trimmedGstin)) {
      next.gstin = 'Enter a valid 15-character GSTIN (e.g. 24AABCU9603R1ZM)';
    }

    const trimmedWebsite = website.trim();
    if (trimmedWebsite && !/^https?:\/\/.+\..+/.test(trimmedWebsite)) {
      next.website = 'Enter a valid URL starting with http:// or https://';
    }

    if (!accountStatus) next.accountStatus = 'Account Status is required';

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = () => {
    if (!validate() || !accountStatus) return;

    const today = new Date().toISOString().slice(0, 10);
    const nowLabel = new Date().toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
    const cleanMobile = mobile.replace(/[^0-9]/g, '').slice(0, 10);

    if (editingClient) {
      const updated: ClientTenant = {
        ...editingClient,
        businessName: businessName.trim(),
        contact: contact.trim(),
        email: email.trim(),
        countryCode,
        mobile: cleanMobile,
        category,
        gstin: gstin.trim().toUpperCase(),
        state,
        city: city.trim(),
        address: address.trim(),
        website: website.trim(),
        signupSource: (signupSource || 'Manual') as SignupSource,
        assignedSalesOwner,
        accountStatus,
        internalNotes: internalNotes.trim(),
      };
      onSave(updated, true);
      return;
    }

    const defaultPlan = INITIAL_SUBSCRIPTION_PLANS[0];
    const newClient: ClientTenant = {
      id: `cli-${Date.now()}`,
      clientId,
      accountStatus,
      createdDate: today,
      createdAt: nowLabel,
      lastLogin: null,
      currentPlan: defaultPlan.planName,
      renewalDate: today,
      emailVerified: 'Pending',
      mobileVerified: 'Pending',
      businessName: businessName.trim(),
      contact: contact.trim(),
      email: email.trim(),
      countryCode,
      mobile: cleanMobile,
      category,
      gstin: gstin.trim().toUpperCase(),
      state,
      city: city.trim(),
      address: address.trim(),
      website: website.trim(),
      signupSource: (signupSource || 'Manual') as SignupSource,
      assignedSalesOwner,
      internalNotes: internalNotes.trim(),
      subscription: {
        plan: defaultPlan.planName,
        billingCycle: defaultPlan.billingPeriod,
        startDate: today,
        endDate: today,
        renewal: accountStatus === 'Trial' ? 'Trial period active' : 'Auto-renew enabled',
        status: accountStatus,
        addOns: [],
      },
      users: [
        {
          id: `tu-${Date.now()}`,
          name: contact.trim(),
          role: 'Owner',
          email: email.trim(),
          status: 'Active',
          lastLogin: null,
        },
      ],
      usage: {
        products: { label: 'Products', used: 0, limit: defaultPlan.maxProducts },
        categories: { label: 'Categories', used: 0, limit: defaultPlan.maxCategories },
        catalogues: { label: 'Catalogues', used: 0, limit: defaultPlan.maxCatalogues },
        storage: {
          label: 'Storage',
          used: 0,
          limit: defaultPlan.storageLimit,
          unit: defaultPlan.storageUnit,
        },
        monthlyOrders: {
          label: 'Monthly Orders',
          used: 0,
          limit: defaultPlan.monthlyOrdersInquiries ?? 'unlimited',
        },
        users: { label: 'Users', used: 1, limit: defaultPlan.maxTenantUsers },
      },
      payments: [],
      activity: [
        {
          id: `act-${Date.now()}`,
          type: 'Admin Action',
          summary: `Tenant workspace ${clientId} created (${accountStatus})`,
          actor: 'Vikram Mehta (Super Admin)',
          timestamp: nowLabel,
        },
      ],
      supportTickets: [],
    };

    onSave(newClient, false);
  };

  return (
    <CommonDrawer
      isOpen={isOpen}
      onClose={onClose}
      title={editingClient ? `Edit Client — ${editingClient.businessName}` : 'Add Client Tenant'}
      description="Manage every business registered on the platform with isolated tenant workspaces."
      onSave={handleSave}
      saveText={editingClient ? 'Save Changes' : 'Create Client'}
      cancelText="Cancel"
      width="2xl"
    >
      <div className="space-y-5">
        {/* 1. Client ID (Auto-generated / Read-only) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InputField
            label="Client ID"
            required
            prefixIcon={<Hash className="w-4 h-4 text-[#9493A8]" />}
            value={clientId}
            readOnly
            disabled
            helperText="Auto-generated unique tenant identifier"
          />
          <SearchableSelect
            label="Account Status"
            required
            value={accountStatus}
            onChange={(val) => {
              setAccountStatus(val as ClientAccountStatus | '');
              if (errors.accountStatus) setErrors((p) => ({ ...p, accountStatus: '' }));
            }}
            options={ACCOUNT_STATUS_OPTIONS}
            placeholder="Select Account Status"
            error={errors.accountStatus}
          />
        </div>

        {/* 2. Business & Primary Contact */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InputField
            label="Business / Organization Name"
            required
            prefixIcon={<Building2 className="w-4 h-4 text-[#9493A8]" />}
            value={businessName}
            onChange={(e) => {
              setBusinessName(e.target.value);
              if (errors.businessName) setErrors((p) => ({ ...p, businessName: '' }));
            }}
            placeholder="Registered or trading name"
            error={errors.businessName}
          />
          <InputField
            label="Primary Contact Name"
            required
            prefixIcon={<User className="w-4 h-4 text-[#9493A8]" />}
            value={contact}
            onChange={(e) => {
              setContact(e.target.value);
              if (errors.contact) setErrors((p) => ({ ...p, contact: '' }));
            }}
            placeholder="Main account owner"
            error={errors.contact}
          />
        </div>

        {/* 3. Email & Mobile Number with Country Code */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
          <InputField
            label="Email Address"
            required
            type="email"
            prefixIcon={<Mail className="w-4 h-4 text-[#9493A8]" />}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (errors.email) setErrors((p) => ({ ...p, email: '' }));
            }}
            placeholder="Unique login/contact email"
            error={errors.email}
          />

          <div>
            <label className="block text-xs font-semibold text-[#100E26] mb-1.5">
              Mobile Number<span className="text-[#E11D48] ml-0.5">*</span>
            </label>
            <div className="flex gap-2 items-start">
              <div className="w-28 shrink-0">
                <SearchableSelect
                  value={countryCode}
                  onChange={(val) => setCountryCode(val || '+91')}
                  options={COUNTRY_CODE_OPTIONS}
                  className="min-w-0"
                />
              </div>
              <div
                className={`flex-1 h-10 px-3 rounded-lg border bg-white flex items-center gap-2 ${
                  errors.mobile
                    ? 'border-[#E11D48] ring-1 ring-[#E11D48]'
                    : 'border-[#E2E1EC] focus-within:border-[#4E45D5] focus-within:ring-1 focus-within:ring-[#4E45D5]'
                }`}
              >
                <Phone className="w-4 h-4 text-[#9493A8] shrink-0" />
                <input
                  type="tel"
                  value={mobile}
                  onChange={(e) => {
                    setMobile(e.target.value.replace(/[^0-9]/g, '').slice(0, 10));
                    if (errors.mobile) setErrors((p) => ({ ...p, mobile: '' }));
                  }}
                  placeholder="10-digit mobile"
                  maxLength={10}
                  className="w-full h-full text-xs text-[#100E26] placeholder-[#9493A8] bg-transparent focus:outline-none"
                />
              </div>
            </div>
            {errors.mobile && (
              <p className="text-[11px] text-[#E11D48] mt-1 font-medium">{errors.mobile}</p>
            )}
          </div>
        </div>

        {/* 4. Business Category & GSTIN */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <SearchableSelect
            label="Business Category"
            required
            value={category}
            onChange={(val) => {
              setCategory(val);
              if (errors.category) setErrors((p) => ({ ...p, category: '' }));
            }}
            options={CATEGORY_OPTIONS}
            placeholder="Select Business Category"
            error={errors.category}
          />
          <InputField
            label="GSTIN"
            value={gstin}
            onChange={(e) => {
              setGstin(e.target.value.toUpperCase());
              if (errors.gstin) setErrors((p) => ({ ...p, gstin: '' }));
            }}
            placeholder="e.g. 24AABCU9603R1ZM"
            maxLength={15}
            error={errors.gstin}
          />
        </div>

        {/* 5. State & City */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <SearchableSelect
            label="State"
            value={state}
            onChange={setState}
            options={STATE_OPTIONS}
            placeholder="Select State"
          />
          <InputField
            label="City"
            prefixIcon={<MapPin className="w-4 h-4 text-[#9493A8]" />}
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Business location city"
          />
        </div>

        {/* 6. Full Address */}
        <TextareaField
          label="Full Address"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Billing / business address"
          rows={2}
        />

        {/* 7. Website, Signup Source, Assigned Sales Owner */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <InputField
            label="Website"
            type="url"
            prefixIcon={<Globe className="w-4 h-4 text-[#9493A8]" />}
            value={website}
            onChange={(e) => {
              setWebsite(e.target.value);
              if (errors.website) setErrors((p) => ({ ...p, website: '' }));
            }}
            placeholder="https://company.in"
            error={errors.website}
          />
          <SearchableSelect
            label="Signup Source"
            value={signupSource}
            onChange={(val) => setSignupSource(val as SignupSource | '')}
            options={SIGNUP_SOURCE_SELECT}
            placeholder="Select Signup Source"
          />
          <SearchableSelect
            label="Assigned Sales Owner"
            value={assignedSalesOwner}
            onChange={setAssignedSalesOwner}
            options={salesOwnerOptions}
            placeholder="Select Sales Owner"
          />
        </div>

        {/* 8. System Read-only Fields (Email / Mobile Verified & Created At / Last Login) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#E2E1EC]">
          <div className="p-3.5 rounded-xl border border-[#E2E1EC] bg-[#F7F7FB] space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#5A586E] block">
              Email / Mobile Verified (System)
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge
                variant={editingClient?.emailVerified === 'Verified' ? 'green' : 'amber'}
                label={`Email: ${editingClient?.emailVerified || 'Pending'}`}
                showDot
              />
              <StatusBadge
                variant={editingClient?.mobileVerified === 'Verified' ? 'green' : 'amber'}
                label={`Mobile: ${editingClient?.mobileVerified || 'Pending'}`}
                showDot
              />
            </div>
          </div>

          <div className="p-3.5 rounded-xl border border-[#E2E1EC] bg-[#F7F7FB] space-y-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#5A586E] flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#9493A8]" />
              <span>Created At / Last Login (System)</span>
            </span>
            <div className="text-xs text-[#100E26] font-tabular">
              Created: <span className="font-semibold">{editingClient?.createdAt || 'On save'}</span>
            </div>
            <div className="text-xs text-[#5A586E] font-tabular">
              Last Login: <span className="font-semibold text-[#100E26]">{editingClient?.lastLogin || 'Never'}</span>
            </div>
          </div>
        </div>

        {/* 9. Internal Notes */}
        <TextareaField
          label="Internal Notes"
          value={internalNotes}
          onChange={(e) => setInternalNotes(e.target.value)}
          placeholder="Visible only to authorized platform staff..."
          helperText="Visible only to authorized platform staff"
          rows={2}
        />
      </div>
    </CommonDrawer>
  );
}
