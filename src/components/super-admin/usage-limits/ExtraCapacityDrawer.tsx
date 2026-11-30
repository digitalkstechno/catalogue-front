'use client';

import React, { useState } from 'react';
import { ShieldPlus } from 'lucide-react';
import CommonDrawer from '@/components/CommonDrawer';
import { InputField, TextareaField } from '@/components/FormControls';
import {
  TenantUsageRecord,
  TemporaryCapacityBoost,
} from '@/lib/superAdminUsageLimitsData';

interface ExtraCapacityDrawerProps {
  record: TenantUsageRecord | null;
  onClose: () => void;
  onApproveBoost: (
    tenantId: string,
    boost: Omit<TemporaryCapacityBoost, 'id' | 'approvedBy' | 'approvedAt'>
  ) => void;
}

export default function ExtraCapacityDrawer({
  record,
  onClose,
  onApproveBoost,
}: ExtraCapacityDrawerProps) {
  const [extraUsers, setExtraUsers] = useState('0');
  const [extraProducts, setExtraProducts] = useState('250');
  const [extraCategories, setExtraCategories] = useState('0');
  const [extraCatalogues, setExtraCatalogues] = useState('5');
  const [extraStorageGb, setExtraStorageGb] = useState('2');
  const [extraOrdersInquiries, setExtraOrdersInquiries] = useState('100');
  const [validUntil, setValidUntil] = useState('2026-12-15');
  const [reason, setReason] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (!record) return null;

  const handleSave = () => {
    const nums = {
      extraUsers: Math.max(0, Number(extraUsers) || 0),
      extraProducts: Math.max(0, Number(extraProducts) || 0),
      extraCategories: Math.max(0, Number(extraCategories) || 0),
      extraCatalogues: Math.max(0, Number(extraCatalogues) || 0),
      extraStorageGb: Math.max(0, Number(extraStorageGb) || 0),
      extraOrdersInquiries: Math.max(0, Number(extraOrdersInquiries) || 0),
    };

    const nextErrors: Record<string, string> = {};
    const totalAdded = Object.values(nums).reduce((acc, v) => acc + v, 0);
    if (totalAdded <= 0) {
      nextErrors.quota = 'Specify at least one non-zero extra capacity allowance.';
    }
    if (!validUntil.trim()) {
      nextErrors.validUntil = 'Expiry date is required for temporary capacity.';
    }
    if (!reason.trim()) {
      nextErrors.reason = 'Approval reason is required for audit compliance.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onApproveBoost(record.tenantId, {
      ...nums,
      validUntil,
      reason: reason.trim(),
    });
    setReason('');
    setErrors({});
    onClose();
  };

  return (
    <CommonDrawer
      isOpen={Boolean(record)}
      onClose={onClose}
      title={`Approve Temporary Extra Capacity — ${record.tenantName}`}
      description={`Plan: ${record.planName} · Grant time-bound quota headroom without changing base billing tier.`}
      width="xl"
      footerActions={
        <div className="flex items-center gap-2">
         
          <button
            type="button"
            onClick={handleSave}
            className="h-10 px-4 rounded-lg bg-[#4E45D5] hover:bg-[#6860EF] text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-xs transition-colors"
          >
            <ShieldPlus className="w-3.5 h-3.5" />
            Approve Extra Capacity
          </button>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InputField
            label="Extra Users (+)"
            type="number"
            min="0"
            value={extraUsers}
            onChange={(e) => {
              setExtraUsers(e.target.value);
              if (errors.quota) setErrors((prev) => ({ ...prev, quota: '' }));
            }}
            helperText={`Current base limit: ${record.usersAllowed}`}
          />
          <InputField
            label="Extra Products (+)"
            type="number"
            min="0"
            value={extraProducts}
            onChange={(e) => {
              setExtraProducts(e.target.value);
              if (errors.quota) setErrors((prev) => ({ ...prev, quota: '' }));
            }}
            helperText={`Current base limit: ${record.productsAllowed}`}
          />
          <InputField
            label="Extra Categories (+)"
            type="number"
            min="0"
            value={extraCategories}
            onChange={(e) => {
              setExtraCategories(e.target.value);
              if (errors.quota) setErrors((prev) => ({ ...prev, quota: '' }));
            }}
            helperText={`Current base limit: ${record.categoriesAllowed}`}
          />
          <InputField
            label="Extra Catalogues (+)"
            type="number"
            min="0"
            value={extraCatalogues}
            onChange={(e) => {
              setExtraCatalogues(e.target.value);
              if (errors.quota) setErrors((prev) => ({ ...prev, quota: '' }));
            }}
            helperText={`Current base limit: ${record.cataloguesAllowed}`}
          />
          <InputField
            label="Extra Storage (+ GB)"
            type="number"
            min="0"
            step="0.5"
            value={extraStorageGb}
            onChange={(e) => {
              setExtraStorageGb(e.target.value);
              if (errors.quota) setErrors((prev) => ({ ...prev, quota: '' }));
            }}
            helperText={`Current base limit: ${record.storageAllowedGb} GB`}
          />
          <InputField
            label="Extra Orders / Inquiries (+)"
            type="number"
            min="0"
            value={extraOrdersInquiries}
            onChange={(e) => {
              setExtraOrdersInquiries(e.target.value);
              if (errors.quota) setErrors((prev) => ({ ...prev, quota: '' }));
            }}
            helperText={`Current monthly limit: ${record.ordersInquiriesAllowed}`}
          />
        </div>

        {errors.quota && (
          <p className="text-xs font-medium text-[#E11D48]">{errors.quota}</p>
        )}

        <InputField
          label="Valid Until Date"
          required
          type="date"
          value={validUntil}
          onChange={(e) => {
            setValidUntil(e.target.value);
            if (errors.validUntil) {
              setErrors((prev) => ({ ...prev, validUntil: '' }));
            }
          }}
          error={errors.validUntil}
        />

        <TextareaField
          label="Approval Reason / Business Context"
          required
          rows={3}
          value={reason}
          onChange={(e) => {
            setReason(e.target.value);
            if (errors.reason) {
              setErrors((prev) => ({ ...prev, reason: '' }));
            }
          }}
          placeholder="e.g. Temporary holiday collection upload buffer approved for 15 days."
          error={errors.reason}
        />
      </div>
    </CommonDrawer>
  );
}
