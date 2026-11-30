'use client';

import React, { useMemo, useState } from 'react';
import { Plus, ShieldCheck, Pencil, Trash2, Users } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import CommonTable from '@/components/CommonTable';
import StatusBadge from '@/components/StatusBadge';
import ConfirmationModal from '@/components/ConfirmationModal';
import { TableColumn } from '@/types';
import { useToast } from '@/hooks/useToast';
import {
  INITIAL_STAFF_ROLES,
  INITIAL_STAFF_USERS,
  RolePermissionsMap,
  StaffRole,
  StaffUser,
  countRolePermissions,
  isPrivilegedRole,
} from '@/lib/superAdminStaffData';
import RoleFormDrawer from '@/components/super-admin/staff-roles/RoleFormDrawer';

export default function RolesManagement() {
  const { showToast } = useToast();

  const [roles, setRoles] = useState<StaffRole[]>(INITIAL_STAFF_ROLES);
  const [users, setUsers] = useState<StaffUser[]>(INITIAL_STAFF_USERS);
  const [searchQuery, setSearchQuery] = useState('');

  // Drawer state
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<StaffRole | null>(null);

  // Delete confirmation
  const [deletingRole, setDeletingRole] = useState<StaffRole | null>(null);

  const userCountByRole = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const user of users) {
      counts[user.roleId] = (counts[user.roleId] || 0) + 1;
    }
    return counts;
  }, [users]);

  const handleOpenCreate = () => {
    setEditingRole(null);
    setDrawerOpen(true);
  };

  const handleOpenEdit = (role: StaffRole) => {
    setEditingRole(role);
    setDrawerOpen(true);
  };

  const handleSaveRole = (data: {
    id?: string;
    name: string;
    mfaRequired: boolean;
    permissions: RolePermissionsMap;
  }) => {
    const today = new Date().toISOString().slice(0, 10);

    if (data.id) {
      // Backend API will handle role update; frontend does not mutate existing roles
      showToast('success', 'Role updated', `${data.name} permissions have been saved.`);
    } else {
      const newRole: StaffRole = {
        id: `role-${Date.now()}`,
        name: data.name,
        mfaRequired: data.mfaRequired,
        permissions: data.permissions,
        updatedAt: today,
      };
      const updated = [newRole, ...roles];
      setRoles(updated);
      showToast('success', 'Role created', `${data.name} role added successfully.`);
    }

    setDrawerOpen(false);
    setEditingRole(null);
  };

  const handleConfirmDelete = () => {
    if (!deletingRole) return;
    // Backend API will handle role deletion; frontend does not remove roles
    showToast('success', 'Role deleted', `${deletingRole.name} has been removed.`);
    setDeletingRole(null);
  };

  const columns: TableColumn<StaffRole>[] = [
    {
      key: 'name',
      header: 'Role',
      width: '260px',
      render: (role) => (
        <div className="flex items-start gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#EEF2FF] text-[#4E45D5] flex items-center justify-center shrink-0 mt-0.5">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-bold text-[#100E26]">{role.name}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'permissions',
      header: 'Permissions',
      width: '210px',
      render: (role) => {
        const stats = countRolePermissions(role.permissions);
        const isFull = stats.enabledActions === stats.totalActions;
        return (
          <div className="flex items-center gap-2">
            <StatusBadge
              variant={isFull ? 'green' : stats.enabledActions > 0 ? 'blue' : 'slate'}
              label={
                isFull
                  ? 'Full Access'
                  : `${stats.enabledModules}/${stats.totalModules} Modules`
              }
            />
            <span className="text-[11px] text-[#5A586E] font-tabular">
              ({stats.enabledActions} rules)
            </span>
          </div>
        );
      },
    },
    {
      key: 'users',
      header: 'Assigned Users',
      width: '130px',
      align: 'center',
      render: (role) => {
        const count = userCountByRole[role.id] || 0;
        return (
          <span
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F7F7FB] text-xs font-semibold text-[#100E26] font-tabular"
          >
            <Users className="w-3.5 h-3.5 text-[#5A586E]" />
            <span>{count}</span>
          </span>
        );
      },
    },
    {
      key: 'mfa',
      header: 'MFA Policy',
      width: '130px',
      render: (role) => {
        const required = isPrivilegedRole(role);
        return (
          <StatusBadge
            variant={required ? 'blue' : 'slate'}
            label={required ? 'MFA Required' : 'Optional'}
            showDot
          />
        );
      },
    },
    {
      key: 'updatedAt',
      header: 'Updated',
      width: '110px',
      render: (role) => (
        <span className="text-xs text-[#5A586E] font-tabular">{role.updatedAt}</span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      width: '180px',
      align: 'right',
      render: (role) => (
        <div className="inline-flex items-center justify-end gap-1.5">
          <button
            type="button"
            onClick={() => handleOpenEdit(role)}
            className="h-8 px-1 text-xs"
            title="Edit role & permissions"
          >
            <Pencil className="w-3.5 h-3.5 text-[#4E45D5]" />
          </button>
          <button
            type="button"
            onClick={() => setDeletingRole(role)}
            className="h-8 w-8 inline-flex items-center justify-center text-[#64748B] hover:text-[#E11D48] transition-colors cursor-pointer"
            title="Delete role"
            aria-label={`Delete ${role.name}`}
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Roles & Permissions"
        description="Create, edit, delete internal super-admin roles and configure module-level permissions."
        actions={
          <button
            type="button"
            onClick={handleOpenCreate}
            className="btn-primary h-10 px-4 text-xs gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Create Role</span>
          </button>
        }
      />

      <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#EEF2FF]/70 border border-[#C7D2FE] text-xs text-[#3730A3]">
        <ShieldCheck className="w-4 h-4 text-[#4E45D5] shrink-0 mt-0.5" />
        <div>
          <span className="font-bold text-[#100E26]">Business Rules:</span>{' '}
          Require MFA for Super Admin and privileged staff. Prevent an admin from granting permissions higher than their own.
        </div>
      </div>

      <CommonTable
        columns={columns}
        data={roles}
        searchPlaceholder="Search roles by name..."
        searchValue={searchQuery}
        onSearch={setSearchQuery}
      />

      <RoleFormDrawer
        isOpen={drawerOpen}
        onClose={() => {
          setDrawerOpen(false);
          setEditingRole(null);
        }}
        editingRole={editingRole}
        existingRoleNames={roles.map((r) => r.name)}
        onSave={handleSaveRole}
      />

      <ConfirmationModal
        isOpen={Boolean(deletingRole)}
        onClose={() => setDeletingRole(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Role"
        description={
          deletingRole && (userCountByRole[deletingRole.id] || 0) > 0
            ? `"${deletingRole.name}" is currently assigned to ${userCountByRole[deletingRole.id]} staff user(s). Are you sure you want to delete this role?`
            : `Are you sure you want to delete the "${deletingRole?.name}" role? This action cannot be undone.`
        }
        confirmText="Delete Role"
        variant="danger"
      />
    </div>
  );
}
