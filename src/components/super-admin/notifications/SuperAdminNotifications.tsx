'use client';

import React, { useMemo, useState } from 'react';
import {
  Ban,
  Edit2,
  Eye,
  FlaskConical,
  Plus,
} from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import CommonTable from '@/components/CommonTable';
import FilterDropdown from '@/components/FilterDropdown';
import StatusBadge from '@/components/StatusBadge';
import { FilterOption, TableColumn } from '@/types';
import { useToast } from '@/hooks/useToast';
import { recordAuditLog } from '@/lib/superAdminAuditLogsData';
import {
  AUDIENCE_SEGMENT_OPTIONS,
  CHANNEL_COMPLIANCE_LIST,
  INITIAL_NOTIFICATIONS,
  NOTIFICATION_STATUSES,
  NotificationCampaignRecord,
  NotificationChannel,
  formatAudienceSummary,
  getNotificationStatusVariant,
} from '@/lib/superAdminNotificationsData';
import NotificationFormDrawer from './NotificationFormDrawer';
import NotificationPreviewDrawer from './NotificationPreviewDrawer';

const CURRENT_ADMIN_NAME = 'Vikram Mehta (Super Admin)';

export default function SuperAdminNotifications() {
  const { showToast } = useToast();

  const [notifications, setNotifications] = useState<
    NotificationCampaignRecord[]
  >(INITIAL_NOTIFICATIONS);

  // Search & Filter states (handled by backend; frontend does not filter)
  const [searchQuery, setSearchQuery] = useState('');
  const [channelFilter, setChannelFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [audienceFilter, setAudienceFilter] = useState('all');

  // Drawers
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCampaign, setEditingCampaign] =
    useState<NotificationCampaignRecord | null>(null);
  const [previewCampaign, setPreviewCampaign] =
    useState<NotificationCampaignRecord | null>(null);

  const nextCampaignId = useMemo(() => {
    const num = 801 + notifications.length;
    return `NTF-2026-0${num}`;
  }, [notifications.length]);

  // Backend handles search & filter; frontend does not filter
  const filteredNotifications = notifications;

  const channelOptions: FilterOption[] = [
    { label: 'All Channels', value: 'all' },
    ...CHANNEL_COMPLIANCE_LIST.map((c) => ({
      label: c.channel,
      value: c.channel,
    })),
  ];

  const statusOptions: FilterOption[] = [
    { label: 'All Statuses', value: 'all' },
    ...NOTIFICATION_STATUSES.map((s) => ({ label: s, value: s })),
  ];

  const audienceOptions: FilterOption[] = [
    { label: 'All Audiences', value: 'all' },
    ...AUDIENCE_SEGMENT_OPTIONS.map((a) => ({ label: a, value: a })),
  ];

  const handleOpenCreate = () => {
    setEditingCampaign(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (campaign: NotificationCampaignRecord) => {
    setEditingCampaign(campaign);
    setIsFormOpen(true);
  };

  const handleSaveCampaign = (
    record: NotificationCampaignRecord,
    mode: 'draft' | 'schedule' | 'send'
  ) => {
    const isUpdate = notifications.some((n) => n.id === record.id);
    setNotifications((prev) =>
      isUpdate
        ? prev.map((n) => (n.id === record.id ? record : n))
        : [record, ...prev]
    );

    const actionVerb =
      mode === 'draft'
        ? 'saved as draft'
        : mode === 'schedule'
        ? `scheduled (${record.scheduleLabel})`
        : `sent to ${record.audience.consentedRecipients} consented clients`;

    recordAuditLog({
      userName: CURRENT_ADMIN_NAME,
      module: 'NOTIFICATIONS',
      activity: isUpdate ? 'UPDATED' : 'CREATED',
      details: `Notification "${record.id}" ("${record.title}") was ${actionVerb} by Vikram Mehta via [${record.channels.join(', ')}]`,
    });

    showToast(
      'success',
      mode === 'draft'
        ? 'Notification draft saved'
        : mode === 'schedule'
        ? 'Notification scheduled'
        : 'Notification sent',
      `${record.id} — ${record.title} (${actionVerb}).`
    );
  };

  const handleSendTest = (payload: {
    title: string;
    message: string;
    channels: NotificationChannel[];
    testRecipient: string;
  }) => {
    recordAuditLog({
      userName: CURRENT_ADMIN_NAME,
      module: 'NOTIFICATIONS',
      activity: 'CREATED',
      details: `Test notification ("${payload.title}") dispatched to "${payload.testRecipient}" via [${payload.channels.join(', ')}] by Vikram Mehta`,
    });
    showToast(
      'success',
      'Test message dispatched',
      `Preview sent to ${payload.testRecipient} via ${payload.channels.join(', ')}.`
    );
  };

  const handleSendTestFromRow = (campaign: NotificationCampaignRecord) => {
    const recipient = 'vikram.mehta@texloom.in';
    setNotifications((prev) =>
      prev.map((n) =>
        n.id === campaign.id ? { ...n, lastTestSentTo: recipient } : n
      )
    );
    if (previewCampaign?.id === campaign.id) {
      setPreviewCampaign({ ...campaign, lastTestSentTo: recipient });
    }
    handleSendTest({
      title: campaign.title,
      message: campaign.message,
      channels: campaign.channels,
      testRecipient: recipient,
    });
  };

  const handleSendNowFromPreview = (campaign: NotificationCampaignRecord) => {
    const hasUnconfigured = campaign.channels.some(
      (ch) => !CHANNEL_COMPLIANCE_LIST.find((m) => m.channel === ch)?.configured
    );
    if (hasUnconfigured) {
      showToast(
        'error',
        'Unconfigured channel blocked',
        'SMS gateway is not configured yet. Edit campaign channels before sending.'
      );
      return;
    }

    const nowTime = new Date().toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
    const sent = campaign.audience.consentedRecipients;
    const failed = sent > 10 ? Math.min(2, Math.floor(sent * 0.02)) : 0;
    const delivered = Math.max(0, sent - failed);
    const hasOpen =
      campaign.channels.includes('In-app') ||
      campaign.channels.includes('Email');

    const updated: NotificationCampaignRecord = {
      ...campaign,
      status: 'Sent',
      scheduledAt: undefined,
      scheduleLabel: `Sent Immediately · 28 Nov 2026, ${nowTime}`,
      deliverySummary: {
        sent,
        delivered,
        failed,
        opened: hasOpen ? Math.round(delivered * 0.72) : undefined,
      },
    };

    setNotifications((prev) =>
      prev.map((n) => (n.id === campaign.id ? updated : n))
    );
    recordAuditLog({
      userName: CURRENT_ADMIN_NAME,
      module: 'NOTIFICATIONS',
      activity: 'STATUS CHANGED',
      details: `Notification "${campaign.id}" ("${campaign.title}") status changed from "${campaign.status}" to "Sent" by Vikram Mehta (${sent} consented recipients)`,
    });
    showToast(
      'success',
      'Notification sent',
      `${campaign.id} dispatched to ${sent} consented clients.`
    );
  };

  const handleCancelScheduled = (campaign: NotificationCampaignRecord) => {
    const updated: NotificationCampaignRecord = {
      ...campaign,
      status: 'Draft',
      scheduledAt: undefined,
      scheduleLabel: 'Schedule Cancelled (Reverted to Draft)',
    };
    setNotifications((prev) =>
      prev.map((n) => (n.id === campaign.id ? updated : n))
    );
    recordAuditLog({
      userName: CURRENT_ADMIN_NAME,
      module: 'NOTIFICATIONS',
      activity: 'CANCELLED',
      details: `Scheduled notification "${campaign.id}" ("${campaign.title}") was cancelled and reverted from "Scheduled" to "Draft" by Vikram Mehta`,
    });
    showToast(
      'info',
      'Scheduled message cancelled',
      `${campaign.id} moved back to Draft.`
    );
  };

  const columns: TableColumn<NotificationCampaignRecord>[] = [
    {
      key: 'title',
      header: 'Campaign',
      width: '280px',
      render: (item) => (
        <div className="min-w-[230px] max-w-[300px]">
          <p
            className="font-bold text-xs text-[#100E26] truncate"
            title={item.title}
          >
            {item.title}
          </p>
         
        </div>
      ),
    },
    {
      key: 'channels',
      header: 'Channel',
      render: (item) => (
        <div className="flex flex-wrap gap-1 min-w-[130px]">
          {item.channels.map((ch) => (
            <span
              key={ch}
              className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold bg-[#F1F5F9] text-[#334155] border border-[#E2E8F0]"
            >
              {ch}
            </span>
          ))}
        </div>
      ),
    },
    {
      key: 'audience',
      header: 'Audience',
      render: (item) => (
        <div className="min-w-[165px]">
          <p className="text-xs font-semibold text-[#100E26]">
            {formatAudienceSummary(item.audience)}
          </p>
        </div>
      ),
    },
    {
      key: 'schedule',
      header: 'Schedule',
      render: (item) => (
        <div className="min-w-[160px]">
          <p className="text-xs font-medium text-[#100E26]">
            {item.scheduleLabel}
          </p>
        </div>
      ),
    },
    {
      key: 'deliverySummary',
      header: 'Delivery Summary',
      render: (item) => {
        const d = item.deliverySummary;
        if (d.sent === 0 && item.status !== 'Failed') {
          return (
            <span className="text-[11px] text-[#5A586E]">
              Awaiting dispatch
            </span>
          );
        }
        return (
          <div className="min-w-[175px] text-[11px] tabular-nums">
            <div className="flex items-center gap-2 font-semibold text-[#100E26]">
              <span>Sent: {d.sent}</span>
              <span className="text-[#047857]">Del: {d.delivered}</span>
              <span className="text-[#BE123C]">Fail: {d.failed}</span>
            </div>
          </div>
        );
      },
    },
    {
      key: 'status',
      header: 'Status',
      render: (item) => (
        <StatusBadge
          label={item.status}
          variant={getNotificationStatusVariant(item.status)}
          size="sm"
        />
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      sticky: 'right',
      render: (item) => (
        <div
          className="flex items-center justify-end gap-1"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => setPreviewCampaign(item)}
            title="Preview & delivery counters"
            aria-label={`Preview ${item.id}`}
            className="p-1.5 rounded-lg text-[#5A586E] hover:text-[#4E45D5] hover:bg-[#EEF2FF] transition-colors"
          >
            <Eye className="w-4 h-4" />
          </button>

          {(item.status === 'Draft' ||
            item.status === 'Scheduled' ||
            item.status === 'Failed') && (
            <button
              type="button"
              onClick={() => handleOpenEdit(item)}
              title="Edit draft / campaign"
              aria-label={`Edit ${item.id}`}
              className="p-1.5 rounded-lg text-[#5A586E] hover:text-[#4E45D5] hover:bg-[#EEF2FF] transition-colors"
            >
              <Edit2 className="w-4 h-4" />
            </button>
          )}

          <button
            type="button"
            onClick={() => handleSendTestFromRow(item)}
            title="Send test message"
            aria-label={`Send test for ${item.id}`}
            className="p-1.5 rounded-lg text-[#5A586E] hover:text-[#047857] hover:bg-[#ECFDF5] transition-colors"
          >
            <FlaskConical className="w-4 h-4" />
          </button>

          {item.status === 'Scheduled' && (
            <button
              type="button"
              onClick={() => handleCancelScheduled(item)}
              title="Cancel scheduled message"
              aria-label={`Cancel scheduled ${item.id}`}
              className="p-1.5 rounded-lg text-[#5A586E] hover:text-[#BE123C] hover:bg-[#FFF1F2] transition-colors"
            >
              <Ban className="w-4 h-4" />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications & Announcements"
        description="Send transactional reminders and platform-wide or segmented announcements."
        actions={
          <button
            type="button"
            onClick={handleOpenCreate}
            className="h-10 px-4 rounded-xl bg-[#4E45D5] hover:bg-[#6860EF] text-white text-xs font-semibold inline-flex items-center gap-2 shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            Create Notification
          </button>
        }
      />

      <CommonTable<NotificationCampaignRecord>
        columns={columns}
        data={filteredNotifications}
        searchValue={searchQuery}
        onSearch={setSearchQuery}
        searchPlaceholder="Search campaign title, ID, or message..."
        keyExtractor={(item) => item.id}
        onRowClick={(item) => setPreviewCampaign(item)}
        filters={
          <>
            <FilterDropdown
              label="Channel"
              placeholder="All Channels"
              options={channelOptions}
              selected={channelFilter}
              onSelect={setChannelFilter}
            />
            <FilterDropdown
              label="Audience"
              placeholder="All Audiences"
              options={audienceOptions}
              selected={audienceFilter}
              onSelect={setAudienceFilter}
            />
            <FilterDropdown
              label="Status"
              placeholder="All Statuses"
              options={statusOptions}
              selected={statusFilter}
              onSelect={setStatusFilter}
            />
          </>
        }
      />

      {isFormOpen && (
        <NotificationFormDrawer
          key={editingCampaign?.id || 'create-notification'}
          isOpen={isFormOpen}
          editingCampaign={editingCampaign}
          nextCampaignId={nextCampaignId}
          onClose={() => {
            setIsFormOpen(false);
            setEditingCampaign(null);
          }}
          onSaveCampaign={handleSaveCampaign}
          onSendTest={handleSendTest}
        />
      )}

      <NotificationPreviewDrawer
        campaign={previewCampaign}
        onClose={() => setPreviewCampaign(null)}
        onSendTest={handleSendTestFromRow}
        onSendNow={handleSendNowFromPreview}
        onCancelScheduled={handleCancelScheduled}
      />
    </div>
  );
}
