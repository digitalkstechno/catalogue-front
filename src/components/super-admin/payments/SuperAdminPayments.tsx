'use client';

import React, { useMemo, useState } from 'react';
import {
  Plus,
  Eye,
  Download,
  RotateCcw,
  Webhook,
} from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import CommonTable from '@/components/CommonTable';
import FilterDropdown from '@/components/FilterDropdown';
import StatusBadge from '@/components/StatusBadge';
import { TableColumn } from '@/types';
import { formatCurrencyINR } from '@/lib/sampleData';
import { useToast } from '@/hooks/useToast';
import {
  GATEWAY_LIST,
  INITIAL_PAYMENT_TRANSACTIONS,
  PAYMENT_METHOD_LIST,
  PaymentTransactionRecord,
  TRANSACTION_STATUS_LIST,
  canInitiateRefund,
  downloadTransactionReceipt,
  getTransactionStatusVariant,
} from '@/lib/superAdminPaymentsData';
import RecordOfflinePaymentDrawer from './RecordOfflinePaymentDrawer';
import TransactionDetailsDrawer from './TransactionDetailsDrawer';
import InitiateRefundDrawer from './InitiateRefundDrawer';
import { recordAuditLog } from '@/lib/superAdminAuditLogsData';

const CURRENT_ADMIN_NAME = 'Vikram Mehta (Super Admin)';

export default function SuperAdminPayments() {
  const { showToast } = useToast();

  const [transactions, setTransactions] = useState<PaymentTransactionRecord[]>(
    INITIAL_PAYMENT_TRANSACTIONS
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [gatewayFilter, setGatewayFilter] = useState('all');
  const [methodFilter, setMethodFilter] = useState('all');

  // Record Offline Payment Drawer
  const [isOfflineOpen, setIsOfflineOpen] = useState(false);

  // View Details / Gateway Response Drawer
  const [viewingTxn, setViewingTxn] = useState<PaymentTransactionRecord | null>(
    null
  );
  const [detailsTab, setDetailsTab] = useState<'details' | 'gateway'>('details');

  // Initiate Refund Modal
  const [refundTarget, setRefundTarget] =
    useState<PaymentTransactionRecord | null>(null);

  const nextTransactionId = useMemo(() => {
    const num = 411 + transactions.length;
    return `TXN-2026-0${num}`;
  }, [transactions.length]);

  const filteredTransactions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return transactions.filter((txn) => {
      if (statusFilter !== 'all' && txn.status !== statusFilter) return false;
      if (gatewayFilter !== 'all' && txn.gateway !== gatewayFilter) return false;
      if (methodFilter !== 'all' && txn.paymentMethod !== methodFilter)
        return false;
      if (!q) return true;
      return (
        txn.transactionId.toLowerCase().includes(q) ||
        txn.clientName.toLowerCase().includes(q) ||
        txn.clientId.toLowerCase().includes(q) ||
        txn.subscriptionId.toLowerCase().includes(q) ||
        txn.invoiceNumber.toLowerCase().includes(q) ||
        txn.gatewayRefId.toLowerCase().includes(q)
      );
    });
  }, [transactions, searchQuery, statusFilter, gatewayFilter, methodFilter]);

  const handleSaveOfflinePayment = (record: PaymentTransactionRecord) => {
    setTransactions((prev) => [record, ...prev]);
    setIsOfflineOpen(false);
    recordAuditLog({
      userName: 'Vikram Mehta',
      module: 'PAYMENT',
      activity: 'CREATED',
      details: `Offline payment "${record.transactionId}" (${record.clientName}) of ${formatCurrencyINR(
        record.amount
      )} via ${record.paymentMethod} was recorded by Vikram Mehta for ${record.subscriptionId}`,
    });
    showToast(
      'success',
      'Offline payment recorded',
      `${record.transactionId} (${formatCurrencyINR(record.amount)}) reconciled with ${record.subscriptionId}.`
    );
  };

  const handleOpenDetails = (
    txn: PaymentTransactionRecord,
    tab: 'details' | 'gateway' = 'details'
  ) => {
    setDetailsTab(tab);
    setViewingTxn(txn);
  };

  const handleDownloadReceipt = (txn: PaymentTransactionRecord) => {
    downloadTransactionReceipt(txn);
    showToast(
      'info',
      'Receipt downloaded',
      `Receipt-${txn.transactionId}.txt generated.`
    );
  };

  const handleConfirmRefund = (updated: PaymentTransactionRecord) => {
    const previous = transactions.find(
      (item) => item.transactionId === updated.transactionId
    );
    recordAuditLog({
      userName: 'Vikram Mehta',
      module: 'PAYMENT',
      activity: 'REFUNDED',
      details: `Payment "${updated.transactionId}" (${updated.clientName}) was updated by Vikram Mehta: status changed from "${
        previous?.status || 'Success'
      }" to "${updated.status}", refundedAmount changed from "${formatCurrencyINR(
        previous?.refundedAmount || 0
      )}" to "${formatCurrencyINR(updated.refundedAmount || 0)}"`,
    });
    setTransactions((prev) =>
      prev.map((item) =>
        item.transactionId === updated.transactionId ? updated : item
      )
    );
    if (viewingTxn?.transactionId === updated.transactionId) {
      setViewingTxn(updated);
    }
    showToast(
      'success',
      `Refund processed (${updated.status})`,
      `${updated.transactionId} updated for ${updated.clientName}.`
    );
  };

  const statusOptions = [
    { label: 'All Statuses', value: 'all' },
    ...TRANSACTION_STATUS_LIST.map((s) => ({ label: s, value: s })),
  ];

  const gatewayOptions = [
    { label: 'All Gateways', value: 'all' },
    ...GATEWAY_LIST.map((g) => ({ label: g, value: g })),
  ];

  const methodOptions = [
    { label: 'All Methods', value: 'all' },
    ...PAYMENT_METHOD_LIST.map((m) => ({ label: m, value: m })),
  ];

  const columns: TableColumn<PaymentTransactionRecord>[] = [
    {
      key: 'transactionId',
      header: 'Transaction ID',
      width: '155px',
      render: (txn) => (
        <div>
          <p className="font-bold text-xs text-[#100E26] font-tabular">
            {txn.transactionId}
          </p>
          <p className="text-[11px] text-[#5A586E] font-tabular">
            {txn.paymentDate}
          </p>
        </div>
      ),
    },
    {
      key: 'clientName',
      header: 'Client',
      width: '170px',
      render: (txn) => (
        <div className="max-w-[165px]">
          <p
            className="font-semibold text-xs text-[#100E26] truncate"
            title={txn.clientName}
          >
            {txn.clientName}
          </p>
        </div>
      ),
    },
    {
      key: 'subscriptionId',
      header: 'Subscription & Invoice',
      width: '155px',
      render: (txn) => (
        <div className="font-tabular">
          <p className="text-xs font-semibold text-[#4338CA]">
            {txn.subscriptionId}
          </p>
          <p className="text-[11px] text-[#5A586E]">
            {txn.invoiceNumber || 'No linked invoice'}
          </p>
        </div>
      ),
    },
    {
      key: 'gateway',
      header: 'Gateway',
      width: '170px',
      render: (txn) => (
        <span className="text-xs font-semibold text-[#100E26]">
          {txn.gateway}
        </span>
      ),
    },
    {
      key: 'paymentMethod',
      header: 'Payment Method',
      width: '140px',
      render: (txn) => (
        <span className="text-xs font-semibold text-[#100E26]">
          {txn.paymentMethod}
        </span>
      ),
    },
    {
      key: 'amount',
      header: 'Amount',
      width: '125px',
      render: (txn) => (
        <span className="font-bold text-xs text-[#100E26] font-tabular">
          {formatCurrencyINR(txn.amount)}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      width: '145px',
      render: (txn) => (
        <StatusBadge
          label={txn.status}
          variant={getTransactionStatusVariant(txn.status)}
          size="sm"
        />
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      width: '145px',
      align: 'right',
      sticky: 'right',
      render: (txn) => {
        const refundCheck = canInitiateRefund(txn);

        return (
          <div
            className="inline-flex items-center justify-end gap-1"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => handleOpenDetails(txn, 'details')}
              title="View transaction details"
              aria-label={`View transaction ${txn.transactionId}`}
              className="p-1.5 rounded-lg text-[#5A586E] hover:text-[#100E26] hover:bg-[#F7F7FB] transition-colors"
            >
              <Eye className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => handleOpenDetails(txn, 'gateway')}
              title="View gateway response"
              aria-label={`View gateway response for ${txn.transactionId}`}
              className="p-1.5 rounded-lg text-[#5A586E] hover:text-[#4E45D5] hover:bg-[#EEF2FF] transition-colors"
            >
              <Webhook className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => handleDownloadReceipt(txn)}
              title="Download receipt"
              aria-label={`Download receipt for ${txn.transactionId}`}
              className="p-1.5 rounded-lg text-[#5A586E] hover:text-[#047857] hover:bg-[#ECFDF5] transition-colors"
            >
              <Download className="w-4 h-4" />
            </button>

            <button
              type="button"
              disabled={!refundCheck.allowed}
              onClick={() => setRefundTarget(txn)}
              title={
                refundCheck.allowed
                  ? 'Initiate refund'
                  : refundCheck.reason || 'Refund unavailable'
              }
              aria-label={`Initiate refund for ${txn.transactionId}`}
              className={`p-1.5 rounded-lg transition-colors ${
                refundCheck.allowed
                  ? 'text-[#BE123C] hover:bg-[#FFF1F2]'
                  : 'text-[#CBD5E1] cursor-not-allowed'
              }`}
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Payments & Transactions"
        description="Monitor online and manually recorded payments and reconcile them with subscriptions."
        actions={
          <button
            type="button"
            onClick={() => setIsOfflineOpen(true)}
            className="h-10 px-4 rounded-xl bg-[#4E45D5] hover:bg-[#6860EF] text-white text-xs font-semibold inline-flex items-center gap-2 shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            Record Offline Payment
          </button>
        }
      />

      <CommonTable<PaymentTransactionRecord>
        columns={columns}
        data={filteredTransactions}
        searchValue={searchQuery}
        onSearch={setSearchQuery}
        searchPlaceholder="Search transaction ID, client, subscription, invoice, or ref..."
        keyExtractor={(item) => item.transactionId}
        onRowClick={(item) => handleOpenDetails(item, 'details')}
        filters={
          <>
            <FilterDropdown
              label="Gateway"
              options={gatewayOptions}
              selected={gatewayFilter}
              onSelect={setGatewayFilter}
            />
            <FilterDropdown
              label="Method"
              options={methodOptions}
              selected={methodFilter}
              onSelect={setMethodFilter}
            />
            <FilterDropdown
              label="Status"
              options={statusOptions}
              selected={statusFilter}
              onSelect={setStatusFilter}
            />
          </>
        }
      />

      <RecordOfflinePaymentDrawer
        isOpen={isOfflineOpen}
        onClose={() => setIsOfflineOpen(false)}
        nextTransactionId={nextTransactionId}
        currentAdminName={CURRENT_ADMIN_NAME}
        onSave={handleSaveOfflinePayment}
      />

      <TransactionDetailsDrawer
        key={`${viewingTxn?.transactionId ?? 'none'}-${detailsTab}`}
        transaction={viewingTxn}
        initialTab={detailsTab}
        onClose={() => setViewingTxn(null)}
        onDownloadReceipt={handleDownloadReceipt}
        onInitiateRefund={(txn) => setRefundTarget(txn)}
      />

      <InitiateRefundDrawer
        key={refundTarget?.transactionId ?? 'none'}
        isOpen={Boolean(refundTarget)}
        transaction={refundTarget}
        currentAdminName={CURRENT_ADMIN_NAME}
        onClose={() => setRefundTarget(null)}
        onConfirmRefund={handleConfirmRefund}
      />
    </div>
  );
}
