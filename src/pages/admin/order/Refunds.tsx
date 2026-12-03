
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  RotateCcw,
  IndianRupee,
  Clock,
  CheckCircle2,
  XCircle,
  Wallet,
  Eye,
  X,
  CalendarDays,
  CreditCard,
  Package,
  User,
  Mail,
  Hash,
  AlertCircle,
  RefreshCw,
  Filter,
  ArrowLeft,
} from "lucide-react";

/* =========================================================
   TYPES
========================================================= */

type RefundStatus =
  | "Pending"
  | "Approved"
  | "Processing"
  | "Completed"
  | "Rejected"
  | "Failed";

interface Refund {
  id: string;
  orderId: string;
  customer: string;
  email: string;
  product: string;
  amount: number;
  reason: string;
  paymentMethod: string;
  transactionId: string;
  requestDate: string;
  processedDate?: string;
  status: RefundStatus;
}

/* =========================================================
   DUMMY DATA
========================================================= */

const initialRefunds: Refund[] = [
  {
    id: "REF-1001",
    orderId: "ORD-1001",
    customer: "Rahul Sharma",
    email: "rahul@example.com",
    product: "Wireless Headphones",
    amount: 2499,
    reason: "Product is defective",
    paymentMethod: "UPI",
    transactionId: "TXN-784512",
    requestDate: "2026-11-28",
    status: "Pending",
  },
  {
    id: "REF-1002",
    orderId: "ORD-1002",
    customer: "Priya Verma",
    email: "priya@example.com",
    product: "Smart Watch",
    amount: 4999,
    reason: "Wrong product delivered",
    paymentMethod: "Credit Card",
    transactionId: "TXN-784513",
    requestDate: "2026-11-27",
    processedDate: "2026-11-29",
    status: "Completed",
  },
  {
    id: "REF-1003",
    orderId: "ORD-1003",
    customer: "Amit Kumar",
    email: "amit@example.com",
    product: "Bluetooth Speaker",
    amount: 1799,
    reason: "Customer changed mind",
    paymentMethod: "Debit Card",
    transactionId: "TXN-784514",
    requestDate: "2026-11-26",
    status: "Approved",
  },
  {
    id: "REF-1004",
    orderId: "ORD-1004",
    customer: "Neha Singh",
    email: "neha@example.com",
    product: "Laptop Stand",
    amount: 1299,
    reason: "Product damaged",
    paymentMethod: "UPI",
    transactionId: "TXN-784515",
    requestDate: "2026-11-25",
    status: "Processing",
  },
  {
    id: "REF-1005",
    orderId: "ORD-1005",
    customer: "Vikas Gupta",
    email: "vikas@example.com",
    product: "Mechanical Keyboard",
    amount: 3299,
    reason: "Incorrect item received",
    paymentMethod: "Net Banking",
    transactionId: "TXN-784516",
    requestDate: "2026-11-24",
    status: "Rejected",
  },
  {
    id: "REF-1006",
    orderId: "ORD-1006",
    customer: "Anjali Mehta",
    email: "anjali@example.com",
    product: "USB-C Hub",
    amount: 899,
    reason: "Product not working",
    paymentMethod: "UPI",
    transactionId: "TXN-784517",
    requestDate: "2026-11-23",
    status: "Failed",
  },
  {
    id: "REF-1007",
    orderId: "ORD-1007",
    customer: "Rohit Yadav",
    email: "rohit@example.com",
    product: "Gaming Mouse",
    amount: 1499,
    reason: "Performance issue",
    paymentMethod: "Credit Card",
    transactionId: "TXN-784518",
    requestDate: "2026-11-22",
    processedDate: "2026-11-28",
    status: "Completed",
  },
  {
    id: "REF-1008",
    orderId: "ORD-1008",
    customer: "Pooja Agarwal",
    email: "pooja@example.com",
    product: "Monitor",
    amount: 8999,
    reason: "Customer requested cancellation",
    paymentMethod: "UPI",
    transactionId: "TXN-784519",
    requestDate: "2026-11-21",
    status: "Pending",
  },
];

/* =========================================================
   STATUS OPTIONS
========================================================= */

const refundStatuses: RefundStatus[] = [
  "Pending",
  "Approved",
  "Processing",
  "Completed",
  "Rejected",
  "Failed",
];

/* =========================================================
   HELPERS
========================================================= */

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

const formatDate = (date: string) => {
  if (!date) return "N/A";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return date;

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const statusStyles: Record<RefundStatus, string> = {
  Pending:
    "bg-amber-500/10 text-amber-600 border-amber-500/20",
  Approved:
    "bg-blue-500/10 text-blue-500 border-blue-500/20",
  Processing:
    "bg-purple-500/10 text-purple-500 border-purple-500/20",
  Completed:
    "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
  Rejected:
    "bg-red-500/10 text-red-500 border-red-500/20",
  Failed:
    "bg-gray-500/10 text-gray-500 border-gray-500/20",
};

/* =========================================================
   STATUS BADGE
========================================================= */

function StatusBadge({ status }: { status: RefundStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[10px] font-semibold ${statusStyles[status]}`}
    >
      {status === "Completed" && <CheckCircle2 size={12} />}
      {status === "Pending" && <Clock size={12} />}
      {status === "Approved" && <CheckCircle2 size={12} />}
      {status === "Processing" && <RefreshCw size={12} />}
      {status === "Rejected" && <XCircle size={12} />}
      {status === "Failed" && <AlertCircle size={12} />}
      {status}
    </span>
  );
}

/* =========================================================
   STAT CARD
========================================================= */

interface StatCardProps {
  title: string;
  value: string;
  subtitle: string;
  icon: React.ComponentType<{ size?: number }>;
  iconColor: string;
}

function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  iconColor,
}: StatCardProps) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition-colors dark:border-[#20242d] dark:bg-[#0d1017]">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-medium text-gray-500 dark:text-gray-400">
            {title}
          </p>

          <h3 className="mt-2 text-xl font-bold text-gray-900 dark:text-white">
            {value}
          </h3>

          <p className="mt-1 text-[10px] text-gray-500 dark:text-gray-400">
            {subtitle}
          </p>
        </div>

        <div className={`shrink-0 rounded-xl p-2.5 ${iconColor}`}>
          <Icon size={19} />
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   MAIN COMPONENT
========================================================= */

export default function Refunds() {
  const [refunds, setRefunds] =
    useState<Refund[]>(initialRefunds);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [selectedRefund, setSelectedRefund] =
    useState<Refund | null>(null);

  const [message, setMessage] = useState("");

  /* =====================================================
     STATISTICS
  ===================================================== */

  const stats = useMemo(() => {
    const total = refunds.length;

    const pending = refunds.filter(
      (refund) => refund.status === "Pending"
    ).length;

    const processing = refunds.filter(
      (refund) =>
        refund.status === "Processing" ||
        refund.status === "Approved"
    ).length;

    const completed = refunds.filter(
      (refund) => refund.status === "Completed"
    );

    const totalRefunded = completed.reduce(
      (sum, refund) => sum + refund.amount,
      0
    );

    return {
      total,
      pending,
      processing,
      completed: completed.length,
      totalRefunded,
    };
  }, [refunds]);

  /* =====================================================
     FILTER REFUNDS
  ===================================================== */

  const filteredRefunds = useMemo(() => {
    return refunds.filter((refund) => {
      const searchValue = search.toLowerCase().trim();

      const matchesSearch =
        refund.id.toLowerCase().includes(searchValue) ||
        refund.orderId.toLowerCase().includes(searchValue) ||
        refund.customer.toLowerCase().includes(searchValue) ||
        refund.email.toLowerCase().includes(searchValue) ||
        refund.product.toLowerCase().includes(searchValue) ||
        refund.transactionId.toLowerCase().includes(searchValue);

      const matchesStatus =
        statusFilter === "All" ||
        refund.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [refunds, search, statusFilter]);

  /* =====================================================
     UPDATE REFUND STATUS
  ===================================================== */

  const updateRefundStatus = (
    refundId: string,
    newStatus: RefundStatus
  ) => {
    const processedDate =
      newStatus === "Completed"
        ? new Date().toISOString().split("T")[0]
        : undefined;

    setRefunds((previous) =>
      previous.map((refund) =>
        refund.id === refundId
          ? {
              ...refund,
              status: newStatus,
              ...(processedDate
                ? { processedDate }
                : {}),
            }
          : refund
      )
    );

    setSelectedRefund((previous) =>
      previous
        ? {
            ...previous,
            status: newStatus,
            ...(processedDate
              ? { processedDate }
              : {}),
          }
        : null
    );

    setMessage(`${refundId} status updated to ${newStatus}.`);
  };

  /* =====================================================
     RESET FILTERS
  ===================================================== */

  const resetFilters = () => {
    setSearch("");
    setStatusFilter("All");
  };

  /* =====================================================
     CLOSE MODAL
  ===================================================== */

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
      value: formatCurrency(stats.totalRefunded),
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
            to="/admin/order-details?id=ORD-1001"
            className="mb-4 inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 text-[11px] font-semibold text-gray-700 transition-colors hover:border-orange-300 hover:text-orange-500 dark:border-white/10 dark:bg-[#0d1017] dark:text-gray-300"
          >
            <ArrowLeft size={15} />
            Back to Products
          </Link>

          <h1 className="text-[24px] font-bold tracking-tight text-gray-900 dark:text-white">
            Refund Management
          </h1>

          <p className="mt-1 text-[11px] text-gray-500 dark:text-gray-400">
            Manage customer refunds and track refund transactions.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2 text-[11px] font-medium text-gray-600 dark:border-[#252a35] dark:bg-[#0d1017] dark:text-gray-300">
          <RotateCcw size={15} className="text-orange-500" />
          Refund Center
        </div>
      </div>

      {/* SUCCESS MESSAGE */}

      {message && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-2.5 text-[11px] text-emerald-600 dark:text-emerald-400">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={15} />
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

          {/* SEARCH */}

          <div className="relative flex-1">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search refund ID, order ID, customer..."
              className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50 pl-9 pr-4 text-[11px] text-gray-900 outline-none transition focus:border-orange-500 dark:border-[#292e39] dark:bg-[#08090b] dark:text-white"
            />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">

            {/* STATUS FILTER */}

            <div className="relative">
              <Filter
                size={14}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-10 w-full appearance-none rounded-lg border border-gray-200 bg-gray-50 pl-9 pr-8 text-[11px] text-gray-700 outline-none focus:border-orange-500 dark:border-[#292e39] dark:bg-[#08090b] dark:text-gray-300 sm:w-44"
              >
                <option value="All">All Statuses</option>

                {refundStatuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            {/* RESET */}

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

        {/* TABLE HEADER */}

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

        {/* TABLE */}

        <table className="w-full min-w-[1000px] text-left">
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
                {/* REFUND ID */}

                <td className="px-4 py-3">
                  <span className="text-[11px] font-semibold text-orange-500">
                    {refund.id}
                  </span>

                  <p className="mt-1 text-[10px] text-gray-500">
                    {refund.product}
                  </p>
                </td>

                {/* CUSTOMER */}

                <td className="px-4 py-3">
                  <p className="text-[11px] font-medium text-gray-900 dark:text-white">
                    {refund.customer}
                  </p>

                  <p className="mt-1 text-[10px] text-gray-500">
                    {refund.email}
                  </p>
                </td>

                {/* ORDER */}

                <td className="px-4 py-3 text-[11px] text-gray-600 dark:text-gray-300">
                  {refund.orderId}
                </td>

                {/* AMOUNT */}

                <td className="px-4 py-3 text-[11px] font-semibold text-gray-900 dark:text-white">
                  {formatCurrency(refund.amount)}
                </td>

                {/* PAYMENT METHOD */}

                <td className="px-4 py-3 text-[11px] text-gray-600 dark:text-gray-300">
                  {refund.paymentMethod}
                </td>

                {/* REQUEST DATE */}

                <td className="px-4 py-3 text-[11px] text-gray-600 dark:text-gray-300">
                  {formatDate(refund.requestDate)}
                </td>

                {/* STATUS */}

                <td className="px-4 py-3">
                  <StatusBadge status={refund.status} />
                </td>

                {/* ACTION */}

                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => setSelectedRefund(refund)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-2.5 py-1.5 text-[10px] font-semibold text-gray-600 transition hover:border-orange-500 hover:text-orange-500 dark:border-[#303644] dark:text-gray-300"
                  >
                    <Eye size={13} />
                    View
                  </button>
                </td>
              </tr>
            ))}

            {/* EMPTY STATE */}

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

      {/* =====================================================
          REFUND DETAILS MODAL
      ===================================================== */}

      {selectedRefund && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl border border-gray-200 bg-white shadow-2xl dark:border-[#292e39] dark:bg-[#0d1017]">

            {/* MODAL HEADER */}

            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-white px-4 py-3 dark:border-[#292e39] dark:bg-[#0d1017]">
              <div>
                <h2 className="text-[15px] font-bold text-gray-900 dark:text-white">
                  Refund Details
                </h2>

                <p className="mt-1 text-[10px] text-gray-500">
                  {selectedRefund.id}
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-red-500 dark:hover:bg-[#20242d]"
                aria-label="Close refund details"
              >
                <X size={17} />
              </button>
            </div>

            {/* MODAL BODY */}

            <div className="space-y-4 p-4">

              {/* REFUND AMOUNT */}

              <div className="rounded-xl border border-orange-500/20 bg-gradient-to-r from-orange-500/10 to-red-500/10 p-4">
                <p className="text-[10px] text-gray-500 dark:text-gray-400">
                  Refund Amount
                </p>

                <h3 className="mt-1.5 text-2xl font-bold text-gray-900 dark:text-white">
                  {formatCurrency(selectedRefund.amount)}
                </h3>

                <div className="mt-2">
                  <StatusBadge status={selectedRefund.status} />
                </div>
              </div>

              {/* CUSTOMER INFORMATION */}

              <div className="rounded-xl border border-gray-200 p-3 dark:border-[#292e39]">
                <h3 className="mb-3 flex items-center gap-2 text-[12px] font-semibold text-gray-900 dark:text-white">
                  <User size={15} className="text-orange-500" />
                  Customer Information
                </h3>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <p className="text-[10px] text-gray-500">
                      Customer Name
                    </p>

                    <p className="mt-1 text-[11px] font-medium text-gray-900 dark:text-white">
                      {selectedRefund.customer}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] text-gray-500">
                      Email Address
                    </p>

                    <p className="mt-1 flex items-center gap-1.5 break-all text-[11px] text-gray-900 dark:text-white">
                      <Mail size={12} className="shrink-0 text-gray-400" />
                      {selectedRefund.email}
                    </p>
                  </div>
                </div>
              </div>

              {/* ORDER INFORMATION */}

              <div className="rounded-xl border border-gray-200 p-3 dark:border-[#292e39]">
                <h3 className="mb-3 flex items-center gap-2 text-[12px] font-semibold text-gray-900 dark:text-white">
                  <Package size={15} className="text-orange-500" />
                  Order Information
                </h3>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <p className="text-[10px] text-gray-500">
                      Order ID
                    </p>

                    <p className="mt-1 text-[11px] font-medium text-gray-900 dark:text-white">
                      {selectedRefund.orderId}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] text-gray-500">
                      Product
                    </p>

                    <p className="mt-1 text-[11px] font-medium text-gray-900 dark:text-white">
                      {selectedRefund.product}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] text-gray-500">
                      Request Date
                    </p>

                    <p className="mt-1 flex items-center gap-1.5 text-[11px] text-gray-900 dark:text-white">
                      <CalendarDays size={12} className="text-gray-400" />
                      {formatDate(selectedRefund.requestDate)}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] text-gray-500">
                      Processed Date
                    </p>

                    <p className="mt-1 text-[11px] text-gray-900 dark:text-white">
                      {selectedRefund.processedDate
                        ? formatDate(selectedRefund.processedDate)
                        : "Not processed yet"}
                    </p>
                  </div>
                </div>

                <div className="mt-3 border-t border-gray-100 pt-3 dark:border-[#292e39]">
                  <p className="text-[10px] text-gray-500">
                    Refund Reason
                  </p>

                  <p className="mt-1 text-[11px] text-gray-900 dark:text-white">
                    {selectedRefund.reason}
                  </p>
                </div>
              </div>

              {/* PAYMENT INFORMATION */}

              <div className="rounded-xl border border-gray-200 p-3 dark:border-[#292e39]">
                <h3 className="mb-3 flex items-center gap-2 text-[12px] font-semibold text-gray-900 dark:text-white">
                  <CreditCard size={15} className="text-orange-500" />
                  Payment Information
                </h3>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <p className="text-[10px] text-gray-500">
                      Payment Method
                    </p>

                    <p className="mt-1 text-[11px] font-medium text-gray-900 dark:text-white">
                      {selectedRefund.paymentMethod}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] text-gray-500">
                      Transaction ID
                    </p>

                    <p className="mt-1 flex items-center gap-1.5 break-all text-[11px] text-gray-900 dark:text-white">
                      <Hash size={12} className="shrink-0 text-gray-400" />
                      {selectedRefund.transactionId}
                    </p>
                  </div>
                </div>
              </div>

              {/* REFUND ACTIONS */}

              <div className="rounded-xl border border-gray-200 p-3 dark:border-[#292e39]">
                <h3 className="mb-3 text-[12px] font-semibold text-gray-900 dark:text-white">
                  Refund Actions
                </h3>

                {/* PENDING */}

                {selectedRefund.status === "Pending" && (
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        updateRefundStatus(
                          selectedRefund.id,
                          "Approved"
                        )
                      }
                      className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-[10px] font-semibold text-white transition hover:bg-emerald-700"
                    >
                      <CheckCircle2 size={13} />
                      Approve Refund
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        updateRefundStatus(
                          selectedRefund.id,
                          "Rejected"
                        )
                      }
                      className="flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-2 text-[10px] font-semibold text-white transition hover:bg-red-700"
                    >
                      <XCircle size={13} />
                      Reject Refund
                    </button>
                  </div>
                )}

                {/* APPROVED */}

                {selectedRefund.status === "Approved" && (
                  <button
                    type="button"
                    onClick={() =>
                      updateRefundStatus(
                        selectedRefund.id,
                        "Processing"
                      )
                    }
                    className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-[10px] font-semibold text-white transition hover:bg-blue-700"
                  >
                    <RefreshCw size={13} />
                    Start Processing
                  </button>
                )}

                {/* PROCESSING */}

                {selectedRefund.status === "Processing" && (
                  <button
                    type="button"
                    onClick={() =>
                      updateRefundStatus(
                        selectedRefund.id,
                        "Completed"
                      )
                    }
                    className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-[10px] font-semibold text-white transition hover:bg-emerald-700"
                  >
                    <CheckCircle2 size={13} />
                    Mark as Completed
                  </button>
                )}

                {/* COMPLETED */}

                {selectedRefund.status === "Completed" && (
                  <p className="flex items-center gap-2 text-[11px] font-medium text-emerald-600">
                    <CheckCircle2 size={15} />
                    Refund has been completed.
                  </p>
                )}

                {/* REJECTED */}

                {selectedRefund.status === "Rejected" && (
                  <p className="flex items-center gap-2 text-[11px] font-medium text-red-500">
                    <XCircle size={15} />
                    This refund request has been rejected.
                  </p>
                )}

                {/* FAILED */}

                {selectedRefund.status === "Failed" && (
                  <div className="space-y-3">
                    <p className="flex items-center gap-2 text-[11px] font-medium text-red-500">
                      <AlertCircle size={15} />
                      Refund transaction failed.
                    </p>

                    <button
                      type="button"
                      onClick={() =>
                        updateRefundStatus(
                          selectedRefund.id,
                          "Processing"
                        )
                      }
                      className="flex items-center gap-1.5 rounded-lg bg-orange-600 px-3 py-2 text-[10px] font-semibold text-white transition hover:bg-orange-700"
                    >
                      <RefreshCw size={13} />
                      Retry Refund
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* MODAL FOOTER */}

            <div className="flex justify-end border-t border-gray-200 px-4 py-3 dark:border-[#292e39]">
              <button
                type="button"
                onClick={closeModal}
                className="rounded-lg border border-gray-200 px-4 py-2 text-[10px] font-semibold text-gray-600 transition hover:border-orange-500 hover:text-orange-500 dark:border-[#303644] dark:text-gray-300"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
