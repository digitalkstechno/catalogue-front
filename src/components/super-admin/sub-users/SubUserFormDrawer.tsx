'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Clock, Hash, Mail, ShieldAlert, Smartphone, User } from 'lucide-react';
import CommonDrawer from '@/components/CommonDrawer';
import { InputField, SearchableSelect } from '@/components/FormControls';
import { INITIAL_CLIENT_TENANTS } from '@/lib/superAdminClientsData';
import {
  SubUserRecord,
  TENANT_PERMISSION_MODULES,
  TENANT_USER_ROLES,
  TenantModuleKey,
  TenantPermissionAction,
  TenantPermissionsMap,
  TenantUserRole,
  TenantUserStatus,
  createEmptyTenantPermissions,
} from '@/lib/superAdminSubUsersData';

interface SubUserFormDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  editingUser: SubUserRecord | null;
  existingEmails: string[];
  onSave: (user: SubUserRecord, isEdit: boolean) => void;
}

const ROLE_OPTIONS: { label: string; value: TenantUserRole | '' }[] = [
  { label: 'Select Role', value: '' },
  ...TENANT_USER_ROLES.map((r) => ({ label: r, value: r })),
];

const STATUS_OPTIONS: { label: string; value: TenantUserStatus | '' }[] = [
  { label: 'Select Status', value: '' },
  { label: 'Invited', value: 'Invited' },
  { label: 'Active', value: 'Active' },
  { label: 'Disabled', value: 'Disabled' },
];

const ACTIONS: { key: TenantPermissionAction; label: string }[] = [
  { key: 'view', label: 'View' },
  { key: 'create', label: 'Create' },
  { key: 'edit', label: 'Edit' },
  { key: 'delete', label: 'Delete' },
];

export default function SubUserFormDrawer({
  isOpen,
  onClose,
  editingUser,
  existingEmails,
  onSave,
}: SubUserFormDrawerProps) {
  const [userId, setUserId] = useState('');
  const [clientId, setClientId] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [role, setRole] = useState<TenantUserRole | ''>('');
  const [customRoleName, setCustomRoleName] = useState('');
  const [permissions, setPermissions] = useState<TenantPermissionsMap>(
    createEmptyTenantPermissions
  );
  const [status, setStatus] = useState<TenantUserStatus | ''>('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!isOpen) return;
    if (editingUser) {
      setUserId(editingUser.userId);
      setClientId(editingUser.clientId);
      setFullName(editingUser.fullName);
      setEmail(editingUser.email);
      setMobileNumber(editingUser.mobileNumber);
      setRole(editingUser.role);
      setCustomRoleName(editingUser.customRoleName || '');
      const cloned = createEmptyTenantPermissions();
      for (const m of TENANT_PERMISSION_MODULES) {
        if (editingUser.permissions[m.key]) {
          cloned[m.key] = { ...editingUser.permissions[m.key] };
        }
      }
      setPermissions(cloned);
      setStatus(editingUser.status);
    } else {
      setUserId(`TU-2026-${Math.floor(1000 + Math.random() * 9000)}`);
      setClientId('');
      setFullName('');
      setEmail('');
      setMobileNumber('');
      setRole('');
      setCustomRoleName('');
      setPermissions(createEmptyTenantPermissions());
      setStatus('');
    }
    setErrors({});
  }, [isOpen, editingUser]);

  const tenantOptions = useMemo(
    () => [
      { label: 'Select Client / Tenant', value: '' },
      ...INITIAL_CLIENT_TENANTS.map((c) => ({
        label: `${c.businessName} (${c.clientId})`,
        value: c.id,
      })),
    ],
    []
  );

  const toggleAction = (modKey: TenantModuleKey, action: TenantPermissionAction) => {
    setPermissions((prev) => {
      const current = prev[modKey] || { view: false, create: false, edit: false, delete: false };
      const nextVal = !current[action];
      const updated = { ...current, [action]: nextVal };
      if (nextVal && action !== 'view') updated.view = true;
      if (!nextVal && action === 'view') {
        updated.create = false;
        updated.edit = false;
        updated.delete = false;
      }
      return { ...prev, [modKey]: updated };
    });
  };

  const validate = () => {
    const next: Record<string, string> = {};
    if (!clientId) next.clientId = 'Please select a Client / Tenant';
    if (!fullName.trim()) next.fullName = 'Full Name is required';

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      next.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      next.email = 'Enter a valid email address';
    } else if (
      existingEmails.some(
        (e) =>
          e.toLowerCase() === trimmedEmail.toLowerCase() &&
          e.toLowerCase() !== editingUser?.email.toLowerCase()
      )
    ) {
      next.email = 'Email must be unique within the identity policy';
    }

    const cleanMobile = mobileNumber.replace(/[^0-9]/g, '');
    if (cleanMobile && cleanMobile.length !== 10) {
      next.mobileNumber = 'Enter a valid 10-digit mobile number';
    }

    if (!role) next.role = 'Please select a Role';
    if (role === 'Custom Role' && !customRoleName.trim()) {
      next.customRoleName = 'Enter custom role name';
    }
    if (!status) next.status = 'Please select a Status';

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = () => {
    if (!validate() || !role || !status) return;

    const matchedTenant = INITIAL_CLIENT_TENANTS.find((c) => c.id === clientId);
    const nowTs = new Date().toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    const record: SubUserRecord = {
      id: editingUser?.id || `sub-${Date.now()}`,
      userId,
      clientId,
      clientName: matchedTenant?.businessName || editingUser?.clientName || 'Unknown Tenant',
      fullName: fullName.trim(),
      email: email.trim(),
      mobileNumber: mobileNumber.replace(/[^0-9]/g, '').slice(0, 10),
      role,
      customRoleName: role === 'Custom Role' ? customRoleName.trim() : undefined,
      permissions,
      status,
      invitationSentAt: editingUser?.invitationSentAt || nowTs,
      lastLogin: editingUser?.lastLogin || null,
      loginActivity: editingUser?.loginActivity || [],
    };

    onSave(record, Boolean(editingUser));
  };

  return (
    <CommonDrawer
      isOpen={isOpen}
      onClose={onClose}
      title={editingUser ? `Edit Sub-user — ${editingUser.fullName}` : 'Invite Tenant User'}
      description="Manage users belonging to each client. They operate only inside their assigned tenant."
      onSave={handleSave}
      saveText={editingUser ? 'Save Changes' : 'Send Invite'}
      cancelText="Cancel"
      width="2xl"
    >
      <div className="space-y-5">
        {/* Business Rule Notice */}
        <div className="p-3 rounded-xl bg-[#EEF2FF]/70 border border-[#C7D2FE] text-xs text-[#3730A3] flex items-start gap-2">
          <ShieldAlert className="w-4 h-4 text-[#4E45D5] shrink-0 mt-0.5" />
          <span>
            <strong>Tenant Boundary Rule:</strong> A tenant user must never gain Super Admin access through tenant role settings.
          </span>
        </div>

        {/* 1. User ID & Client / Tenant */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InputField
            label="User ID"
            required
            prefixIcon={<Hash className="w-4 h-4 text-[#9493A8]" />}
            value={userId}
            readOnly
            disabled
            helperText="Auto-generated unique user identifier"
          />
          <SearchableSelect
            label="Client / Tenant"
            required
            value={clientId}
            onChange={(val) => {
              setClientId(val);
              if (errors.clientId) setErrors((p) => ({ ...p, clientId: '' }));
            }}
            options={tenantOptions}
            placeholder="Select Client / Tenant"
            error={errors.clientId}
          />
        </div>

        {/* 2. Full Name & Email */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InputField
            label="Full Name"
            required
            prefixIcon={<User className="w-4 h-4 text-[#9493A8]" />}
            value={fullName}
            onChange={(e) => {
              setFullName(e.target.value);
              if (errors.fullName) setErrors((p) => ({ ...p, fullName: '' }));
            }}
            placeholder="User display name"
            error={errors.fullName}
          />
          <InputField
            label="Email"
            required
            type="email"
            prefixIcon={<Mail className="w-4 h-4 text-[#9493A8]" />}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (errors.email) setErrors((p) => ({ ...p, email: '' }));
            }}
            placeholder="user@company.in"
            error={errors.email}
          />
        </div>

        {/* 3. Mobile Number (Optional), Role & Status */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <InputField
            label="Phone Number"
            type="tel"
            prefixIcon={<Smartphone className="w-4 h-4 text-[#9493A8] shrink-0" />}
            value={mobileNumber}
            onChange={(e) => {
              setMobileNumber(e.target.value.replace(/[^0-9]/g, '').slice(0, 10));
              if (errors.mobileNumber) setErrors((p) => ({ ...p, mobileNumber: '' }));
            }}
            placeholder="Phone number"
            maxLength={10}
            error={errors.mobileNumber}
          />
          <SearchableSelect
            label="Role"
            required
            value={role}
            onChange={(val) => {
              setRole(val as TenantUserRole | '');
              if (errors.role) setErrors((p) => ({ ...p, role: '' }));
            }}
            options={ROLE_OPTIONS}
            placeholder="Select Role"
            error={errors.role}
          />
          <SearchableSelect
            label="Status"
            required
            value={status}
            onChange={(val) => {
              setStatus(val as TenantUserStatus | '');
              if (errors.status) setErrors((p) => ({ ...p, status: '' }));
            }}
            options={STATUS_OPTIONS}
            placeholder="Select Status"
            error={errors.status}
          />
        </div>

        {role === 'Custom Role' && (
          <InputField
            label="Custom Role Name"
            required
            value={customRoleName}
            onChange={(e) => {
              setCustomRoleName(e.target.value);
              if (errors.customRoleName) setErrors((p) => ({ ...p, customRoleName: '' }));
            }}
            placeholder="e.g. Catalogue Editor, Dispatch Staff"
            error={errors.customRoleName}
          />
        )}

        {/* 4. Permissions Matrix (Optional, Tenant-Scoped Only) */}
        <div className="space-y-2.5 pt-2 border-t border-[#E2E1EC]">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold uppercase tracking-wider text-[#4E45D5]">
              Permissions (Tenant Workspace Only)
            </label>
            <span className="text-[11px] text-[#5A586E]">Optional module-wise access</span>
          </div>

          <div className="border border-[#E2E1EC] rounded-xl overflow-hidden bg-white">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F7F7FB] border-b border-[#E2E1EC] text-[11px] font-bold uppercase text-[#5A586E]">
                  <th className="py-2 px-3.5">Tenant Module</th>
                  {ACTIONS.map((a) => (
                    <th key={a.key} className="py-2 px-3 text-center w-16">
                      {a.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E1EC] text-xs">
                {TENANT_PERMISSION_MODULES.map((mod) => {
                  const modPerms = permissions[mod.key];
                  return (
                    <tr key={mod.key} className="hover:bg-[#F7F7FB]/60">
                      <td className="py-2 px-3.5 font-semibold text-[#100E26]">{mod.label}</td>
                      {ACTIONS.map((a) => (
                        <td key={a.key} className="py-2 px-3 text-center">
                          <input
                            type="checkbox"
                            checked={Boolean(modPerms?.[a.key])}
                            onChange={() => toggleAction(mod.key, a.key)}
                            aria-label={`${mod.label} ${a.label}`}
                            className="w-4 h-4 rounded border-[#D4D2E3] text-[#4E45D5] focus:ring-[#4E45D5] cursor-pointer"
                          />
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* 5. System Read-Only Timestamps: Invitation Sent At & Last Login */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#E2E1EC]">
          <InputField
            label="Invitation Sent At (System)"
            prefixIcon={<Clock className="w-4 h-4 text-[#9493A8]" />}
            value={editingUser?.invitationSentAt || 'Will be set on invite'}
            readOnly
            disabled
          />
          <InputField
            label="Last Login (System)"
            prefixIcon={<Clock className="w-4 h-4 text-[#9493A8]" />}
            value={editingUser?.lastLogin || 'Never'}
            readOnly
            disabled
          />
        </div>
      </div>
    </CommonDrawer>
  );
}
