'use client';

import React from 'react';
import { Check, Minus } from 'lucide-react';
import CommonDrawer from '@/components/CommonDrawer';
import StatusBadge from '@/components/StatusBadge';
import {
  FEATURE_ACCESS_ITEMS,
  SubscriptionPlan,
  formatLimitValue,
} from '@/lib/superAdminPlansData';
import { formatCurrencyINR } from '@/lib/sampleData';

interface PreviewPricingCardModalProps {
  plan: SubscriptionPlan | null;
  onClose: () => void;
}

export default function PreviewPricingCardModal({
  plan,
  onClose,
}: PreviewPricingCardModalProps) {
  const gstAmount = plan ? Math.round((plan.basePrice * plan.gstRate) / 100) : 0;
  const totalWithGst = plan ? plan.basePrice + gstAmount : 0;

  return (
    <CommonDrawer
      isOpen={Boolean(plan)}
      onClose={onClose}
      title="Pricing Card Preview"
      description={
        plan
          ? `Client-facing pricing card snapshot (${plan.planCode})`
          : 'Client-facing pricing card snapshot'
      }
      cancelText="Close"
      width="md"
    >
      {plan && (
        <div className="space-y-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h4 className="text-xl font-extrabold text-[#100E26]">{plan.planName}</h4>
              {plan.shortDescription && (
                <p className="text-xs text-[#5A586E] mt-1">{plan.shortDescription}</p>
              )}
            </div>
            <div className="flex flex-col items-end gap-1 shrink-0">
              <StatusBadge
                variant={
                  plan.planStatus === 'Active'
                    ? 'green'
                    : plan.planStatus === 'Draft'
                    ? 'amber'
                    : 'slate'
                }
                label={plan.planStatus}
                showDot
              />
              <span className="text-[10px] font-medium text-[#5A586E]">
                {plan.planVisibility ? 'Visible on Pricing' : 'Hidden'}
              </span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#F7F7FB] border border-[#E2E1EC]">
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-extrabold text-[#100E26] font-tabular">
                {formatCurrencyINR(plan.basePrice)}
              </span>
              <span className="text-xs text-[#5A586E]">/ {plan.billingPeriod}</span>
            </div>
            <div className="text-[11px] text-[#5A586E] mt-1 font-tabular">
              + {plan.gstRate}% GST ({formatCurrencyINR(gstAmount)}) ={' '}
              <span className="font-semibold text-[#100E26]">
                {formatCurrencyINR(totalWithGst)}
              </span>{' '}
              total
              {plan.trialDays > 0 ? ` • ${plan.trialDays}-day free trial` : ''}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="p-3 rounded-xl border border-[#E2E1EC]">
              <span className="text-[11px] text-[#5A586E] block">Tenant Users</span>
              <span className="font-bold text-[#100E26] font-tabular">
                {formatLimitValue(plan.maxTenantUsers)}
              </span>
            </div>
            <div className="p-3 rounded-xl border border-[#E2E1EC]">
              <span className="text-[11px] text-[#5A586E] block">Products / Categories</span>
              <span className="font-bold text-[#100E26] font-tabular">
                {formatLimitValue(plan.maxProducts)} / {formatLimitValue(plan.maxCategories)}
              </span>
            </div>
            <div className="p-3 rounded-xl border border-[#E2E1EC]">
              <span className="text-[11px] text-[#5A586E] block">Catalogues / Storage</span>
              <span className="font-bold text-[#100E26] font-tabular">
                {formatLimitValue(plan.maxCatalogues)} • {plan.storageLimit} {plan.storageUnit}
              </span>
            </div>
            <div className="p-3 rounded-xl border border-[#E2E1EC]">
              <span className="text-[11px] text-[#5A586E] block">Monthly Orders/Inquiries</span>
              <span className="font-bold text-[#100E26] font-tabular">
                {formatLimitValue(plan.monthlyOrdersInquiries)}
              </span>
            </div>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-[#E2E1EC]">
            <div className="text-xs font-bold text-[#100E26]">Feature Access</div>
            <div className="grid grid-cols-2 gap-2">
              {FEATURE_ACCESS_ITEMS.map((item) => {
                const enabled = plan.featureAccess[item.key];
                return (
                  <div
                    key={item.key}
                    className={`flex items-center gap-1.5 text-xs ${
                      enabled ? 'text-[#100E26]' : 'text-[#9493A8] line-through'
                    }`}
                  >
                    {enabled ? (
                      <Check className="w-3.5 h-3.5 text-[#059669] shrink-0" />
                    ) : (
                      <Minus className="w-3.5 h-3.5 text-[#CBD5E1] shrink-0" />
                    )}
                    <span>{item.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </CommonDrawer>
  );
}
