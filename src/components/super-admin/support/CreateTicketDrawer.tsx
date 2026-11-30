'use client';

import React, { useMemo, useState } from 'react';
import { Lock, Upload, FileCheck2, X, AlertCircle } from 'lucide-react';
import CommonDrawer from '@/components/CommonDrawer';
import {
  InputField,
  SearchableSelect,
  TextareaField,
} from '@/components/FormControls';
import {
  INITIAL_SUBSCRIPTIONS,
  TENANT_LOOKUP_LIST,
} from '@/lib/superAdminSubscriptionsData';
import { INITIAL_PAYMENT_TRANSACTIONS } from '@/lib/superAdminPaymentsData';
import {
  ALLOWED_ATTACHMENT_EXTENSIONS,
  SUPPORT_ADMIN_OWNERS,
  SupportTicketRecord,
  TICKET_CATEGORIES,
  TICKET_PRIORITIES,
  TICKET_STATUSES,
  TicketAttachment,
  TicketCategory,
  TicketPriority,
  TicketStatus,
  validateTicketAttachment,
} from '@/lib/superAdminSupportData';

interface CreateTicketDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  nextTicketId: string;
  onSave: (record: SupportTicketRecord) => void;
}

export default function CreateTicketDrawer({
  isOpen,
  onClose,
  nextTicketId,
  onSave,
}: CreateTicketDrawerProps) {
  const [clientId, setClientId] = useState('');
  const [raisedBy, setRaisedBy] = useState('');
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState<TicketCategory | ''>('');
  const [priority, setPriority] = useState<TicketPriority | ''>('');
  const [description, setDescription] = useState('');
  const [attachment, setAttachment] = useState<TicketAttachment | undefined>(
    undefined
  );
  const [assignedTo, setAssignedTo] = useState('');
  const [status, setStatus] = useState<TicketStatus | ''>('');
  const [resolutionNote, setResolutionNote] = useState('');
  const [linkedSubscriptionId, setLinkedSubscriptionId] = useState('');
  const [linkedTransactionId, setLinkedTransactionId] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const selectedTenant = useMemo(
    () => TENANT_LOOKUP_LIST.find((t) => t.id === clientId),
    [clientId]
  );

  const clientSubscriptions = useMemo(() => {
    const matches = clientId
      ? INITIAL_SUBSCRIPTIONS.filter((s) => s.clientId === clientId)
      : INITIAL_SUBSCRIPTIONS;
    return matches.length > 0 ? matches : INITIAL_SUBSCRIPTIONS;
  }, [clientId]);

  const clientTransactions = useMemo(() => {
    const matches = clientId
      ? INITIAL_PAYMENT_TRANSACTIONS.filter((t) => t.clientId === clientId)
      : INITIAL_PAYMENT_TRANSACTIONS;
    return matches.length > 0 ? matches : INITIAL_PAYMENT_TRANSACTIONS;
  }, [clientId]);

  const clearError = (key: string) => {
    if (errors[key]) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[key];
        return copy;
      });
    }
  };

  const resetForm = () => {
    setClientId('');
    setRaisedBy('');
    setSubject('');
    setCategory('');
    setPriority('');
    setDescription('');
    setAttachment(undefined);
    setAssignedTo('');
    setStatus('');
    setResolutionNote('');
    setLinkedSubscriptionId('');
    setLinkedTransactionId('');
    setErrors({});
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleTenantChange = (nextClientId: string) => {
    setClientId(nextClientId);
    clearError('clientId');
    const tenant = TENANT_LOOKUP_LIST.find((t) => t.id === nextClientId);
    if (tenant) {
      setRaisedBy(tenant.ownerName);
      clearError('raisedBy');
    }
    const matchingSub = INITIAL_SUBSCRIPTIONS.find(
      (s) => s.clientId === nextClientId
    );
    setLinkedSubscriptionId(matchingSub?.id || '');
    const matchingTxn = INITIAL_PAYMENT_TRANSACTIONS.find(
      (t) => t.clientId === nextClientId
    );
    setLinkedTransactionId(matchingTxn?.transactionId || '');
  };

  const handleAttachmentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const result = validateTicketAttachment(file);
    if (!result.valid) {
      setErrors((prev) => ({
        ...prev,
        attachment: result.error || 'Invalid attachment.',
      }));
      return;
    }
    setAttachment(result.attachment);
    clearError('attachment');
  };

  const handleSave = () => {
    const nextErrors: Record<string, string> = {};

    if (!clientId) nextErrors.clientId = 'Client is required.';
    if (!raisedBy.trim()) nextErrors.raisedBy = 'Raised By is required.';
    if (!subject.trim()) nextErrors.subject = 'Subject is required.';
    if (!category) nextErrors.category = 'Category is required.';
    if (!priority) nextErrors.priority = 'Priority is required.';
    if (!status) nextErrors.status = 'Status is required.';
    if (!description.trim())
      nextErrors.description = 'Description is required.';
    if (status === 'Resolved' && !resolutionNote.trim()) {
      nextErrors.resolutionNote = 'Resolution Note is required.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const nowStamp =
      new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC';

    const typedCategory = category as TicketCategory;
    const typedPriority = priority as TicketPriority;
    const typedStatus = status as TicketStatus;

    const newTicket: SupportTicketRecord = {
      ticketId: nextTicketId,
      clientId: selectedTenant!.id,
      clientName: selectedTenant!.name,
      raisedBy: raisedBy.trim(),
      subject: subject.trim(),
      category: typedCategory,
      priority: typedPriority,
      description: description.trim(),
      attachment,
      assignedTo: assignedTo || 'Unassigned',
      status: typedStatus,
      resolutionNote: typedStatus === 'Resolved' ? resolutionNote.trim() : '',
      linkedSubscriptionId: linkedSubscriptionId || undefined,
      linkedTransactionId: linkedTransactionId || undefined,
      createdAt: nowStamp,
      communications: [
        {
          id: `MSG-${Date.now()}`,
          kind: 'system',
          author: 'Support Desk',
          roleLabel: 'System',
          timestamp: nowStamp,
          message: `Ticket logged for ${selectedTenant!.name} (${typedCategory} · ${typedPriority} priority).`,
        },
      ],
    };

    onSave(newTicket);
    resetForm();
  };

  return (
    <CommonDrawer
      isOpen={isOpen}
      onClose={handleClose}
      title="Create Support Ticket"
      description="Log a client issue, billing escalation, or platform request and link related subscription records."
      width="xl"
      onSave={handleSave}
      saveText="Create Ticket"
    >
      <div className="space-y-6">
        {/* Identity & Requester */}
        <section className="space-y-4">
          <h3 className="text-sm font-bold text-[#100E26]">
            Ticket & Tenant Details
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputField
              label="Ticket ID"
              required
              readOnly
              value={nextTicketId}
              helperText="Auto-generated unique ticket number"
              prefixIcon={<Lock className="w-3.5 h-3.5" />}
            />

            <SearchableSelect
              label="Assigned To (Admin)"
              placeholder="Select support admin..."
              value={assignedTo}
              onChange={setAssignedTo}
              options={SUPPORT_ADMIN_OWNERS}
              helperText="Optional support owner"
            />

            <SearchableSelect
              label="Client (Tenant Lookup)"
              required
              placeholder="Search tenant name or city..."
              value={clientId}
              onChange={handleTenantChange}
              options={TENANT_LOOKUP_LIST.map((t) => ({
                value: t.id,
                label: t.name,
                sublabel: `${t.id} · ${t.city}`,
              }))}
              error={errors.clientId}
            />

            <InputField
              label="Raised By (Tenant User)"
              required
              placeholder="Requester full name"
              value={raisedBy}
              onChange={(e) => {
                setRaisedBy(e.target.value);
                clearError('raisedBy');
              }}
              error={errors.raisedBy}
            />
          </div>
        </section>

        {/* Classification & Details */}
        <section className="space-y-4 pt-4 border-t border-[#E2E1EC]">
          <h3 className="text-sm font-bold text-[#100E26]">
            Issue Summary & Classification
          </h3>

          <InputField
            label="Subject"
            required
            placeholder="Short issue title..."
            value={subject}
            onChange={(e) => {
              setSubject(e.target.value);
              clearError('subject');
            }}
            error={errors.subject}
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <SearchableSelect
              label="Category"
              placeholder="Select category..."
              required
              value={category}
              onChange={(v) => {
                setCategory(v as TicketCategory);
                clearError('category');
              }}
              options={TICKET_CATEGORIES}
              error={errors.category}
            />

            <SearchableSelect
              label="Priority"
              placeholder="Select priority..."
              required
              value={priority}
              onChange={(v) => {
                setPriority(v as TicketPriority);
                clearError('priority');
              }}
              options={TICKET_PRIORITIES}
              error={errors.priority}
            />

            <SearchableSelect
              label="Status"
              placeholder="Select status..."
              required
              value={status}
              onChange={(v) => {
                setStatus(v as TicketStatus);
                clearError('status');
                clearError('resolutionNote');
              }}
              options={TICKET_STATUSES}
              error={errors.status}
            />
          </div>

          <TextareaField
            label="Description"
            required
            rows={4}
            placeholder="Describe issue details, steps to reproduce, or tenant request context..."
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              clearError('description');
            }}
            error={errors.description}
          />

          {status === 'Resolved' && (
            <TextareaField
              label="Resolution Note"
              required
              rows={2}
              placeholder="Mandatory resolution summary when marking ticket Resolved..."
              value={resolutionNote}
              onChange={(e) => {
                setResolutionNote(e.target.value);
                clearError('resolutionNote');
              }}
              error={errors.resolutionNote}
            />
          )}

          {/* Restricted Attachment Upload */}
          <div>
            <label className="block text-xs font-semibold text-[#100E26] mb-1.5">
              Attachment (Optional)
            </label>
            {attachment ? (
              <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5]/60">
                <div className="flex items-center gap-2 min-w-0">
                  <FileCheck2 className="w-4 h-4 text-[#047857] shrink-0" />
                  <span className="text-xs font-semibold text-[#100E26] truncate">
                    {attachment.name}
                  </span>
                  <span className="text-[11px] text-[#5A586E] shrink-0">
                    ({attachment.sizeLabel})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setAttachment(undefined)}
                  aria-label="Remove attachment"
                  className="p-1 rounded-md text-[#5A586E] hover:text-[#BE123C]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <label
                className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl border cursor-pointer transition-colors ${
                  errors.attachment
                    ? 'border-[#E11D48] ring-1 ring-[#E11D48] bg-white'
                    : 'border-dashed border-[#CBD5E1] bg-[#F7F7FB] hover:border-[#4E45D5]'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Upload className="w-4 h-4 text-[#4E45D5] shrink-0" />
                  <span className="text-xs text-[#5A586E] truncate">
                    Upload screenshot, log, or PDF ({ALLOWED_ATTACHMENT_EXTENSIONS.join(', ')} · max 5 MB)
                  </span>
                </div>
                <span className="text-xs font-semibold text-[#4E45D5] shrink-0">
                  Browse
                </span>
                <input
                  type="file"
                  accept={ALLOWED_ATTACHMENT_EXTENSIONS.join(',')}
                  onChange={handleAttachmentChange}
                  className="sr-only"
                />
              </label>
            )}
            {errors.attachment && (
              <p className="text-[11px] text-[#E11D48] mt-1 flex items-center gap-1 font-medium">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{errors.attachment}</span>
              </p>
            )}
          </div>
        </section>

        {/* Link Related Subscription / Payment */}
        <section className="space-y-4 pt-4 border-t border-[#E2E1EC]">
          <h3 className="text-sm font-bold text-[#100E26]">
            Link Related Subscription / Payment (Optional)
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <SearchableSelect
              label="Linked Subscription"
              allowClear
              placeholder="Select subscription..."
              value={linkedSubscriptionId}
              onChange={setLinkedSubscriptionId}
              options={clientSubscriptions.map((s) => ({
                value: s.id,
                label: s.id,
                sublabel: `${s.clientName} · ${s.planName} (${s.subscriptionStatus})`,
              }))}
            />
            <SearchableSelect
              label="Linked Payment Transaction"
              allowClear
              placeholder="Select payment..."
              value={linkedTransactionId}
              onChange={setLinkedTransactionId}
              options={clientTransactions.map((t) => ({
                value: t.transactionId,
                label: t.transactionId,
                sublabel: `${t.clientName} · ${t.status} · ₹${t.amount.toLocaleString('en-IN')}`,
              }))}
            />
          </div>
        </section>
      </div>
    </CommonDrawer>
  );
}
