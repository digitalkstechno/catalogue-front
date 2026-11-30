'use client';

import React, { useMemo, useState } from 'react';
import { X, XCircle, RotateCcw, Paperclip } from 'lucide-react';
import CommonDrawer from '@/components/CommonDrawer';
import { SearchableSelect, TextareaField } from '@/components/FormControls';
import { INITIAL_SUBSCRIPTIONS } from '@/lib/superAdminSubscriptionsData';
import { INITIAL_PAYMENT_TRANSACTIONS } from '@/lib/superAdminPaymentsData';
import {
  ALLOWED_ATTACHMENT_EXTENSIONS,
  SUPPORT_ADMIN_OWNERS,
  SupportTicketRecord,
  TICKET_PRIORITIES,
  TICKET_STATUSES,
  TicketAttachment,
  TicketCommunicationItem,
  TicketPriority,
  TicketStatus,
  validateTicketAttachment,
} from '@/lib/superAdminSupportData';

interface SupportTicketManageDrawerProps {
  isOpen: boolean;
  ticket: SupportTicketRecord | null;
  currentAdminName: string;
  onClose: () => void;
  onSaveAll: (updated: SupportTicketRecord, toastMessage: string) => void;
}

export default function SupportTicketManageDrawer({
  isOpen,
  ticket,
  currentAdminName,
  onClose,
  onSaveAll,
}: SupportTicketManageDrawerProps) {
  const [assignedTo, setAssignedTo] = useState('');
  const [priority, setPriority] = useState<TicketPriority | ''>('');
  const [status, setStatus] = useState<TicketStatus | ''>('');
  const [resolutionNote, setResolutionNote] = useState('');
  const [linkedSubId, setLinkedSubId] = useState('');
  const [linkedTxnId, setLinkedTxnId] = useState('');

  const [commMode, setCommMode] = useState<'reply' | 'internal_note'>('reply');
  const [commMessage, setCommMessage] = useState('');
  const [commAttachment, setCommAttachment] = useState<
    TicketAttachment | undefined
  >(undefined);

  const [resolutionError, setResolutionError] = useState('');
  const [priorityError, setPriorityError] = useState('');
  const [statusError, setStatusError] = useState('');
  const [attachmentError, setAttachmentError] = useState('');

  const tenantSubs = useMemo(() => {
    if (!ticket) return INITIAL_SUBSCRIPTIONS;
    const matches = INITIAL_SUBSCRIPTIONS.filter(
      (s) => s.clientId === ticket.clientId
    );
    return matches.length > 0 ? matches : INITIAL_SUBSCRIPTIONS;
  }, [ticket]);

  const tenantTxns = useMemo(() => {
    if (!ticket) return INITIAL_PAYMENT_TRANSACTIONS;
    const matches = INITIAL_PAYMENT_TRANSACTIONS.filter(
      (t) => t.clientId === ticket.clientId
    );
    return matches.length > 0 ? matches : INITIAL_PAYMENT_TRANSACTIONS;
  }, [ticket]);

  if (!isOpen || !ticket) return null;

  const effectiveAssigned = assignedTo || ticket.assignedTo;
  const effectivePriority = (priority || ticket.priority) as TicketPriority;
  const effectiveStatus = (status || ticket.status) as TicketStatus;
  const effectiveLinkedSub =
    linkedSubId || ticket.linkedSubscriptionId || undefined;
  const effectiveLinkedTxn =
    linkedTxnId || ticket.linkedTransactionId || undefined;
  const isCurrentlyClosed = effectiveStatus === 'Closed';

  const handleToggleCloseReopen = () => {
    setStatus(isCurrentlyClosed ? 'Open' : 'Closed');
    setStatusError('');
    setResolutionError('');
  };

  const handleAttachment = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const res = validateTicketAttachment(file);
    if (!res.valid) {
      setAttachmentError(res.error || 'Invalid attachment');
      return;
    }
    setCommAttachment(res.attachment);
    setAttachmentError('');
  };

  const handleSave = () => {
    let hasError = false;
    if (!priority) {
      setPriorityError('Priority is required.');
      hasError = true;
    }
    if (!status) {
      setStatusError('Status is required.');
      hasError = true;
    }
    if (effectiveStatus === 'Resolved' && !resolutionNote.trim()) {
      setResolutionError('Resolution Note is required.');
      hasError = true;
    }
    if (hasError) return;

    const nowStamp =
      new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC';
    const nextComms: TicketCommunicationItem[] = [...ticket.communications];
    const changeLogs: string[] = [];

    if (effectiveAssigned !== ticket.assignedTo) {
      changeLogs.push(`Assigned: ${effectiveAssigned}`);
    }
    if (effectivePriority !== ticket.priority) {
      changeLogs.push(`Priority: ${effectivePriority}`);
    }
    if (effectiveStatus !== ticket.status) {
      changeLogs.push(`Status: ${effectiveStatus}`);
    }
    if ((effectiveLinkedSub ?? '') !== (ticket.linkedSubscriptionId ?? '')) {
      changeLogs.push(`Subscription: ${effectiveLinkedSub || 'Unlinked'}`);
    }
    if ((effectiveLinkedTxn ?? '') !== (ticket.linkedTransactionId ?? '')) {
      changeLogs.push(`Payment: ${effectiveLinkedTxn || 'Unlinked'}`);
    }
    if (
      effectiveStatus === 'Resolved' &&
      resolutionNote.trim() !== ticket.resolutionNote
    ) {
      changeLogs.push('Resolution note saved');
    }

    if (changeLogs.length > 0) {
      nextComms.push({
        id: `MSG-SYS-${Date.now()}`,
        kind: 'system',
        author: currentAdminName,
        roleLabel: 'System',
        timestamp: nowStamp,
        message: changeLogs.join(' · '),
      });
    }

    const trimmedMsg = commMessage.trim();
    if (trimmedMsg) {
      nextComms.push({
        id: `MSG-COM-${Date.now() + 1}`,
        kind: commMode,
        author: currentAdminName,
        roleLabel: commMode === 'reply' ? 'Super Admin' : 'Internal Note',
        timestamp: nowStamp,
        message: trimmedMsg,
        attachment: commAttachment,
      });
    }

    let finalStatus = effectiveStatus;
    if (trimmedMsg && commMode === 'reply' && effectiveStatus === 'Open') {
      finalStatus = 'Waiting for Client';
    }

    const updated: SupportTicketRecord = {
      ...ticket,
      assignedTo: effectiveAssigned,
      priority: effectivePriority,
      status: finalStatus,
      resolutionNote:
        finalStatus === 'Resolved'
          ? resolutionNote.trim()
          : ticket.resolutionNote,
      linkedSubscriptionId: effectiveLinkedSub,
      linkedTransactionId: effectiveLinkedTxn,
      communications: nextComms,
    };

    const toastSummary =
      trimmedMsg && changeLogs.length === 0
        ? commMode === 'reply'
          ? `Reply sent on ${ticket.ticketId}`
          : `Internal note added on ${ticket.ticketId}`
        : `${ticket.ticketId} updated`;

    onSaveAll(updated, toastSummary);
    onClose();
  };

  return (
    <CommonDrawer
      isOpen={isOpen}
      onClose={onClose}
      title={`Manage Ticket — ${ticket.ticketId}`}
      description={`${ticket.clientName} · ${ticket.subject}`}
      width="xl"
      onSave={handleSave}
      saveText="Save Changes"
    >
      <div className="space-y-6">
        {/* 1. Assign Ticket, Priority, Status & Close/Reopen */}
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-bold text-[#100E26]">
              Assignment, Priority, Status & Close/Reopen
            </h3>
            <button
              type="button"
              onClick={handleToggleCloseReopen}
              className={`h-8 px-3 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                isCurrentlyClosed
                  ? 'border-[#C7D2FE] bg-[#EEF2FF] hover:bg-[#E0E7FF] text-[#4338CA]'
                  : 'border-[#FECDD3] bg-[#FFF1F2] hover:bg-[#FFE4E6] text-[#BE123C]'
              }`}
            >
              {isCurrentlyClosed ? (
                <RotateCcw className="w-3.5 h-3.5" />
              ) : (
                <XCircle className="w-3.5 h-3.5" />
              )}
              {isCurrentlyClosed ? 'Reopen Ticket' : 'Close Ticket'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <SearchableSelect
              label="Assign Ticket (Admin)"
              placeholder="Select admin owner"
              value={assignedTo}
              onChange={setAssignedTo}
              helperText={`Current: ${ticket.assignedTo}`}
              options={SUPPORT_ADMIN_OWNERS}
            />

            <SearchableSelect
              label="Priority"
              required
              placeholder="Select priority"
              value={priority}
              onChange={(v) => {
                setPriority(v as TicketPriority);
                setPriorityError('');
              }}
              helperText={`Current: ${ticket.priority}`}
              options={TICKET_PRIORITIES}
              error={priorityError}
            />

            <SearchableSelect
              label="Status"
              required
              placeholder="Select status"
              value={status}
              onChange={(v) => {
                setStatus(v as TicketStatus);
                setStatusError('');
                setResolutionError('');
              }}
              helperText={`Current: ${ticket.status}`}
              options={TICKET_STATUSES}
              error={statusError}
            />
          </div>

          {effectiveStatus === 'Resolved' && (
            <TextareaField
              label="Resolution Note"
              required
              rows={2}
              placeholder="Required when resolved — summarize fix or outcome..."
              value={resolutionNote}
              onChange={(e) => {
                setResolutionNote(e.target.value);
                setResolutionError('');
              }}
              error={resolutionError}
            />
          )}
        </section>

        {/* 2. Link Related Subscription / Payment */}
        <section className="space-y-3 pt-4 border-t border-[#E2E1EC]">
          <h3 className="text-xs font-bold text-[#100E26]">
            Link Related Subscription / Payment
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <SearchableSelect
              label="Related Subscription ID"
              allowClear
              placeholder="Select subscription..."
              value={linkedSubId}
              onChange={setLinkedSubId}
              helperText={
                ticket.linkedSubscriptionId
                  ? `Current: ${ticket.linkedSubscriptionId}`
                  : 'None linked'
              }
              options={tenantSubs.map((s) => ({
                value: s.id,
                label: s.id,
                sublabel: `${s.planName} · ${s.subscriptionStatus}`,
              }))}
            />

            <SearchableSelect
              label="Related Payment Transaction ID"
              allowClear
              placeholder="Select payment transaction..."
              value={linkedTxnId}
              onChange={setLinkedTxnId}
              helperText={
                ticket.linkedTransactionId
                  ? `Current: ${ticket.linkedTransactionId}`
                  : 'None linked'
              }
              options={tenantTxns.map((t) => ({
                value: t.transactionId,
                label: t.transactionId,
                sublabel: `${t.gateway} · ${t.status} · ₹${t.amount.toLocaleString('en-IN')}`,
              }))}
            />
          </div>
        </section>

        {/* 3. Reply / Add Internal Note */}
        <section className="space-y-3 pt-4 border-t border-[#E2E1EC]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-bold text-[#100E26]">
              Reply / Add Internal Note (Optional)
            </h3>
            <div
              role="tablist"
              aria-label="Message type"
              className="inline-flex items-center bg-[#F7F7FB] border border-[#E2E1EC] rounded-lg p-0.5"
            >
              <button
                type="button"
                role="tab"
                aria-selected={commMode === 'reply'}
                onClick={() => setCommMode('reply')}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
                  commMode === 'reply'
                    ? 'bg-[#4E45D5] text-white'
                    : 'text-[#5A586E] hover:text-[#100E26]'
                }`}
              >
                Reply to Client
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={commMode === 'internal_note'}
                onClick={() => setCommMode('internal_note')}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
                  commMode === 'internal_note'
                    ? 'bg-[#B45309] text-white'
                    : 'text-[#5A586E] hover:text-[#100E26]'
                }`}
              >
                Add Internal Note
              </button>
            </div>
          </div>

          <TextareaField
            rows={3}
            placeholder={
              commMode === 'reply'
                ? 'Write a public reply to the client requester...'
                : 'Write a staff-only internal note (not visible to client)...'
            }
            value={commMessage}
            onChange={(e) => setCommMessage(e.target.value)}
          />

          <div className="flex items-center gap-2">
            {commAttachment ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F7F7FB] border border-[#E2E1EC] text-xs text-[#100E26]">
                <Paperclip className="w-3.5 h-3.5 text-[#4E45D5]" />
                <span className="truncate max-w-[200px]">
                  {commAttachment.name}
                </span>
                <button
                  type="button"
                  onClick={() => setCommAttachment(undefined)}
                  aria-label="Remove attachment"
                  className="text-[#5A586E] hover:text-[#BE123C]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            ) : (
              <label className="h-9 px-3 rounded-lg border border-[#E2E1EC] bg-white hover:bg-[#F7F7FB] text-xs font-semibold text-[#5A586E] inline-flex items-center gap-1.5 cursor-pointer transition-colors">
                <Paperclip className="w-3.5 h-3.5" />
                <span>Attach file (optional)</span>
                <input
                  type="file"
                  accept={ALLOWED_ATTACHMENT_EXTENSIONS.join(',')}
                  onChange={handleAttachment}
                  className="sr-only"
                />
              </label>
            )}
            {attachmentError && (
              <span className="text-[11px] text-[#BE123C] font-medium">
                {attachmentError}
              </span>
            )}
          </div>
        </section>
      </div>
    </CommonDrawer>
  );
}
