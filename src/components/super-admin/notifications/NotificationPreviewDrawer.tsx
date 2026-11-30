'use client';

import React from 'react';
import {
  Ban,
  CalendarClock,
  CheckCircle2,
  FlaskConical,
  Mail,
  MessageSquare,
  Send,
  ShieldCheck,
  Users,
} from 'lucide-react';
import CommonDrawer from '@/components/CommonDrawer';
import StatusBadge from '@/components/StatusBadge';
import {
  CHANNEL_COMPLIANCE_LIST,
  NotificationCampaignRecord,
  formatAudienceSummary,
  getNotificationStatusVariant,
} from '@/lib/superAdminNotificationsData';

interface NotificationPreviewDrawerProps {
  campaign: NotificationCampaignRecord | null;
  onClose: () => void;
  onSendTest: (campaign: NotificationCampaignRecord) => void;
  onSendNow: (campaign: NotificationCampaignRecord) => void;
  onCancelScheduled: (campaign: NotificationCampaignRecord) => void;
}

export default function NotificationPreviewDrawer({
  campaign,
  onClose,
  onSendTest,
  onSendNow,
  onCancelScheduled,
}: NotificationPreviewDrawerProps) {
  if (!campaign) return null;

  const canSendNow =
    campaign.status === 'Draft' ||
    campaign.status === 'Scheduled' ||
    campaign.status === 'Failed';
  const canCancelSchedule = campaign.status === 'Scheduled';

  return (
    <CommonDrawer
      isOpen={Boolean(campaign)}
      onClose={onClose}
      title={`Preview — ${campaign.id}`}
      description={`${campaign.title} · Created by ${campaign.createdBy}`}
      width="xl"
      footerActions={
        <div className="flex flex-wrap items-center justify-end gap-2 w-full">
          <button
            type="button"
            onClick={() => onSendTest(campaign)}
            className="h-10 px-3.5 rounded-lg border border-[#E2E1EC] bg-white hover:bg-[#F7F6FA] text-xs font-semibold text-[#100E26] inline-flex items-center gap-1.5 transition-colors"
          >
            <FlaskConical className="w-3.5 h-3.5 text-[#4E45D5]" />
            Send Test
          </button>

          {canCancelSchedule && (
            <button
              type="button"
              onClick={() => {
                onCancelScheduled(campaign);
                onClose();
              }}
              className="h-10 px-3.5 rounded-lg border border-[#FECDD3] bg-[#FFF1F2] hover:bg-[#FFE4E6] text-xs font-semibold text-[#BE123C] inline-flex items-center gap-1.5 transition-colors"
            >
              <Ban className="w-3.5 h-3.5" />
              Cancel Scheduled Message
            </button>
          )}

          {canSendNow && (
            <button
              type="button"
              onClick={() => {
                onSendNow(campaign);
                onClose();
              }}
              className="h-10 px-4 rounded-lg bg-[#4E45D5] hover:bg-[#6860EF] text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-xs transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
              Send Now
            </button>
          )}
        </div>
      }
    >
      <div className="space-y-6">
        {/* Header Metadata */}
        <div className="p-4 rounded-xl bg-[#F7F7FB] border border-[#E2E1EC] flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="text-sm font-bold text-[#100E26]">
                {campaign.title}
              </span>
              <StatusBadge
                label={campaign.status}
                variant={getNotificationStatusVariant(campaign.status)}
                size="sm"
              />
            </div>
            <p className="text-xs text-[#5A586E] flex items-center gap-1.5">
              <CalendarClock className="w-3.5 h-3.5 text-[#4E45D5]" />
              {campaign.scheduleLabel}
            </p>
          </div>
          <div className="text-right text-xs text-[#5A586E]">
            <p className="font-semibold text-[#100E26]">
              {formatAudienceSummary(campaign.audience)}
            </p>
            <p className="mt-0.5">
              {campaign.audience.consentedRecipients} Consented ·{' '}
              {campaign.audience.optedOutExcluded} Opted-out skipped
            </p>
          </div>
        </div>

        {/* Client-Facing Message Preview */}
        <div className="space-y-2.5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#5A586E]">
            Client-Facing Content Preview
          </h4>
          <div className="p-4 rounded-xl border border-[#C7D2FE] bg-[#EEF2FF]/40 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#4338CA] inline-flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5" />
                TexLoom Platform Announcement
              </span>
              <span className="text-[11px] text-[#5A586E]">
                Channels: {campaign.channels.join(', ')}
              </span>
            </div>
            <p className="text-sm font-semibold text-[#100E26]">
              {campaign.title}
            </p>
            <p className="text-xs text-[#334155] leading-relaxed whitespace-pre-wrap">
              {campaign.message}
            </p>
          </div>
        </div>

        {/* Delivery Summary Counters */}
        <div className="space-y-2.5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#5A586E]">
            Delivery Summary Counters
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-xl border border-[#E2E1EC] bg-white">
              <p className="text-[11px] text-[#5A586E] font-medium">Sent</p>
              <p className="text-xl font-bold text-[#100E26] tabular-nums mt-1">
                {campaign.deliverySummary.sent}
              </p>
            </div>
            <div className="p-3.5 rounded-xl border border-[#E2E1EC] bg-white">
              <p className="text-[11px] text-[#5A586E] font-medium">
                Delivered
              </p>
              <p className="text-xl font-bold text-[#047857] tabular-nums mt-1">
                {campaign.deliverySummary.delivered}
              </p>
            </div>
            <div className="p-3.5 rounded-xl border border-[#E2E1EC] bg-white">
              <p className="text-[11px] text-[#5A586E] font-medium">Failed</p>
              <p className="text-xl font-bold text-[#BE123C] tabular-nums mt-1">
                {campaign.deliverySummary.failed}
              </p>
            </div>
            <div className="p-3.5 rounded-xl border border-[#E2E1EC] bg-white">
              <p className="text-[11px] text-[#5A586E] font-medium">
                Opened (Where Available)
              </p>
              <p className="text-xl font-bold text-[#4338CA] tabular-nums mt-1">
                {campaign.deliverySummary.opened ?? '—'}
              </p>
            </div>
          </div>
        </div>

        {/* Channel Consent, Provider Templates & Rate Limits */}
        <div className="space-y-2.5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#5A586E]">
            Channel Templates, Consent & Rate Limits
          </h4>
          <div className="space-y-2">
            {campaign.channels.map((ch) => {
              const meta = CHANNEL_COMPLIANCE_LIST.find(
                (m) => m.channel === ch
              );
              return (
                <div
                  key={ch}
                  className="p-3 rounded-xl border border-[#E2E1EC] bg-white flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <div className="space-y-0.5">
                    <div className="font-bold text-[#100E26] inline-flex items-center gap-1.5">
                      {ch === 'Email' ? (
                        <Mail className="w-3.5 h-3.5 text-[#4E45D5]" />
                      ) : (
                        <ShieldCheck className="w-3.5 h-3.5 text-[#047857]" />
                      )}
                      {ch}
                    </div>
                    <p className="text-[11px] text-[#5A586E]">
                      {meta?.providerTemplate}
                    </p>
                  </div>
                  <div className="text-right">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                        meta?.configured
                          ? 'bg-[#ECFDF5] text-[#047857]'
                          : 'bg-[#FFF1F2] text-[#BE123C]'
                      }`}
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      {meta?.configured
                        ? 'Configured & Consented'
                        : 'Gateway Unconfigured'}
                    </span>
                    <p className="text-[10px] text-[#5A586E] mt-1">
                      {meta?.rateLimitNote}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Audience Detail */}
        <div className="p-3.5 rounded-xl bg-[#F7F7FB] border border-[#E2E1EC] text-xs text-[#5A586E] flex items-center justify-between flex-wrap gap-2">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#100E26]">
            <Users className="w-3.5 h-3.5 text-[#4E45D5]" />
            Audience Segment: {formatAudienceSummary(campaign.audience)}
          </span>
          {campaign.lastTestSentTo && (
            <span>Last test sent to: {campaign.lastTestSentTo}</span>
          )}
        </div>
      </div>
    </CommonDrawer>
  );
}
