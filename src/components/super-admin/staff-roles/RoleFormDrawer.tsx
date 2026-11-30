'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { ShieldCheck, CheckSquare, Square, Lock } from 'lucide-react';
import CommonDrawer from '@/components/CommonDrawer';
import { InputField } from '@/components/FormControls';
import {
  PERMISSION_MODULES,
  PermissionAction,
  PermissionModuleKey,
  RolePermissionsMap,
  StaffRole,
  countRolePermissions,
  createEmptyPermissions,
  isPrivilegedRole,
} from '@/lib/superAdminStaffData';

interface RoleFormDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  editingRole: StaffRole | null;
  existingRoleNames: string[];
  currentAdminPermissions?: RolePermissionsMap;
  onSave: (roleData: {
    id?: string;
    name: string;
    mfaRequired: boolean;
    permissions: RolePermissionsMap;
  }) => void;
}

const ACTIONS: { key: PermissionAction; label: string }[] = [
  { key: 'view', label: 'View' },
  { key: 'create', label: 'Create' },
  { key: 'edit', label: 'Edit' },
  { key: 'delete', label: 'Delete' },
];

export default function RoleFormDrawer({
  isOpen,
  onClose,
  editingRole,
  existingRoleNames,
  currentAdminPermissions,
  onSave,
}: RoleFormDrawerProps) {
  const [name, setName] = useState('');
  const [mfaRequired, setMfaRequired] = useState(false);
  const [permissions, setPermissions] = useState<RolePermissionsMap>(createEmptyPermissions);
  const [nameError, setNameError] = useState('');

  const isLockedMfa = isPrivilegedRole(editingRole) || name.trim().toLowerCase() === 'super admin';

  useEffect(() => {
    if (!isOpen) return;
    if (editingRole) {
      setName(editingRole.name);
      setMfaRequired(isPrivilegedRole(editingRole));
      // Deep copy permissions so canceling doesn't mutate parent state
      const cloned = createEmptyPermissions();
      for (const mod of PERMISSION_MODULES) {
        if (editingRole.permissions[mod.key]) {
          cloned[mod.key] = { ...editingRole.permissions[mod.key] };
        }
      }
      setPermissions(cloned);
    } else {
      setName('');
      setMfaRequired(false);
      setPermissions(createEmptyPermissions());
    }
    setNameError('');
  }, [isOpen, editingRole]);

  const canAdminGrant = (modKey: PermissionModuleKey, action: PermissionAction): boolean => {
    if (!currentAdminPermissions) return true;
    return Boolean(currentAdminPermissions[modKey]?.[action]);
  };

  const stats = useMemo(() => countRolePermissions(permissions), [permissions]);

  const toggleAction = (modKey: PermissionModuleKey, action: PermissionAction) => {
    if (!canAdminGrant(modKey, action)) return;
    setPermissions((prev) => {
      const current = prev[modKey] || { view: false, create: false, edit: false, delete: false };
      const nextVal = !current[action];
      const updated = { ...current, [action]: nextVal };
      // If create/edit/delete is enabled, auto-enable view for consistency
      if (nextVal && action !== 'view') {
        updated.view = true;
      }
      // If view is turned off, turn off dependent actions
      if (!nextVal && action === 'view') {
        updated.create = false;
        updated.edit = false;
        updated.delete = false;
      }
      return { ...prev, [modKey]: updated };
    });
  };

  const toggleModuleAll = (modKey: PermissionModuleKey) => {
    setPermissions((prev) => {
      const current = prev[modKey];
      const allOn = current && current.view && current.create && current.edit && current.delete;
      return {
        ...prev,
        [modKey]: {
          view: !allOn,
          create: !allOn,
          edit: !allOn,
          delete: !allOn,
        },
      };
    });
  };

  const setAllPermissions = (enable: boolean) => {
    const next = createEmptyPermissions();
    for (const mod of PERMISSION_MODULES) {
      next[mod.key] = {
        view: enable,
        create: enable,
        edit: enable,
        delete: enable,
      };
    }
    setPermissions(next);
  };

  const handleSave = () => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      setNameError('Role name is required');
      return;
    }

    const duplicate = existingRoleNames.some(
      (existing) =>
        existing.toLowerCase() === trimmedName.toLowerCase() &&
        existing.toLowerCase() !== editingRole?.name.toLowerCase()
    );
    if (duplicate) {
      setNameError('A role with this name already exists');
      return;
    }

    onSave({
      id: editingRole?.id,
      name: trimmedName,
      mfaRequired: isLockedMfa ? true : mfaRequired,
      permissions,
    });
  };

  return (
    <CommonDrawer
      isOpen={isOpen}
      onClose={onClose}
      title={editingRole ? `Edit Role — ${editingRole.name}` : 'Create New Role'}
      description="Configure role details and module-level access permissions."
      onSave={handleSave}
      saveText={editingRole ? 'Save Changes' : 'Create Role'}
      cancelText="Cancel"
      width="2xl"
    >
      <div className="space-y-5">
        {/* Role Basic Info */}
        <div className="grid grid-cols-1 gap-4">
          <InputField
            label="Role Name"
            required
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (nameError) setNameError('');
            }}
            placeholder="e.g. Operation Admin, Billing Admin"
            error={nameError}
          />

          {/* MFA Policy */}
          <div className="flex items-center justify-between p-3.5 rounded-xl border border-[#E2E1EC] bg-[#F7F7FB]">
            <div className="flex items-start gap-2.5 pr-3">
              <Lock className="w-4 h-4 text-[#4E45D5] shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-bold text-[#100E26]">
                  Require MFA (Multi-Factor Authentication)
                </div>
                <div className="text-[11px] text-[#5A586E]">
                  {isLockedMfa
                    ? 'Mandatory for Super Admin and privileged staff roles (enforced by security policy).'
                    : 'Require staff members assigned to this role to verify MFA at login.'}
                </div>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={isLockedMfa ? true : mfaRequired}
              disabled={isLockedMfa}
              onClick={() => !isLockedMfa && setMfaRequired((prev) => !prev)}
              className={`relative inline-flex h-5 w-9 shrink-0 rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none ${
                isLockedMfa
                  ? 'bg-[#4E45D5]/70 cursor-not-allowed'
                  : mfaRequired
                  ? 'bg-[#4E45D5] cursor-pointer'
                  : 'bg-[#CBD5E1] cursor-pointer'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition duration-200 ${
                  isLockedMfa || mfaRequired ? 'translate-x-4' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Business Rule Notice */}
        <div className="p-3 rounded-xl bg-[#EEF2FF]/60 border border-[#C7D2FE] text-[11px] text-[#3730A3] flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#4E45D5] shrink-0" />
          <span>
            <strong>Business Rule:</strong> Admins cannot grant permissions higher than their own.
          </span>
        </div>

        {/* Permissions Matrix */}
        <div className="space-y-3 pt-2 border-t border-[#E2E1EC]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-[#100E26] flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#4E45D5]" />
                <span>Module Permissions</span>
              </h3>
              <p className="text-xs text-[#5A586E] mt-0.5">
                {stats.enabledActions} of {stats.totalActions} permissions enabled across{' '}
                {stats.enabledModules} modules
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setAllPermissions(true)}
                className="btn-secondary h-8 px-2.5 text-xs gap-1"
              >
                <CheckSquare className="w-3.5 h-3.5 text-[#4E45D5]" />
                <span>Select All</span>
              </button>
              <button
                type="button"
                onClick={() => setAllPermissions(false)}
                className="btn-secondary h-8 px-2.5 text-xs gap-1"
              >
                <Square className="w-3.5 h-3.5 text-[#5A586E]" />
                <span>Clear All</span>
              </button>
            </div>
          </div>

          <div className="border border-[#E2E1EC] rounded-xl overflow-hidden bg-white">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F7F7FB] border-b border-[#E2E1EC]">
                    <th className="py-2.5 px-3.5 text-[11px] font-bold uppercase tracking-wider text-[#5A586E]">
                      Module
                    </th>
                    {ACTIONS.map((act) => (
                      <th
                        key={act.key}
                        className="py-2.5 px-3 text-center text-[11px] font-bold uppercase tracking-wider text-[#5A586E] w-16"
                      >
                        {act.label}
                      </th>
                    ))}
                    <th className="py-2.5 px-3 text-center text-[11px] font-bold uppercase tracking-wider text-[#5A586E] w-16">
                      All
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E1EC]">
                  {PERMISSION_MODULES.map((mod) => {
                    const modPerms = permissions[mod.key] || {
                      view: false,
                      create: false,
                      edit: false,
                      delete: false,
                    };
                    const allChecked =
                      modPerms.view && modPerms.create && modPerms.edit && modPerms.delete;

                    return (
                      <tr key={mod.key} className="hover:bg-[#F7F7FB]/70 transition-colors">
                        <td className="py-2.5 px-3.5">
                          <div className="text-xs font-semibold text-[#100E26]">{mod.label}</div>
                        </td>
                        {ACTIONS.map((act) => (
                          <td key={act.key} className="py-2.5 px-3 text-center">
                            <input
                              type="checkbox"
                              checked={Boolean(modPerms[act.key])}
                              onChange={() => toggleAction(mod.key, act.key)}
                              aria-label={`${mod.label} ${act.label}`}
                              className="w-4 h-4 rounded border-[#D4D2E3] text-[#4E45D5] focus:ring-[#4E45D5] cursor-pointer"
                            />
                          </td>
                        ))}
                        <td className="py-2.5 px-3 text-center">
                          <input
                            type="checkbox"
                            checked={allChecked}
                            onChange={() => toggleModuleAll(mod.key)}
                            aria-label={`Select all permissions for ${mod.label}`}
                            className="w-4 h-4 rounded border-[#D4D2E3] text-[#4E45D5] focus:ring-[#4E45D5] cursor-pointer"
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </CommonDrawer>
  );
}
