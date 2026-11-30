'use client';

import React, { useMemo, useState } from 'react';
import { Plus, Eye, SlidersHorizontal } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import CommonTable from '@/components/CommonTable';
import FilterDropdown from '@/components/FilterDropdown';
import StatusBadge from '@/components/StatusBadge';
import { TableColumn } from '@/types';
import { useToast } from '@/hooks/useToast';
import {
  INITIAL_SUPPORT_TICKETS,
  SUPPORT_ADMIN_OWNERS,
  SupportTicketRecord,
  TICKET_CATEGORIES,
  TICKET_PRIORITIES,
  TICKET_STATUSES,
  getTicketPriorityVariant,
  getTicketStatusVariant,
} from '@/lib/superAdminSupportData';
import CreateTicketDrawer from './CreateTicketDrawer';
import SupportTicketDetailsDrawer from './SupportTicketDetailsDrawer';
import SupportTicketManageDrawer from './SupportTicketManageDrawer';
import { AuditActivityType, recordAuditLog } from '@/lib/superAdminAuditLogsData';

const CURRENT_ADMIN_NAME = 'Vikram Mehta (Super Admin)';

export default function SuperAdminSupport() {
  const { showToast } = useToast();

  const [tickets, setTickets] = useState<SupportTicketRecord[]>(
    INITIAL_SUPPORT_TICKETS
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [assigneeFilter, setAssigneeFilter] = useState('all');

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [viewingTicket, setViewingTicket] =
    useState<SupportTicketRecord | null>(null);
  const [managingTicket, setManagingTicket] =
    useState<SupportTicketRecord | null>(null);

  const nextTicketId = useMemo(() => {
    const num = 301 + tickets.length;
    return `TKT-2026-0${num}`;
  }, [tickets.length]);

  const filteredTickets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tickets.filter((t) => {
      if (categoryFilter !== 'all' && t.category !== categoryFilter) return false;
      if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false;
      if (statusFilter !== 'all' && t.status !== statusFilter) return false;
      if (assigneeFilter !== 'all' && t.assignedTo !== assigneeFilter)
        return false;
      if (!q) return true;
      return (
        t.ticketId.toLowerCase().includes(q) ||
        t.clientName.toLowerCase().includes(q) ||
        t.raisedBy.toLowerCase().includes(q) ||
        t.subject.toLowerCase().includes(q) ||
        t.assignedTo.toLowerCase().includes(q)
      );
    });
  }, [
    tickets,
    searchQuery,
    categoryFilter,
    priorityFilter,
    statusFilter,
    assigneeFilter,
  ]);

  const handleSaveTicketUpdates = (
    updated: SupportTicketRecord,
    toastMessage: string
  ) => {
    const previous = tickets.find((item) => item.ticketId === updated.ticketId);
    const changes: string[] = [];
    if (previous) {
      if (previous.assignedTo !== updated.assignedTo) {
        changes.push(`assignedTo changed from "${previous.assignedTo}" to "${updated.assignedTo}"`);
      }
      if (previous.priority !== updated.priority) {
        changes.push(`priority changed from "${previous.priority}" to "${updated.priority}"`);
      }
      if (previous.status !== updated.status) {
        changes.push(`status changed from "${previous.status}" to "${updated.status}"`);
      }
      if ((previous.linkedSubscriptionId || 'none') !== (updated.linkedSubscriptionId || 'none')) {
        changes.push(
          `linkedSubscription changed from "${previous.linkedSubscriptionId || 'none'}" to "${
            updated.linkedSubscriptionId || 'none'
          }"`
        );
      }
      if ((previous.linkedTransactionId || 'none') !== (updated.linkedTransactionId || 'none')) {
        changes.push(
          `linkedTransaction changed from "${previous.linkedTransactionId || 'none'}" to "${
            updated.linkedTransactionId || 'none'
          }"`
        );
      }
    }

    const msgLower = toastMessage.toLowerCase();
    let activity: AuditActivityType = 'UPDATED';
    if (updated.status === 'Closed' && previous?.status !== 'Closed') {
      activity = 'CLOSED';
    } else if (previous?.status === 'Closed' && updated.status !== 'Closed') {
      activity = 'REOPENED';
    } else if (msgLower.includes('internal note')) {
      activity = 'INTERNAL NOTE';
    } else if (msgLower.includes('reply')) {
      activity = 'REPLIED';
    } else if (previous && previous.status !== updated.status && changes.length === 1) {
      activity = 'STATUS CHANGED';
    }

    recordAuditLog({
      userName: CURRENT_ADMIN_NAME,
      module: 'SUPPORT',
      activity,
      details:
        changes.length > 0
          ? `Ticket "${updated.ticketId}" (${updated.clientName}) was updated by Vikram Mehta: ${changes.join(', ')}`
          : `Ticket "${updated.ticketId}" (${updated.clientName}) was updated by Vikram Mehta: ${toastMessage}`,
    });

    setTickets((prev) =>
      prev.map((item) =>
        item.ticketId === updated.ticketId ? updated : item
      )
    );
    if (viewingTicket?.ticketId === updated.ticketId) {
      setViewingTicket(updated);
    }
    showToast('success', toastMessage);
  };

  const handleCreateTicket = (record: SupportTicketRecord) => {
    setTickets((prev) => [record, ...prev]);
    setIsCreateOpen(false);
    recordAuditLog({
      userName: CURRENT_ADMIN_NAME,
      module: 'SUPPORT',
      activity: 'CREATED',
      details: `Ticket "${record.ticketId}" (${record.clientName}) was created by Vikram Mehta: subject "${record.subject}", priority "${record.priority}", assignedTo "${record.assignedTo}"`,
    });
    showToast(
      'success',
      'Support ticket created',
      `${record.ticketId} logged for ${record.clientName}.`
    );
  };

  const categoryOptions = [
    { label: 'All Categories', value: 'all' },
    ...TICKET_CATEGORIES.map((c) => ({ label: c, value: c })),
  ];

  const priorityOptions = [
    { label: 'All Priorities', value: 'all' },
    ...TICKET_PRIORITIES.map((p) => ({ label: p, value: p })),
  ];

  const statusOptions = [
    { label: 'All Statuses', value: 'all' },
    ...TICKET_STATUSES.map((s) => ({ label: s, value: s })),
  ];

  const assigneeOptions = [
    { label: 'All Owners', value: 'all' },
    ...SUPPORT_ADMIN_OWNERS.map((a) => ({ label: a, value: a })),
  ];

  const columns: TableColumn<SupportTicketRecord>[] = [
    {
      key: 'ticketId',
      header: 'Ticket ID',
      width: '145px',
      render: (t) => (
        <div className="font-tabular">
          <p className="font-bold text-xs text-[#100E26]">{t.ticketId}</p>
        </div>
      ),
    },
    {
      key: 'clientName',
      header: 'Client',
      width: '165px',
      render: (t) => (
        <span
          className="font-semibold text-xs text-[#100E26] truncate block max-w-[160px]"
          title={t.clientName}
        >
          {t.clientName}
        </span>
      ),
    },
    {
      key: 'raisedBy',
      header: 'Raised By',
      width: '135px',
      render: (t) => (
        <span className="text-xs text-[#5A586E] truncate block max-w-[130px]">
          {t.raisedBy}
        </span>
      ),
    },
    {
      key: 'subject',
      header: 'Subject',
      width: '250px',
      render: (t) => (
        <span
          className="font-medium text-xs text-[#100E26] truncate block max-w-[245px]"
          title={t.subject}
        >
          {t.subject}
        </span>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      width: '125px',
      render: (t) => (
        <span className="inline-block px-2 py-0.5 rounded bg-[#F7F7FB] text-[#100E26] border border-[#E2E1EC] text-xs font-medium">
          {t.category}
        </span>
      ),
    },
    {
      key: 'priority',
      header: 'Priority',
      width: '105px',
      render: (t) => (
        <StatusBadge
          label={t.priority}
          variant={getTicketPriorityVariant(t.priority)}
          size="sm"
        />
      ),
    },
    {
      key: 'assignedTo',
      header: 'Assigned To',
      width: '165px',
      render: (t) => (
        <span className="text-xs text-[#5A586E] truncate block max-w-[160px]">
          {t.assignedTo}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      width: '145px',
      render: (t) => (
        <StatusBadge
          label={t.status}
          variant={getTicketStatusVariant(t.status)}
          size="sm"
        />
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      width: '105px',
      align: 'right',
      sticky: 'right',
      render: (t) => (
        <div
          className="inline-flex items-center justify-end gap-1"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => setViewingTicket(t)}
            title="View ticket details (read-only)"
            aria-label={`View ticket ${t.ticketId}`}
            className="p-1.5 rounded-lg text-[#5A586E] hover:text-[#100E26] hover:bg-[#F7F7FB] transition-colors"
          >
            <Eye className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setManagingTicket(t)}
            title="Manage ticket (Assign, Reply, Note, Priority/Status, Link, Close/Reopen)"
            aria-label={`Manage actions for ${t.ticketId}`}
            className="p-1.5 rounded-lg text-[#5A586E] hover:text-[#4E45D5] hover:bg-[#EEF2FF] transition-colors"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Support Tickets"
        description="Track client issues, requests, and platform communications."
        actions={
          <button
            type="button"
            onClick={() => setIsCreateOpen(true)}
            className="h-10 px-4 rounded-xl bg-[#4E45D5] hover:bg-[#6860EF] text-white text-xs font-semibold inline-flex items-center gap-2 shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            Create Ticket
          </button>
        }
      />

      <CommonTable<SupportTicketRecord>
        columns={columns}
        data={filteredTickets}
        searchValue={searchQuery}
        onSearch={setSearchQuery}
        searchPlaceholder="Search ticket ID, client, requester, or subject..."
        keyExtractor={(item) => item.ticketId}
        onRowClick={(item) => setViewingTicket(item)}
        filters={
          <>
            <FilterDropdown
              label="Category"
              options={categoryOptions}
              selected={categoryFilter}
              onSelect={setCategoryFilter}
            />
            <FilterDropdown
              label="Priority"
              options={priorityOptions}
              selected={priorityFilter}
              onSelect={setPriorityFilter}
            />
            <FilterDropdown
              label="Status"
              options={statusOptions}
              selected={statusFilter}
              onSelect={setStatusFilter}
            />
            <FilterDropdown
              label="Owner"
              options={assigneeOptions}
              selected={assigneeFilter}
              onSelect={setAssigneeFilter}
            />
          </>
        }
      />

      <CreateTicketDrawer
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        nextTicketId={nextTicketId}
        onSave={handleCreateTicket}
      />

      {/* Read-Only Information View Drawer */}
      <SupportTicketDetailsDrawer
        ticket={viewingTicket}
        onClose={() => setViewingTicket(null)}
      />

      {/* Separate Single Action Drawer (All 6 actions in one drawer) */}
      <SupportTicketManageDrawer
        key={managingTicket?.ticketId ?? 'none'}
        isOpen={Boolean(managingTicket)}
        ticket={managingTicket}
        currentAdminName={CURRENT_ADMIN_NAME}
        onClose={() => setManagingTicket(null)}
        onSaveAll={handleSaveTicketUpdates}
      />
    </div>
  );
}
