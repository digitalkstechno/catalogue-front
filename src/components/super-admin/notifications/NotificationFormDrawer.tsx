'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarClock,
  Check,
  FileText,
  FlaskConical,
  Send,
  ShieldCheck,
  Users,
} from 'lucide-react';
import CommonDrawer from '@/components/CommonDrawer';
import {
  InputField,
  SearchableSelect,
  TextareaField,
} from '@/components/FormControls';
import {
  PLAN_CATALOG_LIST,
  SUBSCRIPTION_STATUSES,
  TENANT_LOOKUP_LIST,
} from '@/lib/superAdminSubscriptionsData';
import {
  AUDIENCE_SEGMENT_OPTIONS,
  AudienceSegmentType,
  CHANNEL_COMPLIANCE_LIST,
  NotificationCampaignRecord,
  NotificationChannel,
  RENEWAL_WINDOW_OPTIONS,
  estimateAudienceCounts,
} from '@/lib/superAdminNotificationsData';

interface NotificationFormDrawerProps {
  isOpen: boolean;
  editingCampaign: NotificationCampaignRecord | null;
  nextCampaignId: string;
  onClose: () => void;
  onSaveCampaign: (
    record: NotificationCampaignRecord,
    mode: 'draft' | 'schedule' | 'send'
  ) => void;
  onSendTest: (payload: {
    title: string;
    message: string;
    channels: NotificationChannel[];
    testRecipient: string;
  }) => void;
}

export default function NotificationFormDrawer({
  isOpen,
  editingCampaign,
  nextCampaignId,
  onClose,
  onSaveCampaign,
  onSendTest,
}: NotificationFormDrawerProps) {
  const [title, setTitle] = useState(editingCampaign?.title || '');
  const [message, setMessage] = useState(editingCampaign?.message || '');
  const [channels, setChannels] = useState<NotificationChannel[]>(
    editingCampaign?.channels || []
  );
  const [segmentType, setSegmentType] = useState<AudienceSegmentType | ''>(
    editingCampaign?.audience.segmentType || ''
  );
  const [planFilter, setPlanFilter] = useState(
    editingCampaign?.audience.planFilter || ''
  );
  const [statusFilter, setStatusFilter] = useState(
    editingCampaign?.audience.statusFilter || ''
  );
  const [renewalWindow, setRenewalWindow] = useState(
    editingCampaign?.audience.renewalWindow || ''
  );
  const [selectedTenantIds, setSelectedTenantIds] = useState<string[]>(
    editingCampaign?.audience.selectedTenantIds || []
  );
  const [scheduledAt, setScheduledAt] = useState(
    editingCampaign?.scheduledAt || ''
  );
  const [testRecipient, setTestRecipient] = useState('vikram.mehta@texloom.in');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const audienceCounts = useMemo(
    () =>
      estimateAudienceCounts(
        segmentType,
        selectedTenantIds.length,
        channels
      ),
    [segmentType, selectedTenantIds.length, channels]
  );

  const selectedCompliance = useMemo(
    () =>
      CHANNEL_COMPLIANCE_LIST.filter((c) => channels.includes(c.channel)),
    [channels]
  );

  const hasUnconfiguredChannel = selectedCompliance.some((c) => !c.configured);

  const toggleChannel = (ch: NotificationChannel) => {
    setChannels((prev) =>
      prev.includes(ch) ? prev.filter((item) => item !== ch) : [...prev, ch]
    );
    if (errors.channels) {
      setErrors((prev) => ({ ...prev, channels: '' }));
    }
  };

  const toggleTenant = (tenantId: string) => {
    setSelectedTenantIds((prev) =>
      prev.includes(tenantId)
        ? prev.filter((id) => id !== tenantId)
        : [...prev, tenantId]
    );
    if (errors.subAudience) {
      setErrors((prev) => ({ ...prev, subAudience: '' }));
    }
  };

  const validateBaseFields = (requireConfiguredChannels: boolean) => {
    const nextErrors: Record<string, string> = {};
    if (!title.trim()) {
      nextErrors.title = 'Campaign title is required.';
    }
    if (!message.trim()) {
      nextErrors.message = 'Client-facing message is required.';
    }
    if (channels.length === 0) {
      nextErrors.channels = 'Select at least one delivery channel.';
    } else if (requireConfiguredChannels && hasUnconfiguredChannel) {
      nextErrors.channels =
        'SMS gateway is not configured yet. Unselect SMS or save as Draft until DLT is verified.';
    }
    if (!segmentType) {
      nextErrors.audience = 'Select an audience segment.';
    } else if (segmentType === 'By Plan' && !planFilter) {
      nextErrors.subAudience = 'Select target subscription plan.';
    } else if (segmentType === 'By Status' && !statusFilter) {
      nextErrors.subAudience = 'Select target subscription status.';
    } else if (segmentType === 'Renewal Window' && !renewalWindow) {
      nextErrors.subAudience = 'Select renewal window.';
    } else if (
      segmentType === 'Selected Tenants' &&
      selectedTenantIds.length === 0
    ) {
      nextErrors.subAudience = 'Select at least one tenant.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const buildRecord = (
    mode: 'draft' | 'schedule' | 'send'
  ): NotificationCampaignRecord => {
    const id = editingCampaign?.id || nextCampaignId;
    const nowTime = new Date().toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });

    const formattedSchedule = scheduledAt
      ? `Scheduled · ${scheduledAt.replace('T', ', ')}`
      : mode === 'draft'
      ? 'Draft (Not Scheduled)'
      : `Sent Immediately · 28 Nov 2026, ${nowTime}`;

    const sentCount =
      mode === 'send' ? audienceCounts.consented : 0;
    const failedCount =
      mode === 'send' && sentCount > 10 ? Math.min(2, Math.floor(sentCount * 0.02)) : 0;
    const deliveredCount = Math.max(0, sentCount - failedCount);
    const hasOpenTracking =
      mode === 'send' &&
      (channels.includes('In-app') || channels.includes('Email'));

    return {
      id,
      title: title.trim(),
      message: message.trim(),
      channels,
      audience: {
        segmentType,
        planFilter: segmentType === 'By Plan' ? planFilter : undefined,
        statusFilter: segmentType === 'By Status' ? statusFilter : undefined,
        renewalWindow:
          segmentType === 'Renewal Window' ? renewalWindow : undefined,
        selectedTenantIds:
          segmentType === 'Selected Tenants' ? selectedTenantIds : undefined,
        estimatedRecipients: audienceCounts.estimated,
        consentedRecipients: audienceCounts.consented,
        optedOutExcluded: audienceCounts.excluded,
      },
      scheduledAt: mode === 'schedule' ? scheduledAt : undefined,
      scheduleLabel: formattedSchedule,
      status:
        mode === 'draft'
          ? 'Draft'
          : mode === 'schedule'
          ? 'Scheduled'
          : 'Sent',
      deliverySummary: {
        sent: sentCount,
        delivered: deliveredCount,
        failed: failedCount,
        opened: hasOpenTracking ? Math.round(deliveredCount * 0.72) : undefined,
      },
      createdBy: editingCampaign?.createdBy || 'Vikram Mehta (Super Admin)',
      createdAt: editingCampaign?.createdAt || '28 Nov 2026',
      lastTestSentTo: editingCampaign?.lastTestSentTo,
    };
  };

  const handleAction = (mode: 'draft' | 'schedule' | 'send') => {
    if (mode === 'schedule' && !scheduledAt) {
      setErrors((prev) => ({
        ...prev,
        schedule: 'Select date and time to schedule this notification.',
      }));
      if (!validateBaseFields(true)) return;
      return;
    }

    const ok = validateBaseFields(mode !== 'draft');
    if (!ok) return;

    onSaveCampaign(buildRecord(mode), mode);
    onClose();
  };

  const handleTriggerTest = () => {
    const nextErrors: Record<string, string> = {};
    if (!title.trim()) nextErrors.title = 'Enter title before sending test.';
    if (!message.trim())
      nextErrors.message = 'Enter message before sending test.';
    if (channels.length === 0)
      nextErrors.channels = 'Select at least one channel for test dispatch.';
    if (!testRecipient.trim())
      nextErrors.testRecipient = 'Enter test recipient email or phone.';

    if (Object.keys(nextErrors).length > 0) {
      setErrors((prev) => ({ ...prev, ...nextErrors }));
      return;
    }

    onSendTest({
      title: title.trim(),
      message: message.trim(),
      channels,
      testRecipient: testRecipient.trim(),
    });
  };

  return (
    <CommonDrawer
      isOpen={isOpen}
      onClose={onClose}
      title={
        editingCampaign
          ? `Edit Notification — ${editingCampaign.id}`
          : 'Create Notification Campaign'
      }
      description="Send transactional reminders and platform-wide or segmented announcements."
      width="xl"
      footerActions={
        <div className="flex flex-wrap items-center justify-end gap-2 w-full">
          <button
            type="button"
            onClick={onClose}
            className="h-10 px-4 rounded-lg border border-[#E2E1EC] bg-white hover:bg-[#F7F6FA] text-xs font-semibold text-[#5A586E] transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleTriggerTest}
            className="h-10 px-3.5 rounded-lg border border-[#E2E1EC] bg-white hover:bg-[#F7F6FA] text-xs font-semibold text-[#100E26] inline-flex items-center gap-1.5 transition-colors"
          >
            <FlaskConical className="w-3.5 h-3.5 text-[#4E45D5]" />
            Send Test
          </button>
          <button
            type="button"
            onClick={() => handleAction('draft')}
            className="h-10 px-3.5 rounded-lg border border-[#C7D2FE] bg-[#EEF2FF] hover:bg-[#E0E7FF] text-xs font-semibold text-[#4338CA] inline-flex items-center gap-1.5 transition-colors"
          >
            <FileText className="w-3.5 h-3.5" />
            Save Draft
          </button>
          {scheduledAt ? (
            <button
              type="button"
              onClick={() => handleAction('schedule')}
              className="h-10 px-4 rounded-lg bg-[#4E45D5] hover:bg-[#6860EF] text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-xs transition-colors"
            >
              <CalendarClock className="w-3.5 h-3.5" />
              Schedule Campaign
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleAction('send')}
              className="h-10 px-4 rounded-lg bg-[#4E45D5] hover:bg-[#6860EF] text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-xs transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
              Send Now
            </button>
          )}
        </div>
      }
    >
      <div className="space-y-5">
        {/* Compliance & Rate Limits Guardrail Banner */}
        <div className="p-3.5 rounded-xl bg-[#F7F7FB] border border-[#E2E1EC] flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 text-[#4E45D5] shrink-0 mt-0.5" />
          <div className="text-xs text-[#5A586E] leading-relaxed">
            <span className="font-semibold text-[#100E26]">
              Compliance & Delivery Policy:
            </span>{' '}
            All campaigns automatically respect client notification consent,
            opt-out preferences, provider templates (SES/Meta/DLT), and per-channel
            rate limits.
          </div>
        </div>

        {/* Title */}
        <InputField
          label="Campaign Title"
          required
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (errors.title) setErrors((p) => ({ ...p, title: '' }));
          }}
          placeholder="e.g. GST Invoice & TDS Compliance Reminder (Q3)"
          helperText="Internal campaign title shown in admin logs and reporting"
          error={errors.title}
        />

        {/* Message */}
        <TextareaField
          label="Client-Facing Message"
          required
          rows={4}
          value={message}
          onChange={(e) => {
            setMessage(e.target.value);
            if (errors.message) setErrors((p) => ({ ...p, message: '' }));
          }}
          placeholder="Write the announcement or transactional reminder text clients will receive..."
          helperText={`${message.length} characters`}
          error={errors.message}
        />

        {/* Channel Multi-Select */}
        <div>
          <label className="block text-xs font-semibold text-[#100E26] mb-1.5">
            Delivery Channels (Multi-select){' '}
            <span className="text-[#E11D48]">*</span>
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {CHANNEL_COMPLIANCE_LIST.map((item) => {
              const selected = channels.includes(item.channel);
              return (
                <button
                  key={item.channel}
                  type="button"
                  onClick={() => toggleChannel(item.channel)}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    selected
                      ? item.configured
                        ? 'border-[#4E45D5] bg-[#EEF2FF]/60'
                        : 'border-[#D97706] bg-[#FFFBEB]'
                      : errors.channels
                      ? 'border-[#E11D48] bg-white'
                      : 'border-[#E2E1EC] bg-white hover:bg-[#F7F6FA]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#100E26]">
                      {item.channel}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {!item.configured && (
                        <span className="px-1.5 py-0.5 rounded bg-[#FEF3C7] text-[#B45309] text-[10px] font-semibold">
                          Unconfigured
                        </span>
                      )}
                      {item.configured && (
                        <span className="px-1.5 py-0.5 rounded bg-[#ECFDF5] text-[#047857] text-[10px] font-semibold">
                          {item.consentRequired ? 'Consent Check' : 'Always On'}
                        </span>
                      )}
                      <span
                        className={`w-4 h-4 rounded flex items-center justify-center border ${
                          selected
                            ? 'bg-[#4E45D5] border-[#4E45D5] text-white'
                            : 'border-[#CBD5E1] bg-white'
                        }`}
                      >
                        {selected && <Check className="w-3 h-3" />}
                      </span>
                    </div>
                  </div>
                  <p className="text-[11px] text-[#5A586E] mt-1">
                    {item.providerTemplate}
                  </p>
                  <p className="text-[10px] text-[#5A586E] mt-0.5">
                    {item.rateLimitNote}
                  </p>
                </button>
              );
            })}
          </div>
          {errors.channels && (
            <p className="text-[11px] font-medium text-[#E11D48] mt-1.5 flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5" />
              {errors.channels}
            </p>
          )}
        </div>

        {/* Audience Filters */}
        <div className="space-y-3 pt-2 border-t border-[#E2E1EC]">
          <SearchableSelect
            label="Audience Segment"
            required
            placeholder="Select audience segment"
            value={segmentType}
            onChange={(val) => {
              setSegmentType(val as AudienceSegmentType);
              if (errors.audience) setErrors((p) => ({ ...p, audience: '' }));
              if (errors.subAudience)
                setErrors((p) => ({ ...p, subAudience: '' }));
            }}
            options={AUDIENCE_SEGMENT_OPTIONS.map((opt) => ({
              label: opt,
              value: opt,
            }))}
            error={errors.audience}
          />

          {segmentType === 'By Plan' && (
            <SearchableSelect
              label="Target Plan"
              required
              placeholder="Select subscription plan"
              value={planFilter}
              onChange={(val) => {
                setPlanFilter(val);
                if (errors.subAudience)
                  setErrors((p) => ({ ...p, subAudience: '' }));
              }}
              options={PLAN_CATALOG_LIST.map((p) => ({
                label: p.name,
                value: p.name,
              }))}
              error={errors.subAudience}
            />
          )}

          {segmentType === 'By Status' && (
            <SearchableSelect
              label="Target Subscription Status"
              required
              placeholder="Select client subscription status"
              value={statusFilter}
              onChange={(val) => {
                setStatusFilter(val);
                if (errors.subAudience)
                  setErrors((p) => ({ ...p, subAudience: '' }));
              }}
              options={SUBSCRIPTION_STATUSES.map((s) => ({
                label: s,
                value: s,
              }))}
              error={errors.subAudience}
            />
          )}

          {segmentType === 'Renewal Window' && (
            <SearchableSelect
              label="Target Renewal Window"
              required
              placeholder="Select renewal window"
              value={renewalWindow}
              onChange={(val) => {
                setRenewalWindow(val);
                if (errors.subAudience)
                  setErrors((p) => ({ ...p, subAudience: '' }));
              }}
              options={RENEWAL_WINDOW_OPTIONS.map((w) => ({
                label: w,
                value: w,
              }))}
              error={errors.subAudience}
            />
          )}

          {segmentType === 'Selected Tenants' && (
            <div>
              <label className="block text-xs font-semibold text-[#100E26] mb-1.5">
                Select Tenants <span className="text-[#E11D48]">*</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-40 overflow-y-auto p-2.5 rounded-xl border border-[#E2E1EC] bg-[#F7F7FB]">
                {TENANT_LOOKUP_LIST.map((t) => {
                  const checked = selectedTenantIds.includes(t.id);
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => toggleTenant(t.id)}
                      className={`px-3 py-2 rounded-lg border text-left text-xs transition-colors flex items-center justify-between ${
                        checked
                          ? 'bg-[#EEF2FF] border-[#4E45D5] text-[#100E26] font-semibold'
                          : 'bg-white border-[#E2E1EC] text-[#5A586E] hover:bg-[#F7F6FA]'
                      }`}
                    >
                      <span className="truncate">{t.name}</span>
                      <span className="text-[10px] text-[#5A586E] ml-2">
                        {t.id}
                      </span>
                    </button>
                  );
                })}
              </div>
              {errors.subAudience && (
                <p className="text-[11px] font-medium text-[#E11D48] mt-1">
                  {errors.subAudience}
                </p>
              )}
            </div>
          )}

          {segmentType && (
            <div className="p-3 rounded-xl bg-[#F7F7FB] border border-[#E2E1EC] flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#100E26]">
                <Users className="w-3.5 h-3.5 text-[#4E45D5]" />
                Eligible Recipients: {audienceCounts.consented} consented
              </span>
              <span className="text-[#5A586E]">
                Matched: {audienceCounts.estimated} · Opt-out excluded:{' '}
                {audienceCounts.excluded}
              </span>
            </div>
          )}
        </div>

        {/* Schedule & Test Dispatch */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#E2E1EC]">
          <InputField
            label="Schedule Date & Time (Optional)"
            type="datetime-local"
            value={scheduledAt}
            onChange={(e) => {
              setScheduledAt(e.target.value);
              if (errors.schedule) setErrors((p) => ({ ...p, schedule: '' }));
            }}
            helperText="Leave empty to send immediately"
            error={errors.schedule}
          />
          <InputField
            label="Test Recipient (For Send Test)"
            value={testRecipient}
            onChange={(e) => {
              setTestRecipient(e.target.value);
              if (errors.testRecipient)
                setErrors((p) => ({ ...p, testRecipient: '' }));
            }}
            placeholder="admin@texloom.in or +91..."
            helperText="Receives preview test dispatch before live send"
            error={errors.testRecipient}
          />
        </div>
      </div>
    </CommonDrawer>
  );
}
