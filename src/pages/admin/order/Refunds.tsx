
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Eye,
  Filter,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  Wallet,
  X,
} from "lucide-react";

import RefundDetailsModal from "./RefundDetailsModal";

import {
  REFUNDS_STORAGE_KEY,
  initialRefunds,
  formatRefundCurrency,
  formatRefundDate,
  getRefundStatusLabel,
  type RefundRequest,
  type RefundPaymentMethod,
  type RefundStatus,
  type RefundTransaction,
  type RefundTimeline,
} from "@/model/RefundData";

type MessageType = "success" | "error";

interface StatCardProps {
  title: string;
  value: string;
  subtitle: string;
  icon: React.ElementType;
  iconColor: string;
}

const createId = (prefix: string) =>
  `${prefix}-${Date.now()}-${Math.floor(Math.random() * 10000)}`;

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

function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  iconColor,
}: StatCardProps) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-[#20242d] dark:bg-[#0d1017]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-medium text-gray-500">
            {title}
          </p>
          <h3 className="mt-2 text-xl font-bold text-gray-900 dark:text-white">
            {value}
          </h3>
          <p className="mt-1 text-[10px] text-gray-500">
            {subtitle}
          </p>
        </div>

        <div className={`rounded-lg p-2.5 ${iconColor}`}>
          <Icon size={17} />
        </div>
      </div>
    </div>
  );
}

const createTimeline = (
  status: RefundStatus,
  description: string,
  createdBy = "Admin"
): RefundTimeline => ({
  id: createId("RT"),
  status,
  description,
  createdAt: new Date().toISOString(),
  createdBy,
});

function readStoredRefunds(): RefundRequest[] {
  try {
    const stored = localStorage.getItem(REFUNDS_STORAGE_KEY);

    if (!stored) return initialRefunds;

    const parsed = JSON.parse(stored);

    if (!Array.isArray(parsed)) return initialRefunds;

    return parsed as RefundRequest[];
  } catch {
    return initialRefunds;
  }
}

export default function Refunds() {
  const [refunds, setRefunds] = useState<RefundRequest[]>(readStoredRefunds);

  const [selectedRefund, setSelectedRefund] =
    useState<RefundRequest | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<"All" | RefundStatus>("All");

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] =
    useState<MessageType>("success");

  /* =====================================================
     PERSIST DATA
  ===================================================== */

  useEffect(() => {
    localStorage.setItem(
      REFUNDS_STORAGE_KEY,
      JSON.stringify(refunds)
    );
  }, [refunds]);

  /* =====================================================
     SYNC SELECTED REFUND
  ===================================================== */

  useEffect(() => {
    if (!selectedRefund) return;

    const latest = refunds.find(
      (item) => item.id === selectedRefund.id
    );

    if (latest) {
      setSelectedRefund(latest);
    } else {
      setSelectedRefund(null);
    }
  }, [refunds]);

  /* =====================================================
     MESSAGE
  ===================================================== */

  const showMessage = (
    text: string,
    type: MessageType = "success"
  ) => {
    setMessage(text);
    setMessageType(type);
  };

  /* =====================================================
     UPDATE REFUND
  ===================================================== */

  const updateRefund = (
    refundId: string,
    newStatus: RefundStatus,
    description: string,
    extraChanges: Partial<RefundRequest> = {},
    createdBy = "Admin"
  ) => {
    const currentRefund = refunds.find(
      (refund) => refund.id === refundId
    );

    if (!currentRefund) return;

    const updatedRefund: RefundRequest = {
      ...currentRefund,
      ...extraChanges,
      status: newStatus,
      timeline: [
        ...(currentRefund.timeline ?? []),
        createTimeline(newStatus, description, createdBy),
      ],
    };

    setRefunds((previous) =>
      previous.map((refund) =>
        refund.id === refundId ? updatedRefund : refund
      )
    );

    setSelectedRefund(updatedRefund);
  };

  /* =====================================================
     STATISTICS
  ===================================================== */

  const stats = useMemo(() => {
    const total = refunds.length;

    const pending = refunds.filter(
      (refund) => refund.status === "PENDING"
    ).length;

    const processing = refunds.filter(
      (refund) =>
        refund.status === "APPROVED" ||
        refund.status === "PROCESSING"
    ).length;

    const completedRefunds = refunds.filter(
      (refund) => refund.status === "COMPLETED"
    );

    const totalRefunded = completedRefunds.reduce(
      (sum, refund) => sum + refund.refundAmount,
      0
    );

    return {
      total,
      pending,
      processing,
      completed: completedRefunds.length,
      totalRefunded,
    };
  }, [refunds]);

  /* =====================================================
     FILTER REFUNDS
  ===================================================== */

  const filteredRefunds = useMemo(() => {
    const searchValue = search.toLowerCase().trim();

    return refunds.filter((refund) => {
      const matchesSearch =
        refund.id.toLowerCase().includes(searchValue) ||
        refund.returnId.toLowerCase().includes(searchValue) ||
        refund.orderId.toLowerCase().includes(searchValue) ||
        refund.customer.toLowerCase().includes(searchValue) ||
        refund.email.toLowerCase().includes(searchValue) ||
        refund.product.toLowerCase().includes(searchValue) ||
        (refund.transactionId ?? "")
          .toLowerCase()
          .includes(searchValue) ||
        (refund.gatewayRefundId ?? "")
          .toLowerCase()
          .includes(searchValue);

      const matchesStatus =
        statusFilter === "All" ||
        refund.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [refunds, search, statusFilter]);

  /* =====================================================
     APPROVE REFUND
  ===================================================== */

  const handleApproveRefund = (refundId: string) => {
    const refund = refunds.find((item) => item.id === refundId);

    if (!refund || refund.status !== "PENDING") return;

    updateRefund(
      refundId,
      "APPROVED",
      "Refund request approved by admin.",
      {
        approvedAt: new Date().toISOString(),
      }
    );

    showMessage("Refund request approved.");
  };

  /* =====================================================
     REJECT REFUND
  ===================================================== */

  const handleRejectRefund = (
    refundId: string,
    reason: string
  ) => {
    const refund = refunds.find((item) => item.id === refundId);

    if (!refund || refund.status !== "PENDING") return;

    if (!reason.trim()) {
      showMessage("Please enter a rejection reason.", "error");
      return;
    }

    updateRefund(
      refundId,
      "REJECTED",
      `Refund rejected. Reason: ${reason.trim()}`,
      {
        rejectionReason: reason.trim(),
      }
    );

    showMessage("Refund request rejected.");
  };

  /* =====================================================
     START REFUND PROCESSING
     Uses original payment method and destination only.
  ===================================================== */

  const handleStartProcessing = (
    refundId: string,
    method: RefundPaymentMethod,
    destination: string
  ) => {
    const refund = refunds.find((item) => item.id === refundId);

    if (!refund || refund.status !== "APPROVED") return;

    const originalMethod =
      refund.refundMethod ??
      normalizePaymentMethod(refund.paymentMethod);

    if (!originalMethod || originalMethod === "COD") {
      showMessage(
        "Original prepaid payment method is not available.",
        "error"
      );
      return;
    }

    if (method !== originalMethod) {
      showMessage(
        "Refund method must match the original payment method.",
        "error"
      );
      return;
    }

    if (
      !refund.originalTransactionId ||
      !refund.refundDestination?.trim() ||
      destination.trim() !== refund.refundDestination.trim()
    ) {
      showMessage(
        "Original payment transaction or saved destination is missing.",
        "error"
      );
      return;
    }

    const now = new Date().toISOString();
    const transactionId = createId("MTXN");
    const gatewayRefundId = createId("MREF");

    const transaction: RefundTransaction = {
      id: createId("RFTXN"),
      refundId: refund.id,
      attemptNumber: (refund.transactions?.length ?? 0) + 1,
      gatewayName: "Mock Payment Gateway",
      transactionId,
      gatewayRefundId,
      paymentMethod: originalMethod,
      amount: refund.refundAmount,
      status: "INITIATED",
      responseCode: "MOCK_202",
      responseMessage: "Refund transaction initiated successfully.",
      initiatedAt: now,
    };

    updateRefund(
      refund.id,
      "PROCESSING",
      `Mock refund initiated through original ${getPaymentMethodLabel(
        originalMethod
      )} payment method.`,
      {
        processedAt: now,
        transactionId,
        gatewayRefundId,
        refundMethod: originalMethod,
        transactions: [
          ...(refund.transactions ?? []),
          transaction,
        ],
        failureReason: undefined,
      }
    );

    showMessage("Mock refund transaction initiated.");
  };

  /* =====================================================
     SIMULATE MOCK GATEWAY RESPONSE
  ===================================================== */

  const handleMockGatewayResponse = (
    refundId: string,
    result: "SUCCESS" | "FAILED",
    failureReason: string
  ) => {
    const refund = refunds.find((item) => item.id === refundId);

    if (!refund || refund.status !== "PROCESSING") return;

    const transactions = [...(refund.transactions ?? [])];

    if (!transactions.length) {
      showMessage(
        "No gateway transaction found. Start processing first.",
        "error"
      );
      return;
    }

    const currentTransaction =
      transactions[transactions.length - 1];

    if (currentTransaction.status !== "INITIATED") {
      showMessage(
        "This transaction has already received a gateway response.",
        "error"
      );
      return;
    }

    const now = new Date().toISOString();

    const updatedTransaction: RefundTransaction = {
      ...currentTransaction,
      status: result,
      completedAt: now,
      responseCode:
        result === "SUCCESS" ? "MOCK_200" : "MOCK_500",
      responseMessage:
        result === "SUCCESS"
          ? "Refund successfully transferred by mock gateway."
          : failureReason,
      failureReason:
        result === "FAILED" ? failureReason : undefined,
    };

    transactions[transactions.length - 1] = updatedTransaction;

    if (result === "SUCCESS") {
      updateRefund(
        refund.id,
        "COMPLETED",
        `Mock gateway confirmed successful refund of ${formatRefundCurrency(
          refund.refundAmount
        )}.`,
        {
          transactions,
          transactionId: updatedTransaction.transactionId,
          gatewayRefundId: updatedTransaction.gatewayRefundId,
          completedAt: now,
          failureReason: undefined,
        },
        "Mock Gateway"
      );

      showMessage("Mock refund completed successfully.");
      return;
    }

    updateRefund(
      refund.id,
      "FAILED",
      `Mock gateway refund failed. Reason: ${failureReason}`,
      {
        transactions,
        transactionId: updatedTransaction.transactionId,
        gatewayRefundId: updatedTransaction.gatewayRefundId,
        failureReason,
      },
      "Mock Gateway"
    );

    showMessage("Mock refund transaction failed.", "error");
  };

  /* =====================================================
     RETRY FAILED REFUND
     Uses the same original payment source.
  ===================================================== */

  const handleRetryRefund = (refundId: string) => {
    const refund = refunds.find((item) => item.id === refundId);

    if (!refund || refund.status !== "FAILED") return;

    const method =
      refund.refundMethod ??
      normalizePaymentMethod(refund.paymentMethod);

    if (
      !method ||
      method === "COD" ||
      !refund.originalTransactionId ||
      !refund.refundDestination?.trim()
    ) {
      showMessage(
        "Original payment details are unavailable. Cannot retry refund.",
        "error"
      );
      return;
    }

    const now = new Date().toISOString();
    const transactionId = createId("MTXN");
    const gatewayRefundId = createId("MREF");

    const transaction: RefundTransaction = {
      id: createId("RFTXN"),
      refundId: refund.id,
      attemptNumber: (refund.transactions?.length ?? 0) + 1,
      gatewayName: "Mock Payment Gateway",
      transactionId,
      gatewayRefundId,
      paymentMethod: method,
      amount: refund.refundAmount,
      status: "INITIATED",
      responseCode: "MOCK_202",
      responseMessage: "Retry refund transaction initiated.",
      initiatedAt: now,
    };

    updateRefund(
      refund.id,
      "PROCESSING",
      `Refund retry attempt #${transaction.attemptNumber} initiated through original payment method.`,
      {
        transactions: [
          ...(refund.transactions ?? []),
          transaction,
        ],
        transactionId,
        gatewayRefundId,
        refundMethod: method,
        processedAt: now,
        failureReason: undefined,
      }
    );

    showMessage(
      `Refund retry attempt #${transaction.attemptNumber} initiated.`
    );
  };

  /* =====================================================
     RESET FILTERS
  ===================================================== */

  const resetFilters = () => {
    setSearch("");
    setStatusFilter("All");
  };

  /* =====================================================
     OPEN / CLOSE MODAL
  ===================================================== */

  const openModal = (refund: RefundRequest) => {
    setSelectedRefund(refund);
    setMessage("");
  };

  const closeModal = () => {
    setSelectedRefund(null);
  };

  /* =====================================================
     STAT CARDS
  ===================================================== */

  const statCards: StatCardProps[] = [
    {
      title: "Total Refund Requests",
      value: String(stats.total),
      subtitle: "All refund requests",
      icon: RotateCcw,
      iconColor: "bg-orange-500/10 text-orange-500",
    },
    {
      title: "Pending Requests",
      value: String(stats.pending),
      subtitle: "Waiting for approval",
      icon: Clock,
      iconColor: "bg-amber-500/10 text-amber-500",
    },
    {
      title: "Processing Refunds",
      value: String(stats.processing),
      subtitle: "Approved or processing",
      icon: RefreshCw,
      iconColor: "bg-blue-500/10 text-blue-500",
    },
    {
      title: "Total Refunded",
      value: formatRefundCurrency(stats.totalRefunded),
      subtitle: `${stats.completed} completed refunds`,
      icon: Wallet,
      iconColor: "bg-emerald-500/10 text-emerald-500",
    },
  ];

  /* =====================================================
     UI
  ===================================================== */

  return (
    <div className="space-y-5 pb-8">
      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <Link
            to="/admin/orders"
            className="mb-4 inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 text-[11px] font-semibold text-gray-700 transition-colors hover:border-orange-300 hover:text-orange-500 dark:border-white/10 dark:bg-[#0d1017] dark:text-gray-300"
          >
            <ArrowLeft size={15} />
            Back to Orders
          </Link>

          <h1 className="text-[24px] font-bold tracking-tight text-gray-900 dark:text-white">
            Refund Management
          </h1>

          <p className="mt-1 text-[11px] text-gray-500 dark:text-gray-400">
            Manage customer refunds and simulate payment transactions.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2 text-[11px] font-medium text-gray-600 dark:border-[#252a35] dark:bg-[#0d1017] dark:text-gray-300">
          <RotateCcw size={15} className="text-orange-500" />
          Refund Center
        </div>
      </div>

      {/* MOCK GATEWAY NOTICE */}
      <div className="flex items-start gap-3 rounded-xl border border-blue-500/20 bg-blue-500/5 p-3">
        <ShieldCheck
          size={18}
          className="mt-0.5 shrink-0 text-blue-500"
        />
        <div>
          <p className="text-[11px] font-semibold text-blue-600 dark:text-blue-400">
            Mock Payment Gateway Enabled
          </p>
          <p className="mt-1 text-[10px] leading-5 text-gray-500 dark:text-gray-400">
            Refund transactions are simulated locally. No real bank,
            UPI, card or wallet transfer will take place.
          </p>
        </div>
      </div>

      {/* MESSAGE */}
      {message && (
        <div
          className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-[11px] ${
            messageType === "error"
              ? "border-red-500/20 bg-red-500/5 text-red-500"
              : "border-orange-500/20 bg-orange-500/5 text-orange-500"
          }`}
        >
          <div className="flex items-center gap-2">
            {messageType === "error" ? (
              <AlertCircle size={15} />
            ) : (
              <CheckCircle2 size={15} />
            )}
            {message}
          </div>

          <button
            type="button"
            onClick={() => setMessage("")}
            className="text-gray-400 transition hover:text-red-500"
            aria-label="Close notification"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* STATISTICS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((stat) => (
          <StatCard key={stat.title} {...stat} />
        ))}
      </div>

      {/* FILTERS */}
      <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-[#20242d] dark:bg-[#0d1017]">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search refund ID, order ID, customer..."
              className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50 pl-9 pr-4 text-[11px] text-gray-900 outline-none transition focus:border-orange-500 dark:border-[#292e39] dark:bg-[#08090b] dark:text-white"
            />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Filter
                size={14}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <select
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(
                    event.target.value as "All" | RefundStatus
                  )
                }
                className="h-10 w-full appearance-none rounded-lg border border-gray-200 bg-gray-50 pl-9 pr-8 text-[11px] text-gray-700 outline-none focus:border-orange-500 dark:border-[#292e39] dark:bg-[#08090b] dark:text-gray-300 sm:w-44"
              >
                <option value="All">All Statuses</option>

                {[
                  "PENDING",
                  "APPROVED",
                  "PROCESSING",
                  "COMPLETED",
                  "REJECTED",
                  "FAILED",
                ].map((status) => (
                  <option key={status} value={status}>
                    {getRefundStatusLabel(status as RefundStatus)}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={resetFilters}
              className="flex h-10 items-center justify-center gap-2 rounded-lg border border-gray-200 px-4 text-[11px] font-semibold text-gray-600 transition hover:border-orange-500 hover:text-orange-500 dark:border-[#292e39] dark:text-gray-300"
            >
              <RefreshCw size={13} />
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* REFUND TABLE */}
      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white dark:border-[#20242d] dark:bg-[#0d1017]">
        <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3 dark:border-[#20242d]">
          <div>
            <h2 className="text-[13px] font-semibold text-gray-900 dark:text-white">
              Refund Requests
            </h2>
            <p className="mt-1 text-[10px] text-gray-500 dark:text-gray-400">
              Showing {filteredRefunds.length} of {refunds.length} requests
            </p>
          </div>

          <span className="rounded-lg bg-orange-500/10 px-2.5 py-1 text-[10px] font-semibold text-orange-500">
            {filteredRefunds.length} Records
          </span>
        </div>

        <table className="w-full min-w-[1100px] text-left">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50 text-[10px] uppercase tracking-wider text-gray-500 dark:border-[#20242d] dark:bg-[#11151e] dark:text-gray-400">
              <th className="px-4 py-3 font-semibold">Refund ID</th>
              <th className="px-4 py-3 font-semibold">Customer</th>
              <th className="px-4 py-3 font-semibold">Order ID</th>
              <th className="px-4 py-3 font-semibold">Refund Amount</th>
              <th className="px-4 py-3 font-semibold">Payment Method</th>
              <th className="px-4 py-3 font-semibold">Request Date</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 text-right font-semibold">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100 dark:divide-[#20242d]">
            {filteredRefunds.map((refund) => (
              <tr
                key={refund.id}
                className="transition hover:bg-gray-50 dark:hover:bg-[#151a24]"
              >
                <td className="px-4 py-3">
                  <span className="text-[11px] font-semibold text-orange-500">
                    {refund.id}
                  </span>
                  <p className="mt-1 text-[10px] text-gray-500">
                    {refund.returnId}
                  </p>
                </td>

                <td className="px-4 py-3">
                  <p className="text-[11px] font-medium text-gray-900 dark:text-white">
                    {refund.customer}
                  </p>
                  <p className="mt-1 text-[10px] text-gray-500">
                    {refund.email}
                  </p>
                </td>

                <td className="px-4 py-3 text-[11px] text-gray-600 dark:text-gray-300">
                  {refund.orderId}
                </td>

                <td className="px-4 py-3 text-[11px] font-semibold text-gray-900 dark:text-white">
                  {formatRefundCurrency(refund.refundAmount)}
                </td>

                <td className="px-4 py-3 text-[11px] text-gray-600 dark:text-gray-300">
                  {getPaymentMethodLabel(refund.paymentMethod)}
                </td>

                <td className="px-4 py-3 text-[11px] text-gray-600 dark:text-gray-300">
                  {formatRefundDate(refund.requestDate)}
                </td>

                <td className="px-4 py-3">
                  <StatusBadge status={refund.status} />
                </td>

                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => openModal(refund)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-2.5 py-1.5 text-[10px] font-semibold text-gray-600 transition hover:border-orange-500 hover:text-orange-500 dark:border-[#303644] dark:text-gray-300"
                  >
                    <Eye size={13} />
                    View
                  </button>
                </td>
              </tr>
            ))}

            {filteredRefunds.length === 0 && (
              <tr>
                <td colSpan={8} className="px-5 py-12 text-center">
                  <RotateCcw
                    size={28}
                    className="mx-auto text-gray-400"
                  />

                  <p className="mt-3 text-[12px] font-semibold text-gray-700 dark:text-gray-300">
                    No refund requests found
                  </p>

                  <p className="mt-1 text-[10px] text-gray-500">
                    Try changing your search or filter.
                  </p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* DETAILS MODAL */}
      {selectedRefund && (
        <RefundDetailsModal
          refund={selectedRefund}
          onClose={closeModal}
          onApprove={handleApproveRefund}
          onReject={handleRejectRefund}
          onStartProcessing={handleStartProcessing}
          onSimulateGateway={handleMockGatewayResponse}
          onRetry={handleRetryRefund}
        />
      )}
    </div>
  );
}
