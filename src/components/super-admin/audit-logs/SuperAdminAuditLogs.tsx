'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { History, RefreshCw } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import CommonTable from '@/components/CommonTable';
import FilterDropdown from '@/components/FilterDropdown';
import { FilterOption, TableColumn } from '@/types';
import {
  AUDIT_LOG_EVENT,
  AuditLogEntry,
  INITIAL_AUDIT_LOGS,
  getActivityBadgeClasses,
  readAuditLogs,
} from '@/lib/superAdminAuditLogsData';

export default function SuperAdminAuditLogs() {
  const [logs, setLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);
  const [searchQuery, setSearchQuery] = useState('');
  const [moduleFilter, setModuleFilter] = useState('all');
  const [userFilter, setUserFilter] = useState('all');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const syncLogs = useCallback(() => {
    setLogs(readAuditLogs());
  }, []);

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      syncLogs();
    });

    const handleAuditEvent = () => {
      syncLogs();
    };

    const handleStorageEvent = (e: StorageEvent) => {
      if (!e.key || e.key === 'texloom_audit_logs_v1') {
        syncLogs();
      }
    };

    window.addEventListener(AUDIT_LOG_EVENT, handleAuditEvent);
    window.addEventListener('storage', handleStorageEvent);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener(AUDIT_LOG_EVENT, handleAuditEvent);
      window.removeEventListener('storage', handleStorageEvent);
    };
  }, [syncLogs]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    syncLogs();
    window.setTimeout(() => setIsRefreshing(false), 350);
  };

  const moduleOptions: FilterOption[] = useMemo(() => {
    const uniqueModules = Array.from(new Set(logs.map((l) => l.module))).sort();
    return [
      { label: 'All Modules', value: 'all' },
      ...uniqueModules.map((mod) => ({ label: mod, value: mod })),
    ];
  }, [logs]);

  const userOptions: FilterOption[] = useMemo(() => {
    const uniqueUsers = Array.from(new Set(logs.map((l) => l.userName))).sort();
    return [
      { label: 'All Users', value: 'all' },
      ...uniqueUsers.map((name) => ({ label: name, value: name })),
    ];
  }, [logs]);

  const filteredLogs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return logs.filter((entry) => {
      if (moduleFilter !== 'all' && entry.module !== moduleFilter) return false;
      if (userFilter !== 'all' && entry.userName !== userFilter) return false;
      if (!q) return true;
      return (
        entry.userName.toLowerCase().includes(q) ||
        entry.userEmail.toLowerCase().includes(q) ||
        entry.module.toLowerCase().includes(q) ||
        entry.activity.toLowerCase().includes(q) ||
        entry.details.toLowerCase().includes(q) ||
        entry.dateLabel.toLowerCase().includes(q)
      );
    });
  }, [logs, moduleFilter, userFilter, searchQuery]);

  const columns: TableColumn<AuditLogEntry>[] = [
    {
      key: 'user',
      header: 'USER',
      render: (entry) => (
        <div className="flex items-center gap-3 min-w-[210px]">
          <div className="w-8 h-8 rounded-full bg-[#EEF2FF] text-[#4E45D5] border border-[#E0E7FF] flex items-center justify-center text-[11px] font-bold shrink-0">
            {entry.userInitials}
          </div>
          <div className="min-w-0">
            <div className="text-[13px] font-semibold text-[#100E26] truncate">
              {entry.userName}
            </div>
            <div className="text-[11px] text-[#5A586E] truncate">
              {entry.userEmail}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'module',
      header: 'MODULE',
      render: (entry) => (
        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wide uppercase bg-[#F1F5F9] text-[#334155] border border-[#E2E8F0] whitespace-nowrap">
          {entry.module}
        </span>
      ),
    },
    {
      key: 'activity',
      header: 'ACTIVITY',
      render: (entry) => (
        <span
          className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wide uppercase border whitespace-nowrap ${getActivityBadgeClasses(
            entry.activity
          )}`}
        >
          {entry.activity}
        </span>
      ),
    },
    {
      key: 'details',
      header: 'DETAILS',
      render: (entry) => (
        <p className="text-[12.5px] leading-relaxed text-[#334155] min-w-[280px] max-w-[620px] break-words">
          {entry.details}
        </p>
      ),
    },
    {
      key: 'time',
      header: 'TIME',
      align: 'right',
      render: (entry) => (
        <div className="text-right whitespace-nowrap">
          <div className="text-[12px] font-semibold text-[#100E26] tabular-nums">
            {entry.dateLabel}
          </div>
          <div className="text-[11px] text-[#5A586E] tabular-nums">
            {entry.timeLabel}
          </div>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Audit Logs"
        description="Track all activities and changes across the system"
        
      />

      <CommonTable<AuditLogEntry>
        columns={columns}
        data={filteredLogs}
        searchValue={searchQuery}
        onSearch={setSearchQuery}
        searchPlaceholder="Search user, module, activity, or details..."
        keyExtractor={(item) => item.id}
        pageSize={10}
        filters={
          <>
            <FilterDropdown
              label="Module"
              placeholder="All Modules"
              options={moduleOptions}
              selected={moduleFilter}
              onSelect={setModuleFilter}
            />
            <FilterDropdown
              label="User"
              placeholder="All Users"
              options={userOptions}
              selected={userFilter}
              onSelect={setUserFilter}
            />
            <button
              type="button"
              onClick={handleRefresh}
              title="Refresh audit logs"
              aria-label="Refresh audit logs"
              className="h-9 w-9 rounded-lg border border-[#E2E1EC] bg-white hover:bg-[#F7F6FA] text-[#5A586E] hover:text-[#100E26] flex items-center justify-center transition-colors"
            >
              <RefreshCw
                className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-[#4E45D5]' : ''}`}
              />
            </button>
          </>
        }
      />
    </div>
  );
}
