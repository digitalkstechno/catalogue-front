'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Eye,
  Pencil,
  ShieldAlert,
  MoreHorizontal,
  Download,
  BadgeCheck,
  Ban,
  PlayCircle,
  UserCheck,
  Gauge,
  Archive,
} from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import CommonTable from '@/components/CommonTable';
import CommonDrawer from '@/components/CommonDrawer';
import FilterDropdown from '@/components/FilterDropdown';
import StatusBadge from '@/components/StatusBadge';
import { SearchableSelect, TextareaField } from '@/components/FormControls';
import { StatusVariant, TableColumn } from '@/types';
import { useToast } from '@/hooks/useToast';
import {
  ClientAccountStatus,
  ClientTenant,
  INITIAL_CLIENT_TENANTS,
  VerificationStatus,
} from '@/lib/superAdminClientsData';
import { INITIAL_STAFF_USERS } from '@/lib/superAdminStaffData';
import ClientFormDrawer from '@/components/super-admin/clients/ClientFormDrawer';
import ClientDetailDrawer, {
  ClientDetailTab,
} from '@/components/super-admin/clients/ClientDetailDrawer';

const CURRENT_ADMIN_ACTOR = 'Vikram Mehta (Super Admin)';

const STATUS_VARIANT_MAP: Record<ClientAccountStatus, StatusVariant> = {
  Lead: 'blue',
  Trial: 'amber',
  Active: 'green',
  Suspended: 'red',
  Closed: 'slate',
};

const STATUS_FILTER_OPTIONS = [
  { label: 'All Status', value: 'all' },
  { label: 'Lead', value: 'Lead' },
  { label: 'Trial', value: 'Trial' },
  { label: 'Active', value: 'Active' },
  { label: 'Suspended', value: 'Suspended' },
  { label: 'Closed', value: 'Closed' },
];

export default function SuperAdminClientsPage() {
  const { showToast } = useToast();

  const [clients, setClients] = useState<ClientTenant[]>(INITIAL_CLIENT_TENANTS);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [ownerFilter, setOwnerFilter] = useState('all');

  // Add / Edit Client Drawer (6.1)
  const [formDrawerOpen, setFormDrawerOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<ClientTenant | null>(null);

  // Client Detail (6.2 - 8 Tabs) Drawer
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [detailTab, setDetailTab] = useState<ClientDetailTab>('overview');

  // Fixed-position Row Overflow Menu
  const [openMenu, setOpenMenu] = useState<{
    client: ClientTenant;
    top: number;
    right: number;
  } | null>(null);

  // Action Drawers (NO Popups — all in CommonDrawer)
  // 1. Verify / Mark Verification Pending Drawer
  const [verifyTarget, setVerifyTarget] = useState<ClientTenant | null>(null);
  const [emailVerifyDraft, setEmailVerifyDraft] = useState<VerificationStatus>('Verified');
  const [mobileVerifyDraft, setMobileVerifyDraft] = useState<VerificationStatus>('Verified');

  // 2. Activate / Suspend / Reactivate / Close Drawer (Captures reason, actor, timestamp)
  const [statusTarget, setStatusTarget] = useState<{
    client: ClientTenant;
    nextStatus: ClientAccountStatus;
    actionLabel: string;
  } | null>(null);
  const [statusReason, setStatusReason] = useState('');
  const [statusReasonError, setStatusReasonError] = useState('');

  // 3. Assign Account Owner Drawer
  const [ownerTarget, setOwnerTarget] = useState<ClientTenant | null>(null);
  const [ownerDraft, setOwnerDraft] = useState('');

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

  const ownerFilterOptions = useMemo(
    () => [
      { label: 'All Owners', value: 'all' },
      ...INITIAL_STAFF_USERS.map((u) => ({ label: u.name, value: u.name })),
    ],
    []
  );

  const salesOwnerSelectOptions = useMemo(
    () => [
      { label: 'Unassigned', value: '' },
      ...INITIAL_STAFF_USERS.map((u) => ({ label: u.name, value: u.name })),
    ],
    []
  );

  const selectedClient = clients.find((c) => c.id === selectedClientId) || null;

  const handleOpenAdd = () => {
    setEditingClient(null);
    setFormDrawerOpen(true);
  };

  const handleOpenEdit = (client: ClientTenant) => {
    setEditingClient(client);
    setFormDrawerOpen(true);
  };

  const handleSaveClient = (savedClient: ClientTenant, isEdit: boolean) => {
    if (isEdit) {
      setClients((prev) =>
        prev.map((c) => (c.id === savedClient.id ? savedClient : c))
      );
      showToast('success', 'Client updated', `${savedClient.businessName} details saved.`);
    } else {
      setClients((prev) => [savedClient, ...prev]);
      showToast('success', 'Client created', `${savedClient.businessName} (${savedClient.clientId}) added.`);
    }
    setFormDrawerOpen(false);
    setEditingClient(null);
  };

  const handleUpdateProfileFromDetail = (
    clientId: string,
    profile: Pick<
      ClientTenant,
      'businessName' | 'contact' | 'email' | 'mobile' | 'gstin' | 'address' | 'category'
    >
  ) => {
    setClients((prev) =>
      prev.map((c) =>
        c.id === clientId
          ? {
              ...c,
              ...profile,
              activity: [
                {
                  id: `act-${Date.now()}`,
                  type: 'Profile Update',
                  summary: 'Business profile updated by Super Admin',
                  actor: CURRENT_ADMIN_ACTOR,
                  timestamp: 'Just now',
                },
                ...c.activity,
              ],
            }
          : c
      )
    );
    showToast('success', 'Business profile saved', `${profile.businessName} updated.`);
  };

  const handleLogAdminAction = (clientId: string, summary: string) => {
    setClients((prev) =>
      prev.map((c) =>
        c.id === clientId
          ? {
              ...c,
              activity: [
                {
                  id: `act-${Date.now()}`,
                  type: 'Admin Action',
                  summary,
                  actor: CURRENT_ADMIN_ACTOR,
                  timestamp: 'Just now',
                },
                ...c.activity,
              ],
            }
          : c
      )
    );
  };

  const handleSaveVerification = () => {
    if (!verifyTarget) return;
    setClients((prev) =>
      prev.map((c) =>
        c.id === verifyTarget.id
          ? {
              ...c,
              emailVerified: emailVerifyDraft,
              mobileVerified: mobileVerifyDraft,
              activity: [
                {
                  id: `act-${Date.now()}`,
                  type: 'Admin Action',
                  summary: `Verification updated (Email: ${emailVerifyDraft}, Mobile: ${mobileVerifyDraft})`,
                  actor: CURRENT_ADMIN_ACTOR,
                  timestamp: 'Just now',
                },
                ...c.activity,
              ],
            }
          : c
      )
    );
    showToast('success', 'Verification updated', `${verifyTarget.businessName} verification saved.`);
    setVerifyTarget(null);
  };

  const handleSaveStatusAction = () => {
    if (!statusTarget) return;
    const { client, nextStatus, actionLabel } = statusTarget;

    // Business rule: Suspension must capture reason, actor, and timestamp
    if (nextStatus === 'Suspended' && !statusReason.trim()) {
      setStatusReasonError('Suspension reason is required by audit policy');
      return;
    }

    const nowTs = new Date().toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    setClients((prev) =>
      prev.map((c) =>
        c.id === client.id
          ? {
              ...c,
              accountStatus: nextStatus,
              suspensionMeta:
                nextStatus === 'Suspended'
                  ? {
                      reason: statusReason.trim(),
                      actor: CURRENT_ADMIN_ACTOR,
                      timestamp: nowTs,
                    }
                  : undefined,
              activity: [
                {
                  id: `act-${Date.now()}`,
                  type: 'Admin Action',
                  summary: `${actionLabel} (${client.accountStatus} → ${nextStatus})${
                    statusReason.trim() ? ` — Reason: ${statusReason.trim()}` : ''
                  }`,
                  actor: CURRENT_ADMIN_ACTOR,
                  timestamp: nowTs,
                },
                ...c.activity,
              ],
            }
          : c
      )
    );

    showToast('success', `Client ${actionLabel}`, `${client.businessName} is now ${nextStatus}.`);
    setStatusTarget(null);
    setStatusReason('');
    setStatusReasonError('');
  };

  const handleSaveOwner = () => {
    if (!ownerTarget) return;
    setClients((prev) =>
      prev.map((c) =>
        c.id === ownerTarget.id
          ? {
              ...c,
              assignedSalesOwner: ownerDraft,
              activity: [
                {
                  id: `act-${Date.now()}`,
                  type: 'Admin Action',
                  summary: `Assigned sales owner: ${ownerDraft || 'Unassigned'}`,
                  actor: CURRENT_ADMIN_ACTOR,
                  timestamp: 'Just now',
                },
                ...c.activity,
              ],
            }
          : c
      )
    );
    showToast(
      'success',
      'Account owner assigned',
      `${ownerTarget.businessName} assigned to ${ownerDraft || 'Unassigned'}.`
    );
    setOwnerTarget(null);
  };

  const handleExportClients = () => {
    const headers = [
      'Client ID',
      'Business Name',
      'Primary Contact',
      'Email',
      'Mobile',
      'Category',
      'State',
      'City',
      'Sales Owner',
      'Account Status',
      'Email Verified',
      'Mobile Verified',
    ];
    const rows = clients.map((c) =>
      [
        c.clientId,
        c.businessName,
        c.contact,
        c.email,
        `${c.countryCode} ${c.mobile}`,
        c.category,
        c.state,
        c.city,
        c.assignedSalesOwner || 'Unassigned',
        c.accountStatus,
        c.emailVerified,
        c.mobileVerified,
      ]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(',')
    );
    const blob = new Blob([[headers.join(','), ...rows].join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `clients_export_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('success', 'Client list exported', `${clients.length} client records downloaded.`);
  };

  const openClientDetailDrawer = (client: ClientTenant, tab: ClientDetailTab = 'overview') => {
    setDetailTab(tab);
    setSelectedClientId(client.id);
  };

  const columns: TableColumn<ClientTenant>[] = [
    {
      key: 'clientId',
      header: 'Client ID',
      width: '140px',
      render: (client) => (
        <span className="inline-block px-2 py-0.5 rounded bg-[#F7F7FB] border border-[#E2E1EC] text-[11px] font-mono font-semibold text-[#4E45D5]">
          {client.clientId}
        </span>
      ),
    },
    {
      key: 'businessName',
      header: 'Business & Contact',
      width: '230px',
      render: (client) => (
        <div className="py-1 space-y-0.5">
          <div className="text-[13px] font-bold text-[#100E26]">{client.businessName}</div>
          <div className="text-[11px] text-[#5A586E]">
            {client.contact} • {client.countryCode} {client.mobile}
          </div>
          <div className="text-[11px] text-[#5A586E]">{client.email}</div>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category & Location',
      width: '190px',
      render: (client) => (
        <div className="py-1 space-y-0.5">
          <div className="text-xs font-medium text-[#100E26]">{client.category}</div>
          <div className="text-[11px] text-[#5A586E]">
            {[client.city, client.state].filter(Boolean).join(', ') || '—'}
          </div>
        </div>
      ),
    },
    {
      key: 'verification',
      header: 'Verified',
      width: '130px',
      render: (client) => (
        <div className="flex flex-col items-start gap-1 py-1">
          <StatusBadge
            variant={client.emailVerified === 'Verified' ? 'green' : 'amber'}
            label={`Email: ${client.emailVerified}`}
            showDot
          />
          <StatusBadge
            variant={client.mobileVerified === 'Verified' ? 'green' : 'amber'}
            label={`OTP: ${client.mobileVerified}`}
            showDot
          />
        </div>
      ),
    },
    {
      key: 'assignedSalesOwner',
      header: 'Sales Owner',
      width: '150px',
      render: (client) => (
        <div className="py-1 space-y-0.5">
          <div className="text-xs font-semibold text-[#100E26]">
            {client.assignedSalesOwner || 'Unassigned'}
          </div>
          <div className="text-[11px] text-[#5A586E]">{client.signupSource}</div>
        </div>
      ),
    },
    {
      key: 'accountStatus',
      header: 'Account Status',
      width: '130px',
      render: (client) => (
        <StatusBadge
          variant={STATUS_VARIANT_MAP[client.accountStatus]}
          label={client.accountStatus}
          showDot
        />
      ),
    },
    {
      key: 'timestamps',
      header: 'Created / Last Login',
      width: '175px',
      render: (client) => (
        <div className="text-[11px] text-[#5A586E] py-1 space-y-0.5 font-tabular">
          <div>Created: {client.createdAt}</div>
          <div>Login: {client.lastLogin || 'Never'}</div>
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      width: '125px',
      align: 'right',
      render: (client) => {
        const menuOpen = openMenu?.client.id === client.id;
        return (
          <div
            className="inline-flex items-center justify-end gap-1"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => openClientDetailDrawer(client, 'overview')}
              className="h-8 w-8 inline-flex items-center justify-center rounded-lg text-[#5A586E] hover:text-[#4E45D5] hover:bg-[#EEF2FF] transition-colors cursor-pointer"
              title="View tenant profile & subscription"
              aria-label={`View ${client.businessName}`}
            >
              <Eye className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => handleOpenEdit(client)}
              className="h-8 w-8 inline-flex items-center justify-center rounded-lg text-[#4E45D5] hover:bg-[#EEF2FF] transition-colors cursor-pointer"
              title="Edit business details"
              aria-label={`Edit ${client.businessName}`}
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
                const menuHeight = 232;
                const openUpwards = rect.bottom + menuHeight > window.innerHeight - 16;
                setOpenMenu({
                  client,
                  top: openUpwards ? rect.top - menuHeight - 4 : rect.bottom + 6,
                  right: window.innerWidth - rect.right,
                });
              }}
              className={`h-8 w-8 inline-flex items-center justify-center rounded-lg transition-colors cursor-pointer ${
                menuOpen
                  ? 'bg-[#EEF2FF] text-[#4E45D5]'
                  : 'text-[#64748B] hover:text-[#100E26] hover:bg-[#F7F7FB]'
              }`}
              title="More client actions"
              aria-label={`More actions for ${client.businessName}`}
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
        title="Client / Tenant Management"
        description="Manage every business registered on the platform with isolated tenant workspaces."
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleExportClients}
              className="btn-secondary h-10 px-4 text-xs gap-1.5"
            >
              <Download className="w-4 h-4 text-[#4E45D5]" />
              <span>Export Client List</span>
            </button>
            <button
              type="button"
              onClick={handleOpenAdd}
              className="btn-primary h-10 px-4 text-xs gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Add Client</span>
            </button>
          </div>
        }
      />

      {/* Business Rules Notice */}
      <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#EEF2FF]/70 border border-[#C7D2FE] text-xs text-[#3730A3]">
        <ShieldAlert className="w-4 h-4 text-[#4E45D5] shrink-0 mt-0.5" />
        <div>
          <span className="font-bold text-[#100E26]">Business Rules:</span>{' '}
          Suspension must capture reason, actor, and timestamp. Do not expose one tenant&apos;s business data to another tenant. Prefer soft-delete/archive over permanent deletion.
        </div>
      </div>

      <CommonTable
        columns={columns}
        data={clients}
        onRowClick={(client) => openClientDetailDrawer(client, 'overview')}
        filters={
          <div className="flex flex-wrap items-center gap-2">
            <FilterDropdown
              label="Status"
              options={STATUS_FILTER_OPTIONS}
              selected={statusFilter}
              onSelect={setStatusFilter}
            />
            <FilterDropdown
              label="Owner"
              options={ownerFilterOptions}
              selected={ownerFilter}
              onSelect={setOwnerFilter}
            />
          </div>
        }
        searchPlaceholder="Search by client ID, business name, email or GSTIN..."
        searchValue={searchQuery}
        onSearch={setSearchQuery}
      />

      {/* Add / Edit Client Drawer (6.1 Fields) */}
      <ClientFormDrawer
        isOpen={formDrawerOpen}
        onClose={() => {
          setFormDrawerOpen(false);
          setEditingClient(null);
        }}
        editingClient={editingClient}
        onSave={handleSaveClient}
      />

      {/* Client Detail Drawer (6.2 Tabs) */}
      <ClientDetailDrawer
        client={selectedClient}
        initialTab={detailTab}
        onClose={() => setSelectedClientId(null)}
        onUpdateProfile={handleUpdateProfileFromDetail}
        onLogAdminAction={handleLogAdminAction}
      />

      {/* Action Drawer 1: Verify / Mark Verification Pending */}
      <CommonDrawer
        isOpen={Boolean(verifyTarget)}
        onClose={() => setVerifyTarget(null)}
        title="Manage Verification Status"
        description={verifyTarget ? `${verifyTarget.businessName} (${verifyTarget.clientId})` : ''}
        onSave={handleSaveVerification}
        saveText="Update Verification"
        cancelText="Cancel"
        width="md"
      >
        <div className="space-y-4">
          <SearchableSelect
            label="Email Verification Status"
            required
            value={emailVerifyDraft}
            onChange={(val) => setEmailVerifyDraft(val as VerificationStatus)}
            options={[
              { label: 'Verified', value: 'Verified' },
              { label: 'Pending', value: 'Pending' },
            ]}
          />
          <SearchableSelect
            label="Mobile OTP Verification Status"
            required
            value={mobileVerifyDraft}
            onChange={(val) => setMobileVerifyDraft(val as VerificationStatus)}
            options={[
              { label: 'Verified', value: 'Verified' },
              { label: 'Pending', value: 'Pending' },
            ]}
          />
        </div>
      </CommonDrawer>

      {/* Action Drawer 2: Activate / Suspend / Reactivate / Archive (Soft-delete) */}
      <CommonDrawer
        isOpen={Boolean(statusTarget)}
        onClose={() => {
          setStatusTarget(null);
          setStatusReason('');
          setStatusReasonError('');
        }}
        title={
          statusTarget
            ? `${statusTarget.actionLabel} — ${statusTarget.client.businessName}`
            : 'Update Client Status'
        }
        description={
          statusTarget
            ? `${statusTarget.client.clientId} • Current status: ${statusTarget.client.accountStatus}`
            : ''
        }
        onSave={handleSaveStatusAction}
        saveText={statusTarget?.actionLabel || 'Confirm'}
        cancelText="Cancel"
        width="md"
      >
        <div className="space-y-4">
          <div className="p-3.5 rounded-xl bg-[#F7F7FB] border border-[#E2E1EC] text-xs space-y-1">
            <div>
              <span className="text-[#5A586E]">Actor:</span>{' '}
              <span className="font-bold text-[#100E26]">{CURRENT_ADMIN_ACTOR}</span>
            </div>
            <div>
              <span className="text-[#5A586E]">Transition:</span>{' '}
              <span className="font-bold text-[#4E45D5]">
                {statusTarget?.client.accountStatus} → {statusTarget?.nextStatus}
              </span>
            </div>
          </div>

          <TextareaField
            label="Reason"
            required={statusTarget?.nextStatus === 'Suspended'}
            value={statusReason}
            onChange={(e) => {
              setStatusReason(e.target.value);
              if (statusReasonError) setStatusReasonError('');
            }}
            placeholder={
              statusTarget?.nextStatus === 'Suspended'
                ? 'Mandatory reason for suspension (captured with actor & timestamp)...'
                : 'Optional note for audit trail...'
            }
            rows={3}
            error={statusReasonError}
          />
        </div>
      </CommonDrawer>

      {/* Action Drawer 3: Assign Account Owner */}
      <CommonDrawer
        isOpen={Boolean(ownerTarget)}
        onClose={() => setOwnerTarget(null)}
        title="Assign Account Owner"
        description={ownerTarget ? `${ownerTarget.businessName} (${ownerTarget.clientId})` : ''}
        onSave={handleSaveOwner}
        saveText="Assign Owner"
        cancelText="Cancel"
        width="md"
      >
        <div className="space-y-4">
          <SearchableSelect
            label="Assigned Sales Owner"
            value={ownerDraft}
            onChange={setOwnerDraft}
            options={salesOwnerSelectOptions}
            placeholder="Select Sales Owner"
          />
        </div>
      </CommonDrawer>

      {/* Fixed-position Row Overflow Menu */}
      {openMenu && (
        <div
          onClick={(e) => e.stopPropagation()}
          style={{ top: openMenu.top, right: openMenu.right }}
          className="fixed z-50 w-56 rounded-xl bg-white border border-[#E2E1EC] shadow-xl p-1.5 text-left"
        >
          <button
            type="button"
            onClick={() => {
              const target = openMenu.client;
              setOpenMenu(null);
              setEmailVerifyDraft(target.emailVerified);
              setMobileVerifyDraft(target.mobileVerified);
              setVerifyTarget(target);
            }}
            className="w-full px-3 py-2 rounded-lg text-xs font-medium text-[#100E26] hover:bg-[#F7F7FB] flex items-center gap-2 cursor-pointer"
          >
            <BadgeCheck className="w-3.5 h-3.5 text-[#059669]" />
            <span>Verify / Mark Pending</span>
          </button>

          {openMenu.client.accountStatus === 'Suspended' ||
          openMenu.client.accountStatus === 'Closed' ? (
            <button
              type="button"
              onClick={() => {
                const target = openMenu.client;
                setOpenMenu(null);
                setStatusReason('');
                setStatusReasonError('');
                setStatusTarget({
                  client: target,
                  nextStatus: 'Active',
                  actionLabel: 'Reactivate',
                });
              }}
              className="w-full px-3 py-2 rounded-lg text-xs font-medium text-[#047857] hover:bg-[#ECFDF5] flex items-center gap-2 cursor-pointer"
            >
              <PlayCircle className="w-3.5 h-3.5" />
              <span>Reactivate Client</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                const target = openMenu.client;
                setOpenMenu(null);
                setStatusReason('');
                setStatusReasonError('');
                setStatusTarget({
                  client: target,
                  nextStatus: 'Suspended',
                  actionLabel: 'Suspend',
                });
              }}
              className="w-full px-3 py-2 rounded-lg text-xs font-medium text-[#B45309] hover:bg-[#FFFBEB] flex items-center gap-2 cursor-pointer"
            >
              <Ban className="w-3.5 h-3.5" />
              <span>Suspend Client</span>
            </button>
          )}
          {openMenu.client.accountStatus !== 'Closed' && (
            <button
              type="button"
              onClick={() => {
                const target = openMenu.client;
                setOpenMenu(null);
                setStatusReason('');
                setStatusReasonError('');
                setStatusTarget({
                  client: target,
                  nextStatus: 'Closed',
                  actionLabel: 'Close / Archive',
                });
              }}
              className="w-full px-3 py-2 rounded-lg text-xs font-medium text-[#E11D48] hover:bg-[#FFF1F2] flex items-center gap-2 cursor-pointer"
            >
              <Archive className="w-3.5 h-3.5" />
              <span>Archive / Close Account</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
