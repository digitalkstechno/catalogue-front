'use client';

import React from 'react';
import { Check, Minus } from 'lucide-react';
import CommonDrawer from '@/components/CommonDrawer';
import {
  FEATURE_ACCESS_ITEMS,
  SubscriptionPlan,
  formatLimitValue,
} from '@/lib/superAdminPlansData';
import { formatCurrencyINR } from '@/lib/sampleData';

interface ComparePlansModalProps {
  isOpen: boolean;
  onClose: () => void;
  plans: SubscriptionPlan[];
}

export default function ComparePlansModal({
  isOpen,
  onClose,
  plans,
}: ComparePlansModalProps) {
  return (
    <CommonDrawer
      isOpen={isOpen}
      onClose={onClose}
      title="Compare Plan Features"
      description="Side-by-side comparison of limits, pricing, and feature access across packages."
      cancelText="Close"
      width="2xl"
    >
      <div className="overflow-x-auto border border-[#E2E1EC] rounded-xl">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#F7F7FB] border-b border-[#E2E1EC]">
              <th className="py-3 px-4 text-xs font-bold text-[#5A586E] uppercase w-52">
                Attribute / Feature
              </th>
              {plans.map((p) => (
                <th key={p.id} className="py-3 px-4 text-center border-l border-[#E2E1EC]">
                  <div className="text-sm font-bold text-[#100E26]">{p.planName}</div>
                  <div className="text-[11px] font-medium text-[#5A586E] font-tabular">
                    {formatCurrencyINR(p.basePrice)} / {p.billingPeriod}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E1EC] text-xs">
            <tr>
              <td className="py-2.5 px-4 font-semibold text-[#100E26]">GST Rate / Trial Days</td>
              {plans.map((p) => (
                <td key={p.id} className="py-2.5 px-4 text-center border-l border-[#E2E1EC] font-tabular">
                  {p.gstRate}% • {p.trialDays}d trial
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-2.5 px-4 font-semibold text-[#100E26]">Max Tenant Users</td>
              {plans.map((p) => (
                <td key={p.id} className="py-2.5 px-4 text-center border-l border-[#E2E1EC] font-tabular">
                  {formatLimitValue(p.maxTenantUsers)}
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-2.5 px-4 font-semibold text-[#100E26]">Max Products</td>
              {plans.map((p) => (
                <td key={p.id} className="py-2.5 px-4 text-center border-l border-[#E2E1EC] font-tabular">
                  {formatLimitValue(p.maxProducts)}
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-2.5 px-4 font-semibold text-[#100E26]">Max Categories</td>
              {plans.map((p) => (
                <td key={p.id} className="py-2.5 px-4 text-center border-l border-[#E2E1EC] font-tabular">
                  {formatLimitValue(p.maxCategories)}
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-2.5 px-4 font-semibold text-[#100E26]">Max Catalogues</td>
              {plans.map((p) => (
                <td key={p.id} className="py-2.5 px-4 text-center border-l border-[#E2E1EC] font-tabular">
                  {formatLimitValue(p.maxCatalogues)}
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-2.5 px-4 font-semibold text-[#100E26]">Storage Limit</td>
              {plans.map((p) => (
                <td key={p.id} className="py-2.5 px-4 text-center border-l border-[#E2E1EC] font-tabular">
                  {p.storageLimit} {p.storageUnit}
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-2.5 px-4 font-semibold text-[#100E26]">Monthly Orders / Inquiries</td>
              {plans.map((p) => (
                <td key={p.id} className="py-2.5 px-4 text-center border-l border-[#E2E1EC] font-tabular">
                  {formatLimitValue(p.monthlyOrdersInquiries)}
                </td>
              ))}
            </tr>
            {FEATURE_ACCESS_ITEMS.map((feat) => (
              <tr key={feat.key} className="bg-[#F7F7FB]/40">
                <td className="py-2.5 px-4 font-medium text-[#100E26]">{feat.label}</td>
                {plans.map((p) => (
                  <td key={p.id} className="py-2.5 px-4 text-center border-l border-[#E2E1EC]">
                    {p.featureAccess[feat.key] ? (
                      <Check className="w-4 h-4 text-[#059669] mx-auto" />
                    ) : (
                      <Minus className="w-4 h-4 text-[#CBD5E1] mx-auto" />
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </CommonDrawer>
  );
}
