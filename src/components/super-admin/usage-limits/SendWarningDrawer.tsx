'use client';

import React, { useState } from 'react';
import { BellRing } from 'lucide-react';
import CommonDrawer from '@/components/CommonDrawer';
import { TextareaField, SearchableSelect } from '@/components/FormControls';
import {
  TenantUsageRecord,
  UsageThresholdConfig,
  computeLimitStatus,
  getPeakUsagePercent,
} from '@/lib/superAdminUsageLimitsData';

interface SendWarningDrawerProps {
  record: TenantUsageRecord | null;
  config: UsageThresholdConfig;
  onClose: () => void;
  onSubmitWarning: (
    tenantId: string,
    payload: { severity: string; channels: string[]; message: string }
  ) => void;
}

export default function SendWarningDrawer({
  record,
  config,
  onClose,
  onSubmitWarning,
}: SendWarningDrawerProps) {
  const [severity, setSeverity] = useState('Near Limit Advisory');
  const [channels, setChannels] = useState<string[]>(['Email', 'WhatsApp']);
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (!record) return null;

  const peak = getPeakUsagePercent(record, config);
  const status = computeLimitStatus(record, config);

  const toggleChannel = (ch: string) => {
    setChannels((prev) =>
      prev.includes(ch) ? prev.filter((item) => item !== ch) : [...prev, ch]
    );
    if (errors.channels) {
      setErrors((prev) => ({ ...prev, channels: '' }));
    }
  };

  const handleSave = () => {
    const nextErrors: Record<string, string> = {};
    if (channels.length === 0) {
      nextErrors.channels = 'Select at least one notification channel.';
    }
    if (!message.trim()) {
      nextErrors.message = 'Warning message is required.';
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onSubmitWarning(record.tenantId, {
      severity,
      channels,
      message: message.trim(),
    });
    setMessage('');
    setErrors({});
    onClose();
  };

  return (
    <CommonDrawer
      isOpen={Boolean(record)}
      onClose={onClose}
      title={`Send Limit Warning — ${record.tenantName}`}
      description={`${record.planName} · Current Peak Usage: ${peak}% (${status})`}
      width="xl"
      footerActions={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleSave}
            className="h-10 px-4 rounded-lg bg-[#D97706] hover:bg-[#B45309] text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-xs transition-colors"
          >
            <BellRing className="w-3.5 h-3.5" />
            Send Warning
          </button>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="p-3.5 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-xs text-[#92400E] space-y-1">
          <p className="font-bold">
            Active Thresholds: Warning at {config.warningThresholdPercent}% · Critical at {config.criticalThresholdPercent}%
          </p>
          <p>
            Recipient: {record.ownerName} ({record.tenantName}) · Previous alerts sent: {record.warningsSentCount}
          </p>
        </div>

        <SearchableSelect
          label="Warning Severity"
          required
          value={severity}
          onChange={setSeverity}
          placeholder="Select warning severity"
          options={[
            { label: 'Near Limit Advisory (>= Warning Threshold)', value: 'Near Limit Advisory' },
            { label: 'Quota Exceeded Notice (>= Critical Threshold)', value: 'Quota Exceeded Notice' },
            { label: 'Upgrade Recommendation', value: 'Upgrade Recommendation' },
          ]}
        />

        <div>
          <label className="block text-xs font-semibold text-[#100E26] mb-1.5">
            Delivery Channels <span className="text-[#E11D48]">*</span>
          </label>
          <div className="flex flex-wrap gap-2">
            {['Email', 'WhatsApp', 'In-App Banner'].map((ch) => {
              const active = channels.includes(ch);
              return (
                <button
                  key={ch}
                  type="button"
                  onClick={() => toggleChannel(ch)}
                  className={`h-9 px-3 rounded-lg border text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[#EEF2FF] border-[#4E45D5] text-[#4E45D5]'
                      : errors.channels
                      ? 'bg-white border-[#E11D48] text-[#5A586E]'
                      : 'bg-white border-[#E2E1EC] text-[#5A586E] hover:bg-[#F7F6FA]'
                  }`}
                >
                  {ch}
                </button>
              );
            })}
          </div>
          {errors.channels && (
            <p className="text-[11px] font-medium text-[#E11D48] mt-1">
              {errors.channels}
            </p>
          )}
        </div>

        <TextareaField
          label="Warning Message"
          required
          rows={4}
          value={message}
          onChange={(e) => {
            setMessage(e.target.value);
            if (errors.message) {
              setErrors((prev) => ({ ...prev, message: '' }));
            }
          }}
          placeholder={`e.g. Hi ${record.ownerName}, your ${record.planName} quota has reached ${peak}%. Please upgrade or clean up unused drafts.`}
          error={errors.message}
        />
      </div>
    </CommonDrawer>
  );
}
