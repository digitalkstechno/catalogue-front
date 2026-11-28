'use client';

import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  change?: string;
  changeType?: 'positive' | 'negative' | 'neutral';
  caption?: string;
  icon?: React.ReactNode;
  iconBg?: string;
  className?: string;
}

export default function StatCard({
  title,
  value,
  change,
  changeType = 'positive',
  icon,
  iconBg = 'bg-[#EEF2FF] text-[#4E45D5]',
  className = '',
}: StatCardProps) {
  return (
    <div
      className={`bg-white border border-[#E2E1EC] rounded-xl p-5 shadow-[0_1px_3px_rgba(16,14,38,0.05)] transition-shadow hover:shadow-md ${className}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#5A586E]">
            {title}
          </p>
          <div className="mt-2 text-2xl lg:text-[28px] font-bold text-[#100E26] font-tabular tracking-tight leading-none">
            {value}
          </div>
        </div>

        {icon && (
          <div
            className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}
          >
            {icon}
          </div>
        )}
      </div>
    </div>
  )
}
