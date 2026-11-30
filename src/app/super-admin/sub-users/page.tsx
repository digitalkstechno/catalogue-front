'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Pencil,
  MoreHorizontal,
  MailCheck,
  UserCog,
  Ban,
  PlayCircle,
  KeyRound,
  Activity,
  ShieldAlert,
} from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import CommonTable from '@/components/CommonTable';
import CommonDrawer from '@/components/CommonDrawer';
import FilterDropdown from '@/components/FilterDropdown';
import StatusBadge from '@/components/StatusBadge';
import ConfirmationModal from '@/components/ConfirmationModal';
import { StatusVariant, TableColumn } from '@/types';
import { useToast } from '@/hooks/useToast';
import { INITIAL_CLIENT_TENANTS } from '@/lib/superAdminClientsData';
import {
  INITIAL_SUB_USERS,
  SubUserRecord,
  TenantUserStatus,
} from '@/lib/superAdminSubUsersData';
import SubUserFormDrawer from '@/components/super-admin/sub-users/SubUserFormDrawer';

const STATUS_VARIANT_MAP: Record<TenantUserStatus, StatusVariant> = {
  Active: 'green',
  Invited: 'amber',
  Disabled: 'red',
};

const STATUS_FILTER_OPTIONS = [
  { label: 'All Status', value: 'all' },
  { label: 'Invited', value: 'Invited' },
  { label: 'Active', value: 'Active' },
  { label: 'Disabled', value: 'Disabled' },
];

export default function SuperAdminSubUsersPage() {
  const { showToast } = useToast();

  const [subUsers, setSubUsers] = useState<SubUserRecord[]>(INITIAL_SUB_USERS);
  const [searchQuery, setSearchQuery] = useState('');
  const [tenantFilter, setTenantFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  // Invite / Edit / Change Role Drawer
  const [formDrawerOpen, setFormDrawerOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<SubUserRecord | null>(null);

  // Fixed-position Row Overflow Menu
  const [openMenu, setOpenMenu] = useState<{
    user: SubUserRecord;
    top: number;
    right: number;
  } | null>(null);

  // Action Drawers (NO Popups — all in CommonDrawer)
  const [actionDrawer, setActionDrawer] = useState<{
    type: 'resend_invite' | 'toggle_status' | 'reset_access';
    user: SubUserRecord;
  } | null>(null);

  const [activityDrawerUser, setActivityDrawerUser] = useState<SubUserRecord | null>(null);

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

  const tenantFilterOptions = useMemo(
    () => [
      { label: 'All Tenants', value: 'all' },
      ...INITIAL_CLIENT_TENANTS.map((c) => ({ label: c.businessName, value: c.id })),
    ],
    []
  );

  const handleOpenInvite = () => {
    setEditingUser(null);
    setFormDrawerOpen(true);
  };

  const handleOpenEdit = (user: SubUserRecord) => {
    setEditingUser(user);
    setFormDrawerOpen(true);
  };

  const handleSaveSubUser = (saved: SubUserRecord, isEdit: boolean) => {
    if (isEdit) {
      setSubUsers((prev) => prev.map((u) => (u.id === saved.id ? saved : u)));
      showToast('success', 'Sub-user updated', `${saved.fullName} updated.`);
    } else {
      setSubUsers((prev) => [saved, ...prev]);
      showToast('success', 'Invitation sent', `${saved.fullName} invited to ${saved.clientName}.`);
    }
    setFormDrawerOpen(false);
    setEditingUser(null);
  };

  const handleConfirmAction = () => {
    if (!actionDrawer) return;
    const { type, user } = actionDrawer;
    const nowTs = new Date().toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    if (type === 'resend_invite') {
      setSubUsers((prev) =>
        prev.map((u) =>
          u.id === user.id ? { ...u, invitationSentAt: nowTs } : u
        )
      );
      showToast('success', 'Invitation re-sent', `Invite re-sent to ${user.email}.`);
    } else if (type === 'toggle_status') {
      const nextStatus: TenantUserStatus = user.status === 'Disabled' ? 'Active' : 'Disabled';
      setSubUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, status: nextStatus } : u))
      );
      showToast(
        'info',
        nextStatus === 'Active' ? 'User enabled' : 'User disabled',
        `${user.fullName} is now ${nextStatus}.`
      );
    } else if (type === 'reset_access') {
      showToast(
        'success',
        'Access reset',
        `Password reset link sent and active sessions revoked for ${user.email}.`
      );
    }

    setActionDrawer(null);
  };

  const columns: TableColumn<SubUserRecord>[] = [
    {
      key: 'userId',
      header: 'User ID',
      width: '130px',
      render: (u) => (
        <span className="inline-block px-2 py-0.5 rounded bg-[#F7F7FB] border border-[#E2E1EC] text-[11px] font-mono font-semibold text-[#4E45D5]">
          {u.userId}
        </span>
      ),
    },
    {
      key: 'fullName',
      header: 'User & Email',
      width: '215px',
      render: (u) => (
        <div className="py-1 space-y-0.5">
          <div className="text-[13px] font-bold text-[#100E26]">{u.fullName}</div>
          <div className="text-[11px] text-[#5A586E]">{u.email}</div>
        </div>
      ),
    },
    {
      key: 'clientName',
      header: 'Client / Tenant',
      width: '190px',
      render: (u) => (
        <span className="text-xs font-semibold text-[#100E26]">{u.clientName}</span>
      ),
    },
    {
      key: 'mobileNumber',
      header: 'Mobile',
      width: '135px',
      render: (u) =>
        u.mobileNumber ? (
          <span className="text-xs text-[#100E26] font-tabular">+91 {u.mobileNumber}</span>
        ) : (
          <span className="text-xs text-[#9493A8]">—</span>
        ),
    },
    {
      key: 'role',
      header: 'Role',
      width: '150px',
      render: (u) => (
        <span className="text-xs font-semibold text-[#100E26]">
          {u.role === 'Custom Role' && u.customRoleName ? u.customRoleName : u.role}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      width: '115px',
      render: (u) => (
        <StatusBadge
          variant={STATUS_VARIANT_MAP[u.status]}
          label={u.status}
          showDot
        />
      ),
    },
    {
      key: 'timestamps',
      header: 'Invite Sent / Last Login',
      width: '185px',
      render: (u) => (
        <div className="text-[11px] text-[#5A586E] py-1 space-y-0.5 font-tabular">
          <div>Invited: {u.invitationSentAt || '—'}</div>
          <div>Login: {u.lastLogin || 'Never'}</div>
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      width: '105px',
      align: 'right',
      render: (u) => {
        const menuOpen = openMenu?.user.id === u.id;
        return (
          <div
            className="inline-flex items-center justify-end gap-1"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => handleOpenEdit(u)}
              className="h-8 w-8 inline-flex items-center justify-center rounded-lg text-[#4E45D5] hover:bg-[#EEF2FF] transition-colors cursor-pointer"
              title="Edit / Change role"
              aria-label={`Edit ${u.fullName}`}
            >
              <Pencil className="w-3.5 h-3.5" />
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
                const menuHeight = u.status === 'Invited' ? 204 : 168;
                const openUpwards = rect.bottom + menuHeight > window.innerHeight - 16;
                setOpenMenu({
                  user: u,
                  top: openUpwards ? rect.top - menuHeight - 4 : rect.bottom + 6,
                  right: window.innerWidth - rect.right,
                });
              }}
              className={`h-8 w-8 inline-flex items-center justify-center rounded-lg transition-colors cursor-pointer ${
                menuOpen
                  ? 'bg-[#EEF2FF] text-[#4E45D5]'
                  : 'text-[#64748B] hover:text-[#100E26] hover:bg-[#F7F7FB]'
              }`}
              title="More actions"
              aria-label={`More actions for ${u.fullName}`}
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
        title="Tenant Users / Sub-user Management"
        description="Manage users belonging to each client. They operate only inside their assigned tenant."
        actions={
          <button
            type="button"
            onClick={handleOpenInvite}
            className="btn-primary h-10 px-4 text-xs gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Invite User</span>
          </button>
        }
      />

      {/* Business Rules Notice */}
      <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#EEF2FF]/70 border border-[#C7D2FE] text-xs text-[#3730A3]">
        <ShieldAlert className="w-4 h-4 text-[#4E45D5] shrink-0 mt-0.5" />
        <div>
          <span className="font-bold text-[#100E26]">Business Rules:</span>{' '}
          A tenant user must never gain Super Admin access through tenant role settings. Enforce tenant boundary on every API request.
        </div>
      </div>

      <CommonTable
        columns={columns}
        data={subUsers}
        filters={
          <div className="flex flex-wrap items-center gap-2">
            <FilterDropdown
              label="Tenant"
              options={tenantFilterOptions}
              selected={tenantFilter}
              onSelect={setTenantFilter}
            />
            <FilterDropdown
              label="Status"
              options={STATUS_FILTER_OPTIONS}
              selected={statusFilter}
              onSelect={setStatusFilter}
            />
          </div>
        }
        searchPlaceholder="Search by user ID, name, email or tenant..."
        searchValue={searchQuery}
        onSearch={setSearchQuery}
      />

      {/* Invite / Edit Sub-user Drawer */}
      <SubUserFormDrawer
        isOpen={formDrawerOpen}
        onClose={() => {
          setFormDrawerOpen(false);
          setEditingUser(null);
        }}
        editingUser={editingUser}
        existingEmails={subUsers.map((u) => u.email)}
        onSave={handleSaveSubUser}
      />

      {/* Resend Invitation Drawer */}
      <CommonDrawer
        isOpen={actionDrawer?.type === 'resend_invite'}
        onClose={() => setActionDrawer(null)}
        title="Resend Invitation"
        description={
          actionDrawer
            ? `${actionDrawer.user.fullName} (${actionDrawer.user.clientName})`
            : ''
        }
        onSave={handleConfirmAction}
        saveText="Resend Invitation"
        cancelText="Cancel"
        width="md"
      >
        {actionDrawer?.type === 'resend_invite' && (
          <div className="p-4 rounded-xl bg-[#F7F7FB] border border-[#E2E1EC] text-xs text-[#100E26] leading-relaxed">
            Re-send the tenant onboarding invitation email to{' '}
            <strong>{actionDrawer.user.email}</strong> and update the Invitation Sent At
            timestamp?
          </div>
        )}
      </CommonDrawer>

      {/* Enable / Disable Tenant User & Reset User Access Popup */}
      <ConfirmationModal
        isOpen={
          actionDrawer?.type === 'toggle_status' ||
          actionDrawer?.type === 'reset_access'
        }
        onClose={() => setActionDrawer(null)}
        onConfirm={handleConfirmAction}
        title={
          actionDrawer?.type === 'toggle_status'
            ? actionDrawer.user.status === 'Disabled'
              ? 'Enable Tenant User'
              : 'Disable Tenant User'
            : 'Reset User Access'
        }
        description={
          actionDrawer?.type === 'toggle_status'
            ? actionDrawer.user.status === 'Disabled'
              ? `Re-enable ${actionDrawer.user.fullName}'s access to ${actionDrawer.user.clientName}?`
              : `Disable ${actionDrawer.user.fullName}'s access to ${actionDrawer.user.clientName}? They will immediately be signed out.`
            : `Send a password reset email to ${actionDrawer?.user.email} and revoke all active tenant sessions?`
        }
        confirmText={
          actionDrawer?.type === 'toggle_status'
            ? actionDrawer.user.status === 'Disabled'
              ? 'Enable User'
              : 'Disable User'
            : 'Reset Access'
        }
        variant={
          actionDrawer?.type === 'toggle_status' &&
          actionDrawer.user.status !== 'Disabled'
            ? 'danger'
            : 'primary'
        }
      />

      {/* View Login Activity Drawer */}
      <CommonDrawer
        isOpen={Boolean(activityDrawerUser)}
        onClose={() => setActivityDrawerUser(null)}
        title={
          activityDrawerUser
            ? `Login Activity — ${activityDrawerUser.fullName}`
            : 'Login Activity'
        }
        description={
          activityDrawerUser
            ? `${activityDrawerUser.userId} • ${activityDrawerUser.clientName}`
            : ''
        }
        cancelText="Close"
        width="lg"
      >
        {activityDrawerUser && (
          <div className="space-y-3">
            {activityDrawerUser.loginActivity.length === 0 ? (
              <div className="p-6 rounded-xl border border-[#E2E1EC] bg-[#F7F7FB] text-center text-xs text-[#5A586E]">
                No login activity recorded yet.
              </div>
            ) : (
              activityDrawerUser.loginActivity.map((log) => (
                <div
                  key={log.id}
                  className="p-3.5 rounded-xl border border-[#E2E1EC] bg-white flex items-center justify-between gap-3"
                >
                  <div className="space-y-0.5">
                    <div className="text-xs font-bold text-[#100E26]">{log.device}</div>
                    <div className="text-[11px] text-[#5A586E] font-mono">
                      IP: {log.ipAddress}
                    </div>
                  </div>
                  <div className="text-right space-y-1">
                    <StatusBadge
                      variant={log.outcome === 'Success' ? 'green' : 'red'}
                      label={log.outcome}
                      showDot
                    />
                    <div className="text-[11px] text-[#5A586E] font-tabular">
                      {log.timestamp}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </CommonDrawer>

      {/* Fixed-position Row Overflow Menu */}
      {openMenu && (
        <div
          onClick={(e) => e.stopPropagation()}
          style={{ top: openMenu.top, right: openMenu.right }}
          className="fixed z-50 w-52 rounded-xl bg-white border border-[#E2E1EC] shadow-xl p-1.5 text-left"
        >
          {openMenu.user.status === 'Invited' && (
            <button
              type="button"
              onClick={() => {
                const target = openMenu.user;
                setOpenMenu(null);
                setActionDrawer({ type: 'resend_invite', user: target });
              }}
              className="w-full px-3 py-2 rounded-lg text-xs font-medium text-[#100E26] hover:bg-[#F7F7FB] flex items-center gap-2 cursor-pointer"
            >
              <MailCheck className="w-3.5 h-3.5 text-[#4E45D5]" />
              <span>Resend Invitation</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              const target = openMenu.user;
              setOpenMenu(null);
              setActionDrawer({ type: 'reset_access', user: target });
            }}
            className="w-full px-3 py-2 rounded-lg text-xs font-medium text-[#100E26] hover:bg-[#F7F7FB] flex items-center gap-2 cursor-pointer"
          >
            <KeyRound className="w-3.5 h-3.5 text-[#B45309]" />
            <span>Reset Access</span>
          </button>
          <button
            type="button"
            onClick={() => {
              const target = openMenu.user;
              setOpenMenu(null);
              setActivityDrawerUser(target);
            }}
            className="w-full px-3 py-2 rounded-lg text-xs font-medium text-[#100E26] hover:bg-[#F7F7FB] flex items-center gap-2 cursor-pointer"
          >
            <Activity className="w-3.5 h-3.5 text-[#4E45D5]" />
            <span>View Login Activity</span>
          </button>
          <button
            type="button"
            onClick={() => {
              const target = openMenu.user;
              setOpenMenu(null);
              setActionDrawer({ type: 'toggle_status', user: target });
            }}
            className={`w-full px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-2 cursor-pointer ${
              openMenu.user.status === 'Disabled'
                ? 'text-[#047857] hover:bg-[#ECFDF5]'
                : 'text-[#E11D48] hover:bg-[#FFF1F2]'
            }`}
          >
            {openMenu.user.status === 'Disabled' ? (
              <>
                <PlayCircle className="w-3.5 h-3.5" />
                <span>Enable User</span>
              </>
            ) : (
              <>
                <Ban className="w-3.5 h-3.5" />
                <span>Disable User</span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
