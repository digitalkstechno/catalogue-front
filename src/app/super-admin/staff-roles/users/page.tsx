'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  MoreHorizontal,
  MailCheck,
  UserCog,
  Ban,
  KeyRound,
  ShieldCheck,
} from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import CommonTable from '@/components/CommonTable';
import FilterDropdown from '@/components/FilterDropdown';
import StatusBadge from '@/components/StatusBadge';
import ConfirmationModal from '@/components/ConfirmationModal';
import { StatusVariant, TableColumn } from '@/types';
import { useToast } from '@/hooks/useToast';
import {
  INITIAL_STAFF_ROLES,
  INITIAL_STAFF_USERS,
  StaffRole,
  StaffUser,
  StaffUserStatus,
  isPrivilegedRole,
} from '@/lib/superAdminStaffData';
import UserFormDrawer from '@/components/super-admin/staff-roles/UserFormDrawer';

const STATUS_VARIANT_MAP: Record<StaffUserStatus, StatusVariant> = {
  Active: 'green',
  Invited: 'amber',
  Disabled: 'red',
};

export default function UsersManagement() {
  const { showToast } = useToast();

  const [users, setUsers] = useState<StaffUser[]>(INITIAL_STAFF_USERS);
  const [roles, setRoles] = useState<StaffRole[]>(INITIAL_STAFF_ROLES);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  // Drawer state
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<StaffUser | null>(null);

  // Delete confirmation & Row Actions
  const [deletingUser, setDeletingUser] = useState<StaffUser | null>(null);
  const [openMenu, setOpenMenu] = useState<{
    user: StaffUser;
    top: number;
    right: number;
  } | null>(null);
  const [actionModal, setActionModal] = useState<{
    type: 'resend_invite' | 'disable_account' | 'reset_mfa';
    user: StaffUser;
  } | null>(null);

  useEffect(() => {
    if (!openMenu) return;
    const closeMenu = () => setOpenMenu(null);
    window.addEventListener('click', closeMenu);
    window.addEventListener('scroll', closeMenu, true);
    return () => {
      window.removeEventListener('click', closeMenu);
      window.removeEventListener('scroll', closeMenu, true);
    };
  }, [openMenu]);

  const roleMap = useMemo(() => {
    const map: Record<string, StaffRole> = {};
    for (const r of roles) {
      map[r.id] = r;
    }
    return map;
  }, [roles]);

  const roleFilterOptions = useMemo(
    () => [
      { label: 'All Roles', value: 'all' },
      ...roles.map((r) => ({ label: r.name, value: r.id })),
    ],
    [roles]
  );

  const statusFilterOptions = [
    { label: 'All Status', value: 'all' },
    { label: 'Invited', value: 'Invited' },
    { label: 'Active', value: 'Active' },
    { label: 'Disabled', value: 'Disabled' },
  ];

  const handleOpenCreate = () => {
    setEditingUser(null);
    setDrawerOpen(true);
  };

  const handleOpenEdit = (user: StaffUser) => {
    setEditingUser(user);
    setDrawerOpen(true);
  };

  const handleSaveUser = (data: {
    id?: string;
    name: string;
    email: string;
    password: string;
    contactNo: string;
    roleId: string;
    status: StaffUserStatus;
  }) => {
    if (data.id) {
      // Backend API will handle user update; frontend does not mutate existing users
      showToast('success', 'User updated', `${data.name}'s profile has been updated.`);
    } else {
      const newUser: StaffUser = {
        id: `usr-sa-${Date.now()}`,
        name: data.name,
        email: data.email,
        password: data.password,
        contactNo: data.contactNo,
        roleId: data.roleId,
        status: data.status,
        mfaEnabled: false,
        lastLogin: null,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      const updated = [newUser, ...users];
      setUsers(updated);
      showToast('success', 'Staff user created', `${data.name} added successfully.`);
    }

    setDrawerOpen(false);
    setEditingUser(null);
  };

  const handleConfirmDelete = () => {
    if (!deletingUser) return;
    // Backend API will handle user deletion; frontend does not remove users
    showToast('success', 'User deleted', `${deletingUser.name} has been removed.`);
    setDeletingUser(null);
  };

  const handleConfirmAction = () => {
    if (!actionModal) return;
    const { type, user } = actionModal;
    // Backend API will handle these actions; frontend does not mutate users
    if (type === 'resend_invite') {
      showToast('success', 'Invite re-sent', `Invitation email re-sent to ${user.email}.`);
    } else if (type === 'disable_account') {
      showToast('info', 'Account disabled', `${user.name}'s account has been disabled.`);
    } else if (type === 'reset_mfa') {
      showToast('info', 'MFA reset', `MFA reset for ${user.name}. They must re-enroll on next login.`);
    }
    setActionModal(null);
  };

  const columns: TableColumn<StaffUser>[] = [
    {
      key: 'name',
      header: 'Name',
      width: '180px',
      render: (user) => (
        <span className=" text-[13px] font-bold text-[#100E26]">{user.name}</span>
      ),
    },
    {
      key: 'email',
      header: 'Email',
      width: '220px',
      render: (user) => (
        <span className="text-[13px] text-[#5A586E]">{user.email}</span>
      ),
    },
    {
      key: 'contactNo',
      header: 'Contact No.',
      width: '150px',
      render: (user) =>
        user.contactNo ? (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#100E26] font-tabular">
            <span>+91 {user.contactNo}</span>
          </span>
        ) : (
          <span className="text-[13px] text-[#9493A8]">—</span>
        ),
    },
    {
      key: 'role',
      header: 'Role',
      width: '180px',
      render: (user) => {
        const roleName = roleMap[user.roleId]?.name || 'Unassigned';
        return (
          <span className="inline-flex items-center gap-1.5 py-1 text-[#100E26] text-[13px] font-semibold">
            <span>{roleName}</span>
          </span>
        );
      },
    },
    {
      key: 'status',
      header: 'Status',
      width: '120px',
      render: (user) => (
        <StatusBadge
          variant={STATUS_VARIANT_MAP[user.status] || 'slate'}
          label={user.status}
          showDot
        />
      ),
    },
    {
      key: 'mfa',
      header: 'MFA',
      width: '125px',
      render: (user) => {
        const role = roleMap[user.roleId];
        const mfaRequired = isPrivilegedRole(role);
        return (
          <StatusBadge
            variant={user.mfaEnabled ? 'green' : mfaRequired ? 'amber' : 'slate'}
            label={user.mfaEnabled ? 'Enabled' : mfaRequired ? 'Required' : 'Optional'}
            showDot
          />
        );
      },
    },
    {
      key: 'lastLogin',
      header: 'Last Login',
      width: '180px',
      render: (user) => (
        <span className="inline-flex items-center gap-1.5 text-[13px] text-[#5A586E] font-tabular">

          <span>{user.lastLogin || 'Never'}</span>
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      width: '130px',
      align: 'right',
      render: (user) => {
        const menuOpen = openMenu?.user.id === user.id;
        return (
          <div className="inline-flex items-center justify-end gap-1">
            <button
              type="button"
              onClick={() => handleOpenEdit(user)}
              className="h-8 w-8 inline-flex items-center justify-center rounded-lg text-[#4E45D5] hover:bg-[#EEF2FF] transition-colors cursor-pointer"
              title="Edit / Change role"
              aria-label={`Edit ${user.name}`}
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setDeletingUser(user)}
              className="h-8 w-8 inline-flex items-center justify-center rounded-lg text-[#64748B] hover:text-[#E11D48] hover:bg-[#FFF1F2] transition-colors cursor-pointer"
              title="Delete user"
              aria-label={`Delete ${user.name}`}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (menuOpen) {
                  setOpenMenu(null);
                  return;
                }
                const rect = e.currentTarget.getBoundingClientRect();
                const menuHeight = user.status === 'Invited' ? 160 : 124;
                const openUpwards = rect.bottom + menuHeight > window.innerHeight - 16;
                setOpenMenu({
                  user,
                  top: openUpwards ? rect.top - menuHeight - 4 : rect.bottom + 6,
                  right: window.innerWidth - rect.right,
                });
              }}
              className={`h-8 w-8 inline-flex items-center justify-center rounded-lg transition-colors cursor-pointer ${
                menuOpen
                  ? 'bg-[#EEF2FF] text-[#4E45D5]'
                  : 'text-[#64748B] hover:text-[#100E26] hover:bg-[#F7F7FB]'
              }`}
              title="More staff actions"
              aria-label={`More actions for ${user.name}`}
              aria-expanded={menuOpen}
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Staff Users"
        description="Invite staff, manage roles, MFA enforcement, and account access."
        actions={
          <button
            type="button"
            onClick={handleOpenCreate}
            className="btn-primary h-10 px-4 text-xs gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Invite Staff</span>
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
        data={users}
        filters={
          <div className="flex flex-wrap items-center gap-2">
            <FilterDropdown
              label="Role"
              options={roleFilterOptions}
              selected={roleFilter}
              onSelect={setRoleFilter}
            />
            <FilterDropdown
              label="Status"
              options={statusFilterOptions}
              selected={statusFilter}
              onSelect={setStatusFilter}
            />
          </div>
        }
        searchPlaceholder="Search by name, email, contact or role..."
        searchValue={searchQuery}
        onSearch={setSearchQuery}
      />

      <UserFormDrawer
        isOpen={drawerOpen}
        onClose={() => {
          setDrawerOpen(false);
          setEditingUser(null);
        }}
        editingUser={editingUser}
        roles={roles}
        existingEmails={users.map((u) => u.email)}
        onSave={handleSaveUser}
      />

      <ConfirmationModal
        isOpen={Boolean(deletingUser)}
        onClose={() => setDeletingUser(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Staff User"
        description={`Are you sure you want to delete "${deletingUser?.name}" (${deletingUser?.email})? They will immediately lose portal access.`}
        confirmText="Delete User"
        variant="danger"
      />

      <ConfirmationModal
        isOpen={Boolean(actionModal)}
        onClose={() => setActionModal(null)}
        onConfirm={handleConfirmAction}
        title={
          actionModal?.type === 'resend_invite'
            ? 'Resend Staff Invite'
            : actionModal?.type === 'disable_account'
            ? 'Disable Staff Account'
            : 'Reset Staff MFA'
        }
        description={
          actionModal?.type === 'resend_invite'
            ? `Re-send the onboarding invitation email to ${actionModal.user.name} (${actionModal.user.email})?`
            : actionModal?.type === 'disable_account'
            ? `Disable ${actionModal?.user.name}'s account? They will immediately be signed out and blocked from logging in.`
            : `Reset Multi-Factor Authentication (MFA) for ${actionModal?.user.name}? They will be required to re-enroll MFA on their next login.`
        }
        confirmText={
          actionModal?.type === 'resend_invite'
            ? 'Resend Invite'
            : actionModal?.type === 'disable_account'
            ? 'Disable Account'
            : 'Reset MFA'
        }
        variant={actionModal?.type === 'disable_account' ? 'danger' : 'primary'}
      />

      {openMenu && (
        <div
          onClick={(e) => e.stopPropagation()}
          style={{ top: openMenu.top, right: openMenu.right }}
          className="fixed z-50 w-48 rounded-xl bg-white border border-[#E2E1EC] shadow-xl p-1.5 text-left"
        >
          {openMenu.user.status === 'Invited' && (
            <button
              type="button"
              onClick={() => {
                const target = openMenu.user;
                setOpenMenu(null);
                setActionModal({ type: 'resend_invite', user: target });
              }}
              className="w-full px-3 py-2 rounded-lg text-xs font-medium text-[#100E26] hover:bg-[#F7F7FB] flex items-center gap-2 cursor-pointer"
            >
              <MailCheck className="w-3.5 h-3.5 text-[#4E45D5]" />
              <span>Resend Invite</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              const target = openMenu.user;
              setOpenMenu(null);
              setActionModal({ type: 'reset_mfa', user: target });
            }}
            className="w-full px-3 py-2 rounded-lg text-xs font-medium text-[#100E26] hover:bg-[#F7F7FB] flex items-center gap-2 cursor-pointer"
          >
            <KeyRound className="w-3.5 h-3.5 text-[#B45309]" />
            <span>Reset MFA</span>
          </button>
          {openMenu.user.status !== 'Disabled' && (
            <button
              type="button"
              onClick={() => {
                const target = openMenu.user;
                setOpenMenu(null);
                setActionModal({ type: 'disable_account', user: target });
              }}
              className="w-full px-3 py-2 rounded-lg text-xs font-medium text-[#E11D48] hover:bg-[#FFF1F2] flex items-center gap-2 cursor-pointer"
            >
              <Ban className="w-3.5 h-3.5" />
              <span>Disable Account</span>
            </button>
          )}
        </div>
      )}

      {openMenu && (
        <div
          onClick={(e) => e.stopPropagation()}
          style={{ top: openMenu.top, right: openMenu.right }}
          className="fixed z-50 w-48 rounded-xl bg-white border border-[#E2E1EC] shadow-xl p-1.5 text-left"
        >
          {openMenu.user.status === 'Invited' && (
            <button
              type="button"
              onClick={() => {
                const target = openMenu.user;
                setOpenMenu(null);
                setActionModal({ type: 'resend_invite', user: target });
              }}
              className="w-full px-3 py-2 rounded-lg text-xs font-medium text-[#100E26] hover:bg-[#F7F7FB] flex items-center gap-2 cursor-pointer"
            >
              <MailCheck className="w-3.5 h-3.5 text-[#4E45D5]" />
              <span>Resend Invite</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              const target = openMenu.user;
              setOpenMenu(null);
              setActionModal({ type: 'reset_mfa', user: target });
            }}
            className="w-full px-3 py-2 rounded-lg text-xs font-medium text-[#100E26] hover:bg-[#F7F7FB] flex items-center gap-2 cursor-pointer"
          >
            <KeyRound className="w-3.5 h-3.5 text-[#B45309]" />
            <span>Reset MFA</span>
          </button>
          {openMenu.user.status !== 'Disabled' && (
            <button
              type="button"
              onClick={() => {
                const target = openMenu.user;
                setOpenMenu(null);
                setActionModal({ type: 'disable_account', user: target });
              }}
              className="w-full px-3 py-2 rounded-lg text-xs font-medium text-[#E11D48] hover:bg-[#FFF1F2] flex items-center gap-2 cursor-pointer"
            >
              <Ban className="w-3.5 h-3.5" />
              <span>Disable Account</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
