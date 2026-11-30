'use client';

import React from 'react';
import Link from 'next/link';
import { Clock, ExternalLink, ShieldCheck } from 'lucide-react';
import CommonDrawer from '@/components/CommonDrawer';
import StatusBadge from '@/components/StatusBadge';
import { ConfigurationHistoryEntry } from '@/lib/superAdminSettingsData';

interface ConfigurationHistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  history: ConfigurationHistoryEntry[];
}

export default function ConfigurationHistoryDrawer({
  isOpen,
  onClose,
  history,
}: ConfigurationHistoryDrawerProps) {
  return (
    <CommonDrawer
      isOpen={isOpen}
      onClose={onClose}
      title="Platform Configuration History"
      description="Chronological audit trail of saved settings changes, rotated provider secrets, and gateway connectivity checks."
      width="xl"
      footerActions={
        <div className="flex items-center justify-between gap-3 w-full">
          <Link
            href="/super-admin/audit-logs"
            onClick={onClose}
            className="text-xs font-semibold text-[#4E45D5] hover:text-[#6860EF] inline-flex items-center gap-1.5"
          >
            Open System Audit Logs
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="h-10 px-4 rounded-lg border border-[#E2E1EC] bg-white hover:bg-[#F7F6FA] text-xs font-semibold text-[#100E26] transition-colors"
          >
            Close
          </button>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="p-3.5 rounded-xl bg-[#F7F7FB] border border-[#E2E1EC] flex items-start gap-2.5 text-xs text-[#5A586E]">
          <ShieldCheck className="w-4 h-4 text-[#4E45D5] shrink-0 mt-0.5" />
          <span>
            Secret credentials (API keys, webhook signing tokens, SMTP passwords) are stored in the server vault and are never written in plaintext to configuration history.
          </span>
        </div>

        <div className="space-y-3">
          {history.map((entry) => (
            <div
              key={entry.id}
              className="p-4 rounded-xl border border-[#E2E1EC] bg-white space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2 flex-wrap">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold text-[#100E26]">
                      {entry.section}
                    </span>
                    <StatusBadge
                      label={entry.actionType}
                      variant={
                        entry.actionType === 'Provider Tested' ? 'blue' : 'green'
                      }
                      size="sm"
                    />
                  </div>
                  <p className="text-xs text-[#334155]">{entry.summary}</p>
                </div>

                <div className="text-right text-[11px] text-[#5A586E] shrink-0">
                  <div className="inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {entry.timestamp}
                  </div>
                  <p className="font-medium text-[#100E26] mt-0.5">
                    {entry.performedBy}
                  </p>
                </div>
              </div>

              {entry.changes.length > 0 && (
                <ul className="space-y-1 pt-2 border-t border-[#F1F5F9]">
                  {entry.changes.map((chg, idx) => (
                    <li
                      key={idx}
                      className="text-[11px] text-[#5A586E] font-mono bg-[#F7F7FB] px-2.5 py-1 rounded-md"
                    >
                      {chg}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </div>
    </CommonDrawer>
  );
}
