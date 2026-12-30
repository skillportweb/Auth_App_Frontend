
import { useEffect, useState } from "react";
import {
  X,
  User,
  Mail,
  Phone,
  Package,
  CreditCard,
  Wallet,
  Receipt,
  Activity,
  RefreshCw,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ArrowUpRight,
  ShieldCheck,
  Clock,
} from "lucide-react";

import {
  formatRefundCurrency,
  formatRefundDate,
  getRefundStatusLabel,
  type RefundRequest,
  type RefundPaymentMethod,
  type RefundStatus,
} from "@/model/RefundData";

interface RefundDetailsModalProps {
  refund: RefundRequest;
  onClose: () => void;
  onApprove: (refundId: string) => void;
  onReject: (refundId: string, reason: string) => void;
  onStartProcessing: (
    refundId: string,
    method: RefundPaymentMethod,
    destination: string
  ) => void;
  onSimulateGateway: (
    refundId: string,
    result: "SUCCESS" | "FAILED",
    failureReason: string
  ) => void;
  onRetry: (refundId: string) => void;
}

const normalizePaymentMethod = (
  method: string
): RefundPaymentMethod | undefined => {
  const value = method.toUpperCase().replaceAll(" ", "_");

  const methods: Record<string, RefundPaymentMethod> = {
    UPI: "UPI",
    CREDIT_CARD: "CREDIT_CARD",
    DEBIT_CARD: "DEBIT_CARD",
    NET_BANKING: "NET_BANKING",
    WALLET: "WALLET",
    COD: "COD",
  };

  return methods[value];
};

const getPaymentMethodLabel = (method?: string) => {
  if (!method) return "Not available";

  const labels: Record<string, string> = {
    UPI: "UPI",
    CREDIT_CARD: "Credit Card",
    "Credit Card": "Credit Card",
    DEBIT_CARD: "Debit Card",
    "Debit Card": "Debit Card",
    NET_BANKING: "Net Banking",
    "Net Banking": "Net Banking",
    WALLET: "Wallet",
    COD: "Cash on Delivery",
  };

  return labels[method] ?? method.replaceAll("_", " ");
};

const getStatusStyle = (status: RefundStatus) => {
  const styles: Record<RefundStatus, string> = {
    PENDING: "bg-amber-500/10 text-amber-600 border-amber-500/20",
    APPROVED: "bg-blue-500/10 text-blue-500 border-blue-500/20",
    PROCESSING: "bg-purple-500/10 text-purple-500 border-purple-500/20",
    COMPLETED: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
    REJECTED: "bg-red-500/10 text-red-500 border-red-500/20",
    FAILED: "bg-gray-500/10 text-gray-500 border-gray-500/20",
  };

  return styles[status];
};

function StatusBadge({ status }: { status: RefundStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[10px] font-semibold ${getStatusStyle(
        status
      )}`}
    >
      {getRefundStatusLabel(status)}
    </span>
  );
}

function DetailItem({
  label,
  value,
}: {
  label: string;
  value?: string | number;
}) {
  return (
    <div>
      <p className="text-[10px] text-gray-500">{label}</p>
      <p className="mt-1 break-all text-[11px] font-medium text-gray-900 dark:text-white">
        {value ?? "Not available"}
      </p>
    </div>
  );
}

export default function RefundDetailsModal({
  refund,
  onClose,
  onApprove,
  onReject,
  onStartProcessing,
  onSimulateGateway,
  onRetry,
}: RefundDetailsModalProps) {
  const [rejectionReason, setRejectionReason] = useState("");
  const [mockGatewayResult, setMockGatewayResult] =
    useState<"SUCCESS" | "FAILED">("SUCCESS");
  const [failureReason, setFailureReason] = useState(
    "Mock gateway rejected the refund request."
  );

  useEffect(() => {
    setRejectionReason("");
    setMockGatewayResult("SUCCESS");
    setFailureReason("Mock gateway rejected the refund request.");
  }, [refund.id]);

  const refundMethod =
    refund.refundMethod ??
    normalizePaymentMethod(refund.paymentMethod);

  const refundDestination = refund.refundDestination?.trim() ?? "";

  const isCod = refundMethod === "COD";
  const hasOriginalPaymentDetails =
    Boolean(refund.originalTransactionId) &&
    Boolean(refundDestination) &&
    Boolean(refundMethod) &&
    !isCod;

  const handleStartProcessing = () => {
    if (!hasOriginalPaymentDetails || !refundMethod) return;

    onStartProcessing(
      refund.id,
      refundMethod,
      refundDestination
    );
  };

  const handleReject = () => {
    if (!rejectionReason.trim()) return;
    onReject(refund.id, rejectionReason.trim());
  };

  const handleGatewayResponse = () => {
    if (
      mockGatewayResult === "FAILED" &&
      !failureReason.trim()
    ) {
      return;
    }

    onSimulateGateway(
      refund.id,
      mockGatewayResult,
      failureReason.trim()
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl border border-gray-200 bg-white shadow-2xl dark:border-[#292e39] dark:bg-[#0d1017]">
        {/* HEADER */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-white px-4 py-3 dark:border-[#292e39] dark:bg-[#0d1017]">
          <div>
            <h2 className="text-[15px] font-bold text-gray-900 dark:text-white">
              Refund Details
            </h2>
            <p className="mt-1 text-[10px] text-gray-500">
              {refund.id}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-red-500 dark:hover:bg-[#20242d]"
          >
            <X size={17} />
          </button>
        </div>

        <div className="space-y-4 p-4">
          {/* SUMMARY */}
          <div className="rounded-xl border border-orange-500/20 bg-orange-500/5 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[10px] text-gray-500">
                  Refund Amount
                </p>
                <h3 className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">
                  {formatRefundCurrency(refund.refundAmount)}
                </h3>
              </div>
              <StatusBadge status={refund.status} />
            </div>

            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              <DetailItem label="Refund ID" value={refund.id} />
              <DetailItem label="Return ID" value={refund.returnId} />
              <DetailItem label="Order ID" value={refund.orderId} />
            </div>
          </div>

          {/* CUSTOMER */}
          <div className="rounded-xl border border-gray-200 p-3 dark:border-[#292e39]">
            <h3 className="mb-3 flex items-center gap-2 text-[12px] font-semibold text-gray-900 dark:text-white">
              <User size={15} className="text-orange-500" />
              Customer Information
            </h3>

            <div className="grid gap-3 sm:grid-cols-2">
              <DetailItem label="Customer Name" value={refund.customer} />

              <div>
                <p className="text-[10px] text-gray-500">Email</p>
                <p className="mt-1 flex items-center gap-1.5 break-all text-[11px] text-gray-900 dark:text-white">
                  <Mail size={12} />
                  {refund.email}
                </p>
              </div>

              <div>
                <p className="text-[10px] text-gray-500">Phone</p>
                <p className="mt-1 flex items-center gap-1.5 text-[11px] text-gray-900 dark:text-white">
                  <Phone size={12} />
                  {refund.phone}
                </p>
              </div>

              <DetailItem label="Customer ID" value={refund.customerId} />
            </div>
          </div>

          {/* ORDER */}
          <div className="rounded-xl border border-gray-200 p-3 dark:border-[#292e39]">
            <h3 className="mb-3 flex items-center gap-2 text-[12px] font-semibold text-gray-900 dark:text-white">
              <Package size={15} className="text-orange-500" />
              Order Information
            </h3>

            <div className="grid gap-3 sm:grid-cols-2">
              <DetailItem label="Product" value={refund.product} />
              <DetailItem label="Product ID" value={refund.productId} />
              <DetailItem label="SKU" value={refund.sku} />
              <DetailItem label="Quantity" value={refund.quantity} />
              <DetailItem
                label="Order Amount"
                value={formatRefundCurrency(refund.orderAmount)}
              />
              <DetailItem
                label="Refund Amount"
                value={formatRefundCurrency(refund.refundAmount)}
              />
              <DetailItem
                label="Request Date"
                value={formatRefundDate(refund.requestDate)}
              />
            </div>
          </div>

          {/* ORIGINAL PAYMENT */}
          <div className="rounded-xl border border-gray-200 p-3 dark:border-[#292e39]">
            <h3 className="mb-3 flex items-center gap-2 text-[12px] font-semibold text-gray-900 dark:text-white">
              <CreditCard size={15} className="text-orange-500" />
              Original Payment Information
            </h3>

            <div className="grid gap-3 sm:grid-cols-2">
              <DetailItem
                label="Payment Method"
                value={getPaymentMethodLabel(refund.paymentMethod)}
              />
              <DetailItem
                label="Payment Status"
                value={refund.paymentStatus}
              />
              <DetailItem
                label="Original Transaction ID"
                value={refund.originalTransactionId}
              />
              <DetailItem
                label="Refund Destination"
                value={refundDestination || "Not available"}
              />
            </div>

            <div className="mt-3 rounded-lg border border-blue-500/20 bg-blue-500/5 p-3">
              <p className="flex items-center gap-2 text-[10px] font-semibold text-blue-500">
                <ShieldCheck size={14} />
                Refund to original payment method
              </p>

              <p className="mt-1 text-[10px] leading-5 text-gray-500">
                The refund will use the original payment method and
                saved payment destination. Admin cannot change the
                refund method for prepaid orders.
              </p>
            </div>

            {isCod && (
              <div className="mt-3 rounded-lg border border-amber-500/20 bg-amber-500/5 p-3">
                <p className="text-[11px] font-semibold text-amber-600">
                  COD refund requires customer payout details.
                </p>
                <p className="mt-1 text-[10px] leading-5 text-gray-500">
                  Cash on Delivery has no original digital payment
                  source. A verified customer UPI or bank destination
                  must be collected before processing.
                </p>
              </div>
            )}

            {!isCod && !hasOriginalPaymentDetails && (
              <div className="mt-3 flex items-start gap-2 rounded-lg border border-red-500/20 bg-red-500/5 p-3">
                <AlertCircle size={14} className="mt-0.5 text-red-500" />
                <p className="text-[10px] leading-5 text-red-500">
                  Original payment details are incomplete. Refund
                  processing is disabled until the saved payment
                  destination and original transaction ID are available.
                </p>
              </div>
            )}
          </div>

          {/* REASONS */}
          {refund.rejectionReason && (
            <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-3">
              <p className="text-[11px] font-semibold text-red-500">
                Rejection Reason
              </p>
              <p className="mt-2 text-[11px] text-gray-600 dark:text-gray-300">
                {refund.rejectionReason}
              </p>
            </div>
          )}

          {refund.failureReason && (
            <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-3">
              <p className="text-[11px] font-semibold text-red-500">
                Failure Reason
              </p>
              <p className="mt-2 text-[11px] text-gray-600 dark:text-gray-300">
                {refund.failureReason}
              </p>
            </div>
          )}

          {/* ACTIONS */}
          <div className="rounded-xl border border-gray-200 p-3 dark:border-[#292e39]">
            <h3 className="mb-3 flex items-center gap-2 text-[12px] font-semibold text-gray-900 dark:text-white">
              <Activity size={15} className="text-orange-500" />
              Refund Actions
            </h3>

            {/* PENDING */}
            {refund.status === "PENDING" && (
              <div className="space-y-3">
                <textarea
                  rows={2}
                  value={rejectionReason}
                  onChange={(event) =>
                    setRejectionReason(event.target.value)
                  }
                  placeholder="Enter rejection reason..."
                  className="w-full resize-y rounded-lg border border-gray-200 bg-gray-50 p-3 text-[11px] text-gray-900 outline-none focus:border-orange-500 dark:border-[#292e39] dark:bg-[#08090b] dark:text-white"
                />

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onApprove(refund.id)}
                    className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-[10px] font-semibold text-white hover:bg-emerald-700"
                  >
                    <CheckCircle2 size={13} />
                    Approve Refund
                  </button>

                  <button
                    type="button"
                    disabled={!rejectionReason.trim()}
                    onClick={handleReject}
                    className="flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-2 text-[10px] font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                  >
                    <XCircle size={13} />
                    Reject Refund
                  </button>
                </div>
              </div>
            )}

            {/* APPROVED */}
            {refund.status === "APPROVED" && (
              <div className="space-y-3">
                <div className="rounded-lg border border-blue-500/20 bg-blue-500/5 p-3">
                  <p className="text-[11px] font-semibold text-blue-500">
                    Refund approved and ready for processing.
                  </p>

                  <p className="mt-2 text-[10px] text-gray-500">
                    Method: {getPaymentMethodLabel(refundMethod)}
                  </p>

                  <p className="mt-1 break-all text-[10px] text-gray-500">
                    Destination: {refundDestination || "Not available"}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={!hasOriginalPaymentDetails}
                  onClick={handleStartProcessing}
                  className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-[10px] font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <RefreshCw size={13} />
                  Process Mock Refund
                </button>
              </div>
            )}

            {/* PROCESSING */}
            {refund.status === "PROCESSING" && (
              <div className="space-y-3">
                <div className="rounded-lg border border-purple-500/20 bg-purple-500/5 p-3">
                  <p className="flex items-center gap-2 text-[11px] font-medium text-purple-500">
                    <RefreshCw size={14} />
                    Mock gateway transaction initiated.
                  </p>
                  <p className="mt-2 text-[10px] text-gray-500">
                    Select a simulated gateway response.
                  </p>
                </div>

                <select
                  value={mockGatewayResult}
                  onChange={(event) =>
                    setMockGatewayResult(
                      event.target.value as "SUCCESS" | "FAILED"
                    )
                  }
                  className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50 px-3 text-[11px] text-gray-900 dark:border-[#292e39] dark:bg-[#08090b] dark:text-white"
                >
                  <option value="SUCCESS">
                    Success - Refund transferred
                  </option>
                  <option value="FAILED">
                    Failed - Gateway rejected
                  </option>
                </select>

                {mockGatewayResult === "FAILED" && (
                  <input
                    value={failureReason}
                    onChange={(event) =>
                      setFailureReason(event.target.value)
                    }
                    placeholder="Enter mock gateway failure reason"
                    className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50 px-3 text-[11px] text-gray-900 dark:border-[#292e39] dark:bg-[#08090b] dark:text-white"
                  />
                )}

                <button
                  type="button"
                  disabled={
                    mockGatewayResult === "FAILED" &&
                    !failureReason.trim()
                  }
                  onClick={handleGatewayResponse}
                  className="flex items-center gap-1.5 rounded-lg bg-purple-600 px-3 py-2 text-[10px] font-semibold text-white hover:bg-purple-700 disabled:opacity-50"
                >
                  <ArrowUpRight size={13} />
                  Simulate Gateway Response
                </button>
              </div>
            )}

            {/* FAILED */}
            {refund.status === "FAILED" && (
              <div className="space-y-3">
                <div className="rounded-lg border border-red-500/20 bg-red-500/5 p-3">
                  <p className="flex items-center gap-2 text-[11px] font-semibold text-red-500">
                    <AlertCircle size={14} />
                    Refund transaction failed.
                  </p>
                  <p className="mt-1 text-[10px] text-gray-500">
                    You can retry using the same original payment method.
                  </p>
                </div>

                <button
                  type="button"
                  disabled={!hasOriginalPaymentDetails}
                  onClick={() => onRetry(refund.id)}
                  className="flex items-center gap-1.5 rounded-lg bg-orange-600 px-3 py-2 text-[10px] font-semibold text-white hover:bg-orange-700 disabled:opacity-50"
                >
                  <RefreshCw size={13} />
                  Retry Refund
                </button>
              </div>
            )}

            {/* COMPLETED */}
            {refund.status === "COMPLETED" && (
              <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-3">
                <p className="flex items-center gap-2 text-[11px] font-medium text-emerald-600">
                  <CheckCircle2 size={15} />
                  Refund successfully completed.
                </p>
                <p className="mt-2 text-[10px] text-gray-500">
                  Completed on {formatRefundDate(refund.completedAt)}
                </p>
              </div>
            )}

            {/* REJECTED */}
            {refund.status === "REJECTED" && (
              <p className="flex items-center gap-2 text-[11px] font-medium text-red-500">
                <XCircle size={15} />
                This refund request has been rejected.
              </p>
            )}
          </div>

          {/* TRANSACTIONS */}
          <div className="rounded-xl border border-gray-200 p-3 dark:border-[#292e39]">
            <h3 className="mb-3 flex items-center gap-2 text-[12px] font-semibold text-gray-900 dark:text-white">
              <Receipt size={15} className="text-orange-500" />
              Refund Transactions
            </h3>

            {!refund.transactions?.length ? (
              <p className="text-[10px] text-gray-500">
                No refund transactions available.
              </p>
            ) : (
              <div className="space-y-3">
                {[...refund.transactions].reverse().map((transaction) => (
                  <div
                    key={transaction.id}
                    className="rounded-lg border border-gray-200 p-3 dark:border-[#292e39]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-[11px] font-semibold text-gray-900 dark:text-white">
                        Attempt #{transaction.attemptNumber}
                      </p>

                      <span
                        className={`rounded-full px-2 py-1 text-[9px] font-semibold ${
                          transaction.status === "SUCCESS"
                            ? "bg-emerald-500/10 text-emerald-500"
                            : transaction.status === "FAILED"
                              ? "bg-red-500/10 text-red-500"
                              : "bg-blue-500/10 text-blue-500"
                        }`}
                      >
                        {transaction.status}
                      </span>
                    </div>

                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      <DetailItem
                        label="Gateway"
                        value={transaction.gatewayName}
                      />
                      <DetailItem
                        label="Payment Method"
                        value={getPaymentMethodLabel(
                          transaction.paymentMethod
                        )}
                      />
                      <DetailItem
                        label="Transaction ID"
                        value={transaction.transactionId}
                      />
                      <DetailItem
                        label="Gateway Refund ID"
                        value={transaction.gatewayRefundId}
                      />
                      <DetailItem
                        label="Amount"
                        value={formatRefundCurrency(transaction.amount)}
                      />
                      <DetailItem
                        label="Initiated At"
                        value={formatRefundDate(transaction.initiatedAt)}
                      />
                    </div>

                    {transaction.responseMessage && (
                      <p className="mt-3 text-[10px] text-gray-500">
                        {transaction.responseMessage}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* TIMELINE */}
          <div className="rounded-xl border border-gray-200 p-3 dark:border-[#292e39]">
            <h3 className="mb-3 flex items-center gap-2 text-[12px] font-semibold text-gray-900 dark:text-white">
              <Clock size={15} className="text-orange-500" />
              Refund Timeline
            </h3>

            {refund.timeline?.length ? (
              <div className="space-y-3">
                {[...refund.timeline].reverse().map((event) => (
                  <div key={event.id} className="flex gap-3">
                    <div className="mt-1 h-2 w-2 shrink-0 rounded-full bg-orange-500" />

                    <div>
                      <p className="text-[11px] font-semibold text-gray-900 dark:text-white">
                        {getRefundStatusLabel(event.status)}
                      </p>
                      <p className="mt-1 text-[10px] leading-5 text-gray-500">
                        {event.description}
                      </p>
                      <p className="mt-1 text-[9px] text-gray-400">
                        {formatRefundDate(event.createdAt)} · {event.createdBy}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[10px] text-gray-500">
                No timeline available.
              </p>
            )}
          </div>
        </div>

        {/* FOOTER */}
        <div className="flex justify-end border-t border-gray-200 px-4 py-3 dark:border-[#292e39]">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-gray-200 px-4 py-2 text-[10px] font-semibold text-gray-600 transition hover:border-orange-500 hover:text-orange-500 dark:border-[#303644] dark:text-gray-300"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
