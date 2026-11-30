'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Clock, Eye, EyeOff, Lock, Mail, ShieldCheck, Smartphone, User } from 'lucide-react';
import CommonDrawer from '@/components/CommonDrawer';
import { InputField, SearchableSelect } from '@/components/FormControls';
import { StaffRole, StaffUser, StaffUserStatus, isPrivilegedRole } from '@/lib/superAdminStaffData';

interface UserFormDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  editingUser: StaffUser | null;
  roles: StaffRole[];
  existingEmails: string[];
  onSave: (userData: {
    id?: string;
    name: string;
    email: string;
    password: string;
    contactNo: string;
    roleId: string;
    status: StaffUserStatus;
  }) => void;
}

const STATUS_OPTIONS: { label: string; value: StaffUserStatus | ''; sublabel?: string }[] = [
  { label: 'Select Status', value: '' },
  { label: 'Invited', value: 'Invited', sublabel: 'Invitation sent, awaiting first login' },
  { label: 'Active', value: 'Active', sublabel: 'Full access according to assigned role' },
  { label: 'Disabled', value: 'Disabled', sublabel: 'Account suspended, login blocked' },
];

export default function UserFormDrawer({
  isOpen,
  onClose,
  editingUser,
  roles,
  existingEmails,
  onSave,
}: UserFormDrawerProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [contactNo, setContactNo] = useState('');
  const [roleId, setRoleId] = useState('');
  const [status, setStatus] = useState<StaffUserStatus | ''>('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!isOpen) return;
    if (editingUser) {
      setName(editingUser.name);
      setEmail(editingUser.email);
      setPassword('');
      setContactNo(editingUser.contactNo);
      setRoleId(editingUser.roleId);
      setStatus(editingUser.status);
    } else {
      setName('');
      setEmail('');
      setPassword('');
      setContactNo('');
      setRoleId('');
      setStatus('');
    }
    setShowPassword(false);
    setErrors({});
  }, [isOpen, editingUser, roles]);

  const roleOptions = useMemo(
    () => [
      { label: 'Select Role', value: '' },
      ...roles.map((r) => ({
        label: r.name,
        value: r.id,
      })),
    ],
    [roles]
  );

  const validate = () => {
    const nextErrors: Record<string, string> = {};
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const cleanPhone = contactNo.replace(/[^0-9]/g, '');

    if (!trimmedName) {
      nextErrors.name = 'Full name is required';
    }

    if (!trimmedEmail) {
      nextErrors.email = 'Email address is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = 'Enter a valid email address';
    } else if (
      existingEmails.some(
        (e) =>
          e.toLowerCase() === trimmedEmail.toLowerCase() &&
          e.toLowerCase() !== editingUser?.email.toLowerCase()
      )
    ) {
      nextErrors.email = 'A staff user with this email already exists';
    }

    if (!editingUser && !password.trim()) {
      nextErrors.password = 'Password is required';
    } else if (password.trim() && password.trim().length < 6) {
      nextErrors.password = 'Password must be at least 6 characters';
    }

    if (cleanPhone && cleanPhone.length !== 10) {
      nextErrors.contactNo = 'Enter a valid 10-digit mobile number';
    }

    if (!roleId) {
      nextErrors.roleId = 'Please select a role';
    }

    if (!status) {
      nextErrors.status = 'Please select a status';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSave = () => {
    if (!validate() || !status) return;

    onSave({
      id: editingUser?.id,
      name: name.trim(),
      email: email.trim(),
      password: password.trim() || editingUser?.password || '••••••••',
      contactNo: contactNo.replace(/[^0-9]/g, '').slice(0, 10),
      roleId,
      status,
    });
  };

  return (
    <CommonDrawer
      isOpen={isOpen}
      onClose={onClose}
      title={editingUser ? `Edit / Change Role — ${editingUser.name}` : 'Invite Staff Member'}
      description="Invite staff, assign roles, and enforce MFA policy for privileged access."
      onSave={handleSave}
      saveText={editingUser ? 'Save Changes' : 'Send Invite'}
      cancelText="Cancel"
      width="lg"
    >
      <div className="space-y-4">
        <InputField
          label="Full Name"
          required
          prefixIcon={<User className="w-4 h-4 text-[#9493A8]" />}
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
          }}
          placeholder="e.g. Vikram Mehta"
          error={errors.name}
        />

        <InputField
          label="Email Address"
          required
          type="email"
          prefixIcon={<Mail className="w-4 h-4 text-[#9493A8]" />}
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
          }}
          placeholder="e.g. vikram@texloom.in"
          error={errors.email}
        />

        <InputField
          label="Password"
          required={!editingUser}
          type={showPassword ? 'text' : 'password'}
          prefixIcon={<Lock className="w-4 h-4 text-[#9493A8]" />}
          suffixIcon={
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="text-[#9493A8] hover:text-[#100E26] transition-colors cursor-pointer"
              tabIndex={-1}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            </button>
          }
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
          }}
          placeholder={editingUser ? 'Leave blank to keep current password' : 'Min 6 characters'}
          helperText={
            editingUser
              ? 'Leave blank if you do not want to change the password.'
              : undefined
          }
          error={errors.password}
        />

        <InputField
          label="Phone Number"
          type="tel"
          prefixIcon={<Smartphone className="w-4 h-4 text-[#9493A8] shrink-0" />}
          value={contactNo}
          onChange={(e) => {
            setContactNo(e.target.value.replace(/[^0-9]/g, '').slice(0, 10));
            if (errors.contactNo) setErrors((prev) => ({ ...prev, contactNo: '' }));
          }}
          placeholder="Phone number"
          maxLength={10}
          error={errors.contactNo}
        />

        <SearchableSelect
          label="Assign Role"
          required
          value={roleId}
          onChange={(val) => {
            setRoleId(val);
            if (errors.roleId) setErrors((prev) => ({ ...prev, roleId: '' }));
          }}
          options={roleOptions}
          placeholder="Select Role"
          error={errors.roleId}
        />

        {/* Status Dropdown */}
        <SearchableSelect
          label="Status"
          required
          value={status}
          onChange={(val) => {
            setStatus(val as StaffUserStatus | '');
            if (errors.status) setErrors((prev) => ({ ...prev, status: '' }));
          }}
          options={STATUS_OPTIONS}
          placeholder="Select Status"
          error={errors.status}
        />

        {/* MFA & Business Rule Enforcement */}
        <div className="p-3.5 rounded-xl bg-[#EEF2FF]/60 border border-[#C7D2FE] space-y-1">
          <div className="flex items-center gap-2 text-xs font-bold text-[#100E26]">
            <ShieldCheck className="w-4 h-4 text-[#4E45D5] shrink-0" />
            <span>
              {isPrivilegedRole(roles.find((r) => r.id === roleId))
                ? 'MFA Mandatory (Privileged Role)'
                : 'MFA Policy & Role Guard'}
            </span>
          </div>
          <p className="text-[11px] text-[#3730A3] leading-relaxed">
            {isPrivilegedRole(roles.find((r) => r.id === roleId))
              ? 'Multi-Factor Authentication (MFA) is required for Super Admin and privileged staff. '
              : ''}
            Admins cannot assign roles or grant permissions higher than their own.
          </p>
        </div>
      </div>
    </CommonDrawer>
  );
}
