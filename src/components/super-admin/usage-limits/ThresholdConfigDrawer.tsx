'use client';

import React, { useState } from 'react';
import { Sliders } from 'lucide-react';
import CommonDrawer from '@/components/CommonDrawer';
import { InputField, SearchableSelect } from '@/components/FormControls';
import {
  CatalogueCountingMode,
  UsagePeriodPolicy,
  UsageThresholdConfig,
} from '@/lib/superAdminUsageLimitsData';

interface ThresholdConfigDrawerProps {
  isOpen: boolean;
  config: UsageThresholdConfig;
  onClose: () => void;
  onSaveConfig: (nextConfig: UsageThresholdConfig) => void;
}

export default function ThresholdConfigDrawer({
  isOpen,
  config,
  onClose,
  onSaveConfig,
}: ThresholdConfigDrawerProps) {
  const [warningThreshold, setWarningThreshold] = useState(
    String(config.warningThresholdPercent)
  );
  const [criticalThreshold, setCriticalThreshold] = useState(
    String(config.criticalThresholdPercent)
  );
  const [usagePeriodPolicy, setUsagePeriodPolicy] = useState<UsagePeriodPolicy>(
    config.usagePeriodPolicy
  );
  const [catalogueCountingMode, setCatalogueCountingMode] =
    useState<CatalogueCountingMode>(config.catalogueCountingMode);
  const [cacheTtlMinutes, setCacheTtlMinutes] = useState(
    String(config.cacheTtlMinutes)
  );
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSave = () => {
    const warnNum = Number(warningThreshold);
    const critNum = Number(criticalThreshold);
    const ttlNum = Number(cacheTtlMinutes);

    const nextErrors: Record<string, string> = {};
    if (isNaN(warnNum) || warnNum <= 0 || warnNum >= 100) {
      nextErrors.warning = 'Warning threshold must be between 1% and 99%.';
    }
    if (isNaN(critNum) || critNum <= warnNum || critNum > 200) {
      nextErrors.critical = 'Critical threshold must be greater than warning threshold (up to 200%).';
    }
    if (isNaN(ttlNum) || ttlNum < 1 || ttlNum > 60) {
      nextErrors.ttl = 'Cache TTL must be between 1 and 60 minutes.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onSaveConfig({
      warningThresholdPercent: warnNum,
      criticalThresholdPercent: critNum,
      usagePeriodPolicy,
      catalogueCountingMode,
      cacheTtlMinutes: ttlNum,
    });
    setErrors({});
    onClose();
  };

  return (
    <CommonDrawer
      isOpen={isOpen}
      onClose={onClose}
      title="Configurable Thresholds & Usage Rules"
      description="Define Near Limit / Exceeded warning thresholds, catalogue draft rules, usage period policy, and cache TTL."
      width="xl"
      footerActions={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleSave}
            className="h-10 px-4 rounded-lg bg-[#4E45D5] hover:bg-[#6860EF] text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-xs transition-colors"
          >
            <Sliders className="w-3.5 h-3.5" />
            Save Threshold Rules
          </button>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InputField
            label="Warning Threshold (%)"
            required
            type="number"
            min="1"
            max="99"
            value={warningThreshold}
            onChange={(e) => {
              setWarningThreshold(e.target.value);
              if (errors.warning) setErrors((p) => ({ ...p, warning: '' }));
            }}
            helperText="Marks tenant as Near Limit (default 80%)"
            error={errors.warning}
          />
          <InputField
            label="Critical / Exceeded (%)"
            required
            type="number"
            min="2"
            max="200"
            value={criticalThreshold}
            onChange={(e) => {
              setCriticalThreshold(e.target.value);
              if (errors.critical) setErrors((p) => ({ ...p, critical: '' }));
            }}
            helperText="Marks tenant as Exceeded (default 100%)"
            error={errors.critical}
          />
        </div>

        <SearchableSelect
          label="Usage Period Policy"
          required
          value={usagePeriodPolicy}
          onChange={(val) => setUsagePeriodPolicy(val as UsagePeriodPolicy)}
          helperText="Calendar month vs subscription anniversary; decide platform-wide."
          options={[
            {
              label: 'Calendar Month (1st – End of Month)',
              value: 'calendar_month',
            },
            {
              label: 'Subscription Anniversary Cycle',
              value: 'subscription_anniversary',
            },
          ]}
        />

        <SearchableSelect
          label="Catalogue Quota Counting Rule"
          required
          value={catalogueCountingMode}
          onChange={(val) =>
            setCatalogueCountingMode(val as CatalogueCountingMode)
          }
          helperText="Defines whether draft swatch-books count toward plan limits."
          options={[
            {
              label: 'Published + Draft Counted',
              value: 'published_and_draft',
            },
            {
              label: 'Published Only (Drafts Excluded)',
              value: 'published_only',
            },
          ]}
        />

        <InputField
          label="Server-Side Snapshot Cache TTL (Minutes)"
          required
          type="number"
          min="1"
          max="60"
          value={cacheTtlMinutes}
          onChange={(e) => {
            setCacheTtlMinutes(e.target.value);
            if (errors.ttl) setErrors((p) => ({ ...p, ttl: '' }));
          }}
          helperText="Controls how long cached server-side usage aggregations remain valid."
          error={errors.ttl}
        />
      </div>
    </CommonDrawer>
  );
}
