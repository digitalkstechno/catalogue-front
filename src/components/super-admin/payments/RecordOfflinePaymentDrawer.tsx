'use client';

import React, { useMemo, useState } from 'react';
import { Lock, ShieldCheck, Upload, FileCheck2, Info, AlertCircle } from 'lucide-react';
import CommonDrawer from '@/components/CommonDrawer';
import {
  InputField,
  SearchableSelect,
  TextareaField,
} from '@/components/FormControls';
import {
  INITIAL_SUBSCRIPTIONS,
  TENANT_LOOKUP_LIST,
} from '@/lib/superAdminSubscriptionsData';
import {
  GATEWAY_LIST,
  OFFLINE_PAYMENT_METHODS,
  PaymentGateway,
  PaymentMethodType,
  PaymentTransactionRecord,
  TRANSACTION_STATUS_LIST,
  TransactionStatus,
  calculateTaxFromGrossInr,
} from '@/lib/superAdminPaymentsData';
import { formatCurrencyINR } from '@/lib/sampleData';

interface RecordOfflinePaymentDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  nextTransactionId: string;
  currentAdminName: string;
  onSave: (record: PaymentTransactionRecord) => void;
}

export default function RecordOfflinePaymentDrawer({
  isOpen,
  onClose,
  nextTransactionId,
  currentAdminName,
  onSave,
}: RecordOfflinePaymentDrawerProps) {
  const [clientId, setClientId] = useState('');
  const [subscriptionId, setSubscriptionId] = useState('');
  const [gateway, setGateway] = useState<PaymentGateway | ''>('');
  const [gatewayRefId, setGatewayRefId] = useState('');
  const [amountStr, setAmountStr] = useState('');
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethodType | ''>('');
  const [status, setStatus] = useState<TransactionStatus | ''>('');
  const [failureOrRefundReason, setFailureOrRefundReason] = useState('');
  const [proofFileName, setProofFileName] = useState('');
  const [approvalCode, setApprovalCode] = useState('');
  const [approvalNote, setApprovalNote] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const systemTimestamp = useMemo(
    () => new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC',
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [isOpen]
  );

  const selectedTenant = useMemo(
    () => TENANT_LOOKUP_LIST.find((t) => t.id === clientId),
    [clientId]
  );

  const tenantSubscriptions = useMemo(() => {
    if (!clientId) return INITIAL_SUBSCRIPTIONS;
    const matches = INITIAL_SUBSCRIPTIONS.filter((s) => s.clientId === clientId);
    return matches.length > 0 ? matches : INITIAL_SUBSCRIPTIONS;
  }, [clientId]);

  const selectedSub = useMemo(
    () => INITIAL_SUBSCRIPTIONS.find((s) => s.id === subscriptionId),
    [subscriptionId]
  );

  const linkedInvoiceNumber = selectedSub?.invoices[0]?.invoiceId ?? '';
  const grossAmount = Number(amountStr) || 0;
  const taxAmount = useMemo(
    () => calculateTaxFromGrossInr(grossAmount),
    [grossAmount]
  );

  const needsConditionalReason =
    status === 'Failed' ||
    status === 'Refunded' ||
    status === 'Partially Refunded';

  const clearError = (key: string) => {
    if (errors[key]) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[key];
        return copy;
      });
    }
  };

  const resetForm = () => {
    setClientId('');
    setSubscriptionId('');
    setGateway('');
    setGatewayRefId('');
    setAmountStr('');
    setPaymentMethod('');
    setStatus('');
    setFailureOrRefundReason('');
    setProofFileName('');
    setApprovalCode('');
    setApprovalNote('');
    setErrors({});
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleTenantChange = (nextClientId: string) => {
    setClientId(nextClientId);
    clearError('clientId');
    const matchingSub = INITIAL_SUBSCRIPTIONS.find(
      (s) => s.clientId === nextClientId
    );
    if (matchingSub) {
      setSubscriptionId(matchingSub.id);
      setAmountStr(String(matchingSub.grandTotal));
      clearError('subscriptionId');
      clearError('amount');
    } else {
      setSubscriptionId('');
    }
  };

  const handleSubscriptionChange = (nextSubId: string) => {
    setSubscriptionId(nextSubId);
    clearError('subscriptionId');
    const sub = INITIAL_SUBSCRIPTIONS.find((s) => s.id === nextSubId);
    if (sub) {
      if (!clientId) {
        setClientId(sub.clientId);
        clearError('clientId');
      }
      setAmountStr(String(sub.grandTotal));
      clearError('amount');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setProofFileName(file.name);
      clearError('proofFileName');
    }
  };

  const handleSave = () => {
    const nextErrors: Record<string, string> = {};

    if (!clientId) nextErrors.clientId = 'Client is required.';
    if (!subscriptionId) nextErrors.subscriptionId = 'Subscription ID is required.';
    if (!amountStr || grossAmount <= 0)
      nextErrors.amount = 'Amount is required.';
    if (!gatewayRefId.trim())
      nextErrors.gatewayRefId = 'Payment / UTR Reference is required.';
    if (!status) nextErrors.status = 'Status is required.';
    if (!proofFileName)
      nextErrors.proofFileName = 'Payment Proof is required.';
    if (!approvalCode.trim())
      nextErrors.approvalCode = 'Approval Reference Code is required.';
    if (!approvalNote.trim())
      nextErrors.approvalNote = 'Approval Verification Note is required.';
    if (needsConditionalReason && !failureOrRefundReason.trim()) {
      nextErrors.failureOrRefundReason = 'Failure / Refund Reason is required.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const typedStatus = status as TransactionStatus;
    const typedGateway: PaymentGateway = gateway || 'Manual / Offline Bank';
    const typedMethod: PaymentMethodType = paymentMethod || 'Bank Transfer';
    const tenant = selectedTenant!;
    const newRecord: PaymentTransactionRecord = {
      transactionId: nextTransactionId,
      clientId: tenant.id,
      clientName: tenant.name,
      clientCity: tenant.city,
      subscriptionId,
      invoiceNumber: linkedInvoiceNumber || 'INV-2026-MANUAL',
      gateway: typedGateway,
      gatewayRefId: gatewayRefId.trim(),
      amount: grossAmount,
      taxAmount,
      refundedAmount:
        typedStatus === 'Refunded' ? grossAmount : 0,
      paymentMethod: typedMethod,
      paymentDate: systemTimestamp,
      status: typedStatus,
      failureOrRefundReason: needsConditionalReason
        ? failureOrRefundReason.trim()
        : '',
      isOfflineManual: true,
      offlineProof: {
        proofFileName,
        proofReference: gatewayRefId.trim(),
        approvedBy: currentAdminName,
        approvalCode: approvalCode.trim(),
        approvalNote: approvalNote.trim(),
      },
      gatewayResponse: {
        webhookVerified: false,
        sourceOfTruth: 'Admin Offline Approval',
        eventType: 'offline.payment_recorded',
        webhookId: `manual_${Date.now()}`,
        receivedAt: systemTimestamp,
        responseCode: typedStatus === 'Success' ? 'MANUAL_APPROVED' : `MANUAL_${typedStatus.toUpperCase()}`,
        responseMessage: approvalNote.trim(),
        maskedInstrumentLabel: `${typedMethod} (${gatewayRefId.trim()})`,
        rawSanitizedPayload: {
          mode: 'offline_manual_approval',
          utr_or_ref: gatewayRefId.trim(),
          amount_inr: grossAmount,
          tax_inr: taxAmount,
          proof_file: proofFileName,
          approved_by: currentAdminName,
          approval_code: approvalCode.trim(),
        },
      },
    };

    onSave(newRecord);
    resetForm();
  };

  return (
    <CommonDrawer
      isOpen={isOpen}
      onClose={handleClose}
      title="Record Offline Payment"
      description="Reconcile a bank transfer, cash, or manual payment with verified proof receipt and admin approval."
      width="xl"
      onSave={handleSave}
      saveText="Record Approved Payment"
    >
      <div className="space-y-6">
        {/* Security & Webhook Source-of-Truth Notice */}
        <div className="bg-[#EEF2FF]/70 border border-[#C7D2FE] rounded-xl p-3 flex items-start gap-2.5 text-xs text-[#100E26]">
          <Info className="w-4 h-4 text-[#4338CA] shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>Security & Source of Truth:</strong> Online payment statuses
            rely solely on verified gateway webhooks. Offline payments require proof
            attachment and approval.{' '}
            <strong>Never store full card numbers, CVV, or payment credentials.</strong>
          </p>
        </div>

        {/* Linked Records */}
        <section className="space-y-4">
          <h3 className="text-sm font-bold text-[#100E26]">
            Transaction & Linked Subscription
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputField
              label="Transaction ID"
              required
              readOnly
              value={nextTransactionId}
              helperText="Auto-generated internal ID"
              prefixIcon={<Lock className="w-3.5 h-3.5" />}
            />

            <InputField
              label="Payment Date (System)"
              readOnly
              value={systemTimestamp}
              helperText="Verified system timestamp"
            />

            <SearchableSelect
              label="Client (Tenant Lookup)"
              required
              placeholder="Search payer tenant..."
              value={clientId}
              onChange={handleTenantChange}
              options={TENANT_LOOKUP_LIST.map((t) => ({
                value: t.id,
                label: t.name,
                sublabel: `${t.id} · ${t.city}`,
              }))}
              error={errors.clientId}
            />

            <SearchableSelect
              label="Subscription ID (Linked Record)"
              required
              placeholder="Select linked subscription..."
              value={subscriptionId}
              onChange={handleSubscriptionChange}
              options={tenantSubscriptions.map((s) => ({
                value: s.id,
                label: s.id,
                sublabel: `${s.clientName} · ${s.planName} (${formatCurrencyINR(s.grandTotal)})`,
              }))}
              error={errors.subscriptionId}
            />

            <InputField
              label="Invoice Number (Read-only / Linked)"
              readOnly
              value={linkedInvoiceNumber || 'Will link or issue upon save'}
              helperText="Related invoice from selected subscription"
            />

            <SearchableSelect
              label="Gateway"
              placeholder="Select gateway..."
              value={gateway}
              onChange={(val) => setGateway(val as PaymentGateway)}
              options={GATEWAY_LIST}
            />
          </div>
        </section>

        {/* Amount, Tax, Method & Status */}
        <section className="space-y-4 pt-4 border-t border-[#E2E1EC]">
          <h3 className="text-sm font-bold text-[#100E26]">
            Amount & Payment Instrument
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputField
              label="Amount (Gross INR ₹)"
              type="number"
              min={1}
              required
              placeholder="e.g. 17696"
              value={amountStr}
              onChange={(e) => {
                setAmountStr(e.target.value);
                clearError('amount');
              }}
              helperText="Gross amount payable/received"
              error={errors.amount}
            />

            <InputField
              label="Tax Amount (System 18% GST Component)"
              readOnly
              value={formatCurrencyINR(taxAmount)}
              helperText="Calculated automatically from gross amount"
            />

            <SearchableSelect
              label="Payment Method"
              placeholder="Select payment method..."
              value={paymentMethod}
              onChange={(val) => setPaymentMethod(val as PaymentMethodType)}
              options={OFFLINE_PAYMENT_METHODS}
              helperText="Reference / UTR only — no card PAN or CVV stored"
            />

            <InputField
              label="Gateway Order / Payment ID / UTR Ref"
              required
              placeholder="e.g. NEFT_HDFC_99124 or CASH-SLIP-22"
              value={gatewayRefId}
              onChange={(e) => {
                setGatewayRefId(e.target.value);
                clearError('gatewayRefId');
              }}
              error={errors.gatewayRefId}
            />

            <SearchableSelect
              label="Status"
              placeholder="Select status..."
              required
              value={status}
              onChange={(val) => {
                setStatus(val as TransactionStatus);
                clearError('status');
                clearError('failureOrRefundReason');
              }}
              options={TRANSACTION_STATUS_LIST}
              error={errors.status}
            />
          </div>

          {needsConditionalReason && (
            <TextareaField
              label="Failure / Refund Reason"
              required
              rows={2}
              placeholder="Mandatory reason and gateway response when Failed or Refunded..."
              value={failureOrRefundReason}
              onChange={(e) => {
                setFailureOrRefundReason(e.target.value);
                clearError('failureOrRefundReason');
              }}
              error={errors.failureOrRefundReason}
            />
          )}
        </section>

        {/* Proof Upload & Approval Audit */}
        <section className="space-y-4 pt-4 border-t border-[#E2E1EC]">
          <h3 className="text-sm font-bold text-[#100E26]">
            Offline Proof & Super Admin Approval
          </h3>

          <div>
            <label className="block text-xs font-semibold text-[#100E26] mb-1.5">
              Payment Proof Receipt / Bank Advice{' '}
              <span className="text-[#E11D48]">*</span>
            </label>
            <label
              className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl border cursor-pointer transition-colors ${
                errors.proofFileName
                  ? 'border-[#E11D48] ring-1 ring-[#E11D48] bg-white'
                  : proofFileName
                  ? 'border-dashed border-[#A7F3D0] bg-[#ECFDF5]/60'
                  : 'border-dashed border-[#CBD5E1] bg-[#F7F7FB] hover:border-[#4E45D5]'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                {proofFileName ? (
                  <FileCheck2 className="w-4 h-4 text-[#047857] shrink-0" />
                ) : (
                  <Upload className="w-4 h-4 text-[#4E45D5] shrink-0" />
                )}
                <span className="text-xs font-medium text-[#100E26] truncate">
                  {proofFileName || 'Upload bank NEFT slip, UTR PDF, or signed cash receipt'}
                </span>
              </div>
              <span className="text-xs font-semibold text-[#4E45D5] shrink-0">
                {proofFileName ? 'Replace' : 'Browse'}
              </span>
              <input
                type="file"
                accept=".pdf,.png,.jpg,.jpeg,.webp"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>
            {errors.proofFileName && (
              <p className="text-[11px] text-[#E11D48] mt-1 flex items-center gap-1 font-medium">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{errors.proofFileName}</span>
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputField
              label="Approved By"
              readOnly
              value={currentAdminName}
              prefixIcon={<ShieldCheck className="w-3.5 h-3.5" />}
            />

            <InputField
              label="Approval Reference Code"
              required
              placeholder="e.g. FIN-OFFLINE-2026-44"
              value={approvalCode}
              onChange={(e) => {
                setApprovalCode(e.target.value);
                clearError('approvalCode');
              }}
              error={errors.approvalCode}
            />
          </div>

          <TextareaField
            label="Approval Verification Note"
            required
            rows={2}
            placeholder="Record bank statement match date, deposit branch, or verification remarks..."
            value={approvalNote}
            onChange={(e) => {
              setApprovalNote(e.target.value);
              clearError('approvalNote');
            }}
            error={errors.approvalNote}
          />
        </section>
      </div>
    </CommonDrawer>
  );
}
