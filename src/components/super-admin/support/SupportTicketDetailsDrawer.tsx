'use client';

import React from 'react';
import Link from 'next/link';
import { Lock, Paperclip, ExternalLink } from 'lucide-react';
import CommonDrawer from '@/components/CommonDrawer';
import StatusBadge from '@/components/StatusBadge';
import {
  SupportTicketRecord,
  getTicketPriorityVariant,
  getTicketStatusVariant,
} from '@/lib/superAdminSupportData';

interface SupportTicketDetailsDrawerProps {
  ticket: SupportTicketRecord | null;
  onClose: () => void;
}

export default function SupportTicketDetailsDrawer({
  ticket,
  onClose,
}: SupportTicketDetailsDrawerProps) {
  if (!ticket) return null;

  return (
    <CommonDrawer
      isOpen={Boolean(ticket)}
      onClose={onClose}
      title={`${ticket.ticketId} — ${ticket.clientName}`}
      description={ticket.subject}
      width="2xl"
      cancelText="Close"
      footerActions={
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge
            label={ticket.priority}
            variant={getTicketPriorityVariant(ticket.priority)}
            size="sm"
          />
          <StatusBadge
            label={ticket.status}
            variant={getTicketStatusVariant(ticket.status)}
            size="sm"
          />
        </div>
      }
    >
      <div className="space-y-5">
        {/* Ticket Metadata Summary (Read-Only) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <InfoCell label="Ticket ID" value={ticket.ticketId} mono />
          <InfoCell
            label="Client"
            value={`${ticket.clientName} (${ticket.clientId})`}
          />
          <InfoCell label="Raised By" value={ticket.raisedBy} />
          <InfoCell label="Category" value={ticket.category} />
          <InfoCell label="Priority" value={ticket.priority} />
          <InfoCell label="Status" value={ticket.status} />
          <InfoCell label="Assigned To" value={ticket.assignedTo} />
          <InfoCell label="Created At" value={ticket.createdAt} mono />
        </div>

        {/* Linked Subscription / Payment */}
        {(ticket.linkedSubscriptionId || ticket.linkedTransactionId) && (
          <div className="border border-[#C7D2FE] bg-[#EEF2FF]/40 rounded-xl p-3.5 flex flex-wrap items-center gap-4 text-xs">
            <span className="font-bold text-[#100E26]">Linked Records:</span>
            {ticket.linkedSubscriptionId && (
              <Link
                href="/super-admin/subscriptions"
                className="inline-flex items-center gap-1 font-semibold text-[#4338CA] hover:underline font-tabular"
              >
                {ticket.linkedSubscriptionId}
                <ExternalLink className="w-3 h-3" />
              </Link>
            )}
            {ticket.linkedTransactionId && (
              <Link
                href="/super-admin/payments-invoices"
                className="inline-flex items-center gap-1 font-semibold text-[#4338CA] hover:underline font-tabular"
              >
                {ticket.linkedTransactionId}
                <ExternalLink className="w-3 h-3" />
              </Link>
            )}
          </div>
        )}

        {/* Subject & Issue Description */}
        <div className="border border-[#E2E1EC] rounded-xl p-4 bg-white space-y-2">
          <p className="text-[11px] font-semibold text-[#5A586E]">
            Subject & Description
          </p>
          <p className="text-xs font-bold text-[#100E26]">{ticket.subject}</p>
          <p className="text-xs text-[#100E26] leading-relaxed">
            {ticket.description}
          </p>
          {ticket.attachment && (
            <div className="pt-2 flex items-center gap-2 text-xs text-[#4338CA] font-medium">
              <Paperclip className="w-3.5 h-3.5" />
              <span>
                {ticket.attachment.name} ({ticket.attachment.sizeLabel})
              </span>
            </div>
          )}
        </div>

        {/* Resolution Note (Read-Only) */}
        {ticket.resolutionNote && (
          <div className="border border-[#A7F3D0] bg-[#ECFDF5]/60 rounded-xl p-4 space-y-1">
            <p className="text-[11px] font-bold text-[#047857]">
              Resolution Note
            </p>
            <p className="text-xs text-[#100E26] leading-relaxed">
              {ticket.resolutionNote}
            </p>
          </div>
        )}

        {/* Communication & Activity Log (Read-Only) */}
        <section className="space-y-3 pt-2 border-t border-[#E2E1EC]">
          <h3 className="text-sm font-bold text-[#100E26]">
            Communication & Activity History ({ticket.communications.length})
          </h3>

          {ticket.communications.length === 0 ? (
            <p className="text-xs text-[#5A586E] bg-[#F7F7FB] border border-[#E2E1EC] rounded-xl p-4">
              No communication history recorded yet.
            </p>
          ) : (
            <div className="space-y-2.5">
              {ticket.communications.map((item) => (
                <div
                  key={item.id}
                  className={`rounded-xl p-3.5 border text-xs space-y-1.5 ${
                    item.kind === 'internal_note'
                      ? 'bg-[#FFFBEB] border-[#FDE68A]'
                      : item.kind === 'system'
                      ? 'bg-[#F7F7FB] border-[#E2E1EC]'
                      : 'bg-white border-[#E2E1EC]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#100E26]">
                        {item.author}
                      </span>
                      {item.kind === 'internal_note' && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FEF3C7] text-[#B45309] text-[10px] font-bold">
                          <Lock className="w-3 h-3" />
                          Internal Note
                        </span>
                      )}
                      {item.kind === 'reply' && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#EEF2FF] text-[#4338CA] text-[10px] font-bold">
                          Client Reply
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-[#5A586E] font-tabular">
                      {item.timestamp}
                    </span>
                  </div>
                  <p className="text-[#100E26] leading-relaxed">
                    {item.message}
                  </p>
                  {item.attachment && (
                    <p className="text-[11px] text-[#4338CA] inline-flex items-center gap-1">
                      <Paperclip className="w-3 h-3" />
                      {item.attachment.name} ({item.attachment.sizeLabel})
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </CommonDrawer>
  );
}

function InfoCell({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="border border-[#E2E1EC] rounded-xl p-3 bg-white">
      <p className="text-[11px] font-semibold text-[#5A586E]">{label}</p>
      <p
        className={`text-xs font-semibold text-[#100E26] mt-1 break-words ${
          mono ? 'font-tabular' : ''
        }`}
      >
        {value}
      </p>
    </div>
  );
}
