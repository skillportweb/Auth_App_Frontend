
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  RotateCcw,
  CheckCircle2,
  Clock3,
  XCircle,
  Package,
  User,
  CalendarDays,
  IndianRupee,
  Eye,
  X,
  RefreshCw,
  ArrowLeft,
  Mail,
  Phone,
} from "lucide-react";

/* =========================================================
   TYPES
========================================================= */

type ReturnStatus =
  | "Requested"
  | "Approved"
  | "Rejected"
  | "Pickup Scheduled"
  | "Picked Up"
  | "Received"
  | "Refunded";

interface ReturnRequest {
  id: string;
  orderId: string;
  customer: string;
  email: string;
  phone: string;
  product: string;
  sku: string;
  quantity: number;
  amount: number;
  refundAmount: number;
  reason: string;
  description: string;
  requestDate: string;
  status: ReturnStatus;
  rejectionReason?: string;
}

/* =========================================================
   RETURN STATUS OPTIONS
========================================================= */

const returnStatuses: ReturnStatus[] = [
  "Requested",
  "Approved",
  "Rejected",
  "Pickup Scheduled",
  "Picked Up",
  "Received",
  "Refunded",
];

/* =========================================================
   DUMMY RETURNS DATA
========================================================= */

const initialReturns: ReturnRequest[] = [
  {
    id: "RET-1001",
    orderId: "ORD-1001",
    customer: "Rahul Sharma",
    email: "rahul@example.com",
    phone: "+91 98765 43210",
    product: "Premium Almonds",
    sku: "ALMOND-001",
    quantity: 1,
    amount: 800,
    refundAmount: 800,
    reason: "Damaged Product",
    description:
      "The product packaging was damaged when the customer received the order.",
    requestDate: "2026-10-10",
    status: "Requested",
  },
  {
    id: "RET-1002",
    orderId: "ORD-1002",
    customer: "Amit Verma",
    email: "amit@example.com",
    phone: "+91 98765 12345",
    product: "Pure Cow Ghee",
    sku: "GHEE-001",
    quantity: 1,
    amount: 700,
    refundAmount: 700,
    reason: "Wrong Product",
    description:
      "Customer received a different product than the one ordered.",
    requestDate: "2026-10-11",
    status: "Approved",
  },
  {
    id: "RET-1003",
    orderId: "ORD-1003",
    customer: "Priya Singh",
    email: "priya@example.com",
    phone: "+91 91234 56789",
    product: "Pure Mustard Oil",
    sku: "MUSTARD-001",
    quantity: 2,
    amount: 1000,
    refundAmount: 1000,
    reason: "Quality Issue",
    description:
      "Customer reported a quality issue with the received product.",
    requestDate: "2026-10-12",
    status: "Pickup Scheduled",
  },
  {
    id: "RET-1004",
    orderId: "ORD-1004",
    customer: "Neha Gupta",
    email: "neha@example.com",
    phone: "+91 99887 76655",
    product: "Premium Almonds",
    sku: "ALMOND-001",
    quantity: 1,
    amount: 800,
    refundAmount: 800,
    reason: "Changed Mind",
    description:
      "Customer no longer requires the purchased product.",
    requestDate: "2026-10-13",
    status: "Picked Up",
  },
  {
    id: "RET-1005",
    orderId: "ORD-1005",
    customer: "Vikas Kumar",
    email: "vikas@example.com",
    phone: "+91 98760 12345",
    product: "Pure Cow Ghee",
    sku: "GHEE-001",
    quantity: 1,
    amount: 1200,
    refundAmount: 1200,
    reason: "Damaged Product",
    description:
      "The container was damaged during transportation.",
    requestDate: "2026-10-14",
    status: "Rejected",
    rejectionReason:
      "The return request does not meet the return policy requirements.",
  },
  {
    id: "RET-1006",
    orderId: "ORD-1006",
    customer: "Anjali Verma",
    email: "anjali@example.com",
    phone: "+91 98765 55555",
    product: "Pure Mustard Oil",
    sku: "MUSTARD-001",
    quantity: 1,
    amount: 500,
    refundAmount: 500,
    reason: "Quality Issue",
    description:
      "Customer requested a return because of a product quality concern.",
    requestDate: "2026-10-15",
    status: "Received",
  },
  {
    id: "RET-1007",
    orderId: "ORD-1007",
    customer: "Sanjay Mishra",
    email: "sanjay@example.com",
    phone: "+91 98765 88888",
    product: "Premium Almonds",
    sku: "ALMOND-001",
    quantity: 1,
    amount: 900,
    refundAmount: 900,
    reason: "Wrong Product",
    description:
      "The customer received an incorrect product variant.",
    requestDate: "2026-10-16",
    status: "Refunded",
  },
  {
    id: "RET-1008",
    orderId: "ORD-1008",
    customer: "Karan Malhotra",
    email: "karan@example.com",
    phone: "+91 98765 11111",
    product: "Pure Cow Ghee",
    sku: "GHEE-001",
    quantity: 1,
    amount: 1100,
    refundAmount: 1100,
    reason: "Changed Mind",
    description:
      "Customer requested a return after placing the order.",
    requestDate: "2026-10-17",
    status: "Requested",
  },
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

  if (Number.isNaN(parsedDate.getTime())) {
    return date;
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

function getStatusStyle(status: ReturnStatus) {
  switch (status) {
    case "Approved":
    case "Refunded":
    case "Received":
      return "bg-emerald-500/10 text-emerald-500";

    case "Rejected":
      return "bg-red-500/10 text-red-500";

    case "Picked Up":
    case "Pickup Scheduled":
      return "bg-blue-500/10 text-blue-500";

    default:
      return "bg-yellow-500/10 text-yellow-500";
  }
}

function getStatusIcon(status: ReturnStatus) {
  switch (status) {
    case "Approved":
    case "Received":
    case "Refunded":
      return <CheckCircle2 size={13} />;

    case "Rejected":
      return <XCircle size={13} />;

    case "Picked Up":
    case "Pickup Scheduled":
      return <Package size={13} />;

    default:
      return <Clock3 size={13} />;
  }
}

/* =========================================================
   MAIN COMPONENT
========================================================= */

export default function Returns() {
  const [returns, setReturns] =
    useState<ReturnRequest[]>(initialReturns);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [selectedReturn, setSelectedReturn] =
    useState<ReturnRequest | null>(null);

  const [message, setMessage] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");

  /* =========================================================
     STATISTICS
  ========================================================= */

  const totalReturns = returns.length;

  const pendingRequests = returns.filter(
    (item) => item.status === "Requested"
  ).length;

  const approvedReturns = returns.filter(
    (item) =>
      item.status === "Approved" ||
      item.status === "Pickup Scheduled" ||
      item.status === "Picked Up" ||
      item.status === "Received"
  ).length;

  const rejectedReturns = returns.filter(
    (item) => item.status === "Rejected"
  ).length;

  const refundedReturns = returns.filter(
    (item) => item.status === "Refunded"
  ).length;

  const totalRefundAmount = returns
    .filter((item) => item.status === "Refunded")
    .reduce((total, item) => total + item.refundAmount, 0);

  /* =========================================================
     FILTER RETURNS
  ========================================================= */

  const filteredReturns = useMemo(() => {
    return returns.filter((item) => {
      const searchValue = search.toLowerCase().trim();

      const matchesSearch =
        item.id.toLowerCase().includes(searchValue) ||
        item.orderId.toLowerCase().includes(searchValue) ||
        item.customer.toLowerCase().includes(searchValue) ||
        item.product.toLowerCase().includes(searchValue) ||
        item.email.toLowerCase().includes(searchValue);

      const matchesStatus =
        statusFilter === "All" ||
        item.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [returns, search, statusFilter]);

  /* =========================================================
     UPDATE RETURN STATUS
  ========================================================= */

  const updateReturnStatus = (
    id: string,
    status: ReturnStatus,
    rejection?: string
  ) => {
    setReturns((previous) =>
      previous.map((item) =>
        item.id === id
          ? {
              ...item,
              status,
              ...(rejection
                ? { rejectionReason: rejection }
                : {}),
            }
          : item
      )
    );

    setSelectedReturn(null);
    setRejectionReason("");
    setMessage(`Return status updated to ${status}.`);

    window.setTimeout(() => setMessage(""), 3000);
  };

  /* =========================================================
     APPROVE RETURN
  ========================================================= */

  const handleApproveReturn = (id: string) => {
    updateReturnStatus(id, "Approved");
  };

  /* =========================================================
     REJECT RETURN
  ========================================================= */

  const handleRejectReturn = (id: string) => {
    if (!rejectionReason.trim()) {
      setMessage(
        "Please enter a reason before rejecting the return."
      );
      return;
    }

    updateReturnStatus(
      id,
      "Rejected",
      rejectionReason.trim()
    );
  };

  /* =========================================================
     RESET FILTERS
  ========================================================= */

  const handleReset = () => {
    setSearch("");
    setStatusFilter("All");
  };

  /* =========================================================
     STAT CARDS
  ========================================================= */

  const stats = [
    {
      title: "Total Returns",
      value: totalReturns,
      description: "All return requests",
      icon: <RotateCcw size={20} />,
      iconClass: "bg-orange-500/10 text-orange-500",
    },
    {
      title: "Pending Requests",
      value: pendingRequests,
      description: "Waiting for review",
      icon: <Clock3 size={20} />,
      iconClass: "bg-yellow-500/10 text-yellow-500",
    },
    {
      title: "Approved Returns",
      value: approvedReturns,
      description: "Approved and processing",
      icon: <CheckCircle2 size={20} />,
      iconClass: "bg-emerald-500/10 text-emerald-500",
    },
    {
      title: "Rejected Returns",
      value: rejectedReturns,
      description: "Rejected requests",
      icon: <XCircle size={20} />,
      iconClass: "bg-red-500/10 text-red-500",
    },
  ];

  /* =========================================================
     UI
  ========================================================= */

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 dark:bg-[#08090b] dark:text-white">
      <div className="mx-auto max-w-[1600px]">

        {/* HEADER */}

        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Link
              to="/admin/order-details?id=ORD-1001"
              className="mb-4 inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 text-[11px] font-semibold text-gray-700 transition-colors hover:border-orange-300 hover:text-orange-500 dark:border-white/10 dark:bg-[#0d1017] dark:text-gray-300"
            >
              <ArrowLeft size={15} />
              Back to Products
            </Link>

            <h1 className="text-[24px] font-bold tracking-tight text-gray-900 dark:text-white">
              Returns Management
            </h1>

            <p className="mt-1 text-[11px] text-gray-500 dark:text-gray-400">
              Manage customer return requests, approvals and refunds.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-orange-500/20 bg-orange-500/5 px-4 py-2.5">
            <RotateCcw size={15} className="text-orange-500" />

            <span className="text-[11px] font-semibold text-orange-500">
              Return Management
            </span>
          </div>
        </div>

        {/* MESSAGE */}

        {message && (
          <div className="mb-5 flex items-center justify-between rounded-xl border border-orange-500/20 bg-orange-500/5 px-4 py-3">
            <p className="text-[11px] text-orange-500">
              {message}
            </p>

            <button
              type="button"
              onClick={() => setMessage("")}
              className="text-gray-400 hover:text-red-500"
              aria-label="Close message"
            >
              <X size={15} />
            </button>
          </div>
        )}

        {/* STATISTICS */}

        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.title}
              className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-colors dark:border-[#20242d] dark:bg-[#0d1017]"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-medium text-gray-500 dark:text-gray-400">
                    {stat.title}
                  </p>

                  <h2 className="mt-2 text-xl font-bold text-gray-900 dark:text-white">
                    {stat.value}
                  </h2>

                  <p className="mt-1 text-[10px] text-gray-500 dark:text-gray-400">
                    {stat.description}
                  </p>
                </div>

                <div
                  className={`rounded-xl p-3 ${stat.iconClass}`}
                >
                  {stat.icon}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* REFUND SUMMARY */}

        <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-[#20242d] dark:bg-[#0d1017]">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/10 text-purple-500">
                <IndianRupee size={18} />
              </div>

              <div>
                <p className="text-[11px] text-gray-500 dark:text-gray-400">
                  Total Refund Amount
                </p>

                <h2 className="mt-1 text-xl font-bold text-gray-900 dark:text-white">
                  {formatCurrency(totalRefundAmount)}
                </h2>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-[#20242d] dark:bg-[#0d1017]">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-500">
                <RefreshCw size={18} />
              </div>

              <div>
                <p className="text-[11px] text-gray-500 dark:text-gray-400">
                  Completed Refunds
                </p>

                <h2 className="mt-1 text-xl font-bold text-gray-900 dark:text-white">
                  {refundedReturns}
                </h2>
              </div>
            </div>
          </div>
        </div>

        {/* RETURNS TABLE */}

        <div className="rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-[#20242d] dark:bg-[#0d1017]">

          {/* TABLE HEADER */}

          <div className="flex flex-col gap-4 border-b border-gray-200 p-5 dark:border-[#20242d] lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-[15px] font-bold text-gray-900 dark:text-white">
                All Return Requests
              </h2>

              <p className="mt-1 text-[11px] text-gray-500 dark:text-gray-400">
                Review and manage customer return requests.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">

              {/* SEARCH */}

              <div className="relative">
                <Search
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search returns..."
                  className="h-10 w-full rounded-xl border border-gray-200 bg-gray-50 pl-9 pr-4 text-[11px] text-gray-900 outline-none transition focus:border-orange-500 sm:w-[230px] dark:border-[#292e39] dark:bg-[#08090b] dark:text-white"
                />
              </div>

              {/* STATUS FILTER */}

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-10 rounded-xl border border-gray-200 bg-gray-50 px-4 text-[11px] text-gray-700 outline-none focus:border-orange-500 dark:border-[#292e39] dark:bg-[#08090b] dark:text-gray-300"
              >
                <option value="All">All Return Status</option>

                {returnStatuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>

              {/* RESET */}

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 text-[11px] font-semibold text-gray-600 transition hover:border-orange-500 hover:text-orange-500 dark:border-[#292e39] dark:text-gray-300"
              >
                <RefreshCw size={13} />
                Reset
              </button>
            </div>
          </div>

          {/* TABLE */}

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1200px] text-left">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/70 dark:border-[#20242d] dark:bg-[#11151e]">
                  <th className="whitespace-nowrap px-5 py-4 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                    Return / Order ID
                  </th>

                  <th className="whitespace-nowrap px-5 py-4 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                    Customer
                  </th>

                  <th className="whitespace-nowrap px-5 py-4 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                    Product
                  </th>

                  <th className="whitespace-nowrap px-5 py-4 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                    Return Reason
                  </th>

                  <th className="whitespace-nowrap px-5 py-4 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                    Refund Amount
                  </th>

                  <th className="whitespace-nowrap px-5 py-4 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                    Request Date
                  </th>

                  <th className="whitespace-nowrap px-5 py-4 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                    Return Status
                  </th>

                  <th className="whitespace-nowrap px-5 py-4 text-right text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100 dark:divide-[#20242d]">
                {filteredReturns.map((item) => (
                  <tr
                    key={item.id}
                    className="transition-colors hover:bg-gray-50 dark:hover:bg-[#151a24]"
                  >
                    {/* RETURN ID */}

                    <td className="whitespace-nowrap px-5 py-4">
                      <p className="text-[11px] font-semibold text-orange-500">
                        {item.id}
                      </p>

                      <p className="mt-1 text-[10px] text-gray-500">
                        {item.orderId}
                      </p>
                    </td>

                    {/* CUSTOMER */}

                    <td className="whitespace-nowrap px-5 py-4">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-orange-500/10 text-[10px] font-bold text-orange-500">
                          {item.customer
                            .split(" ")
                            .map((word) => word[0])
                            .join("")
                            .slice(0, 2)}
                        </div>

                        <div>
                          <p className="text-[11px] font-medium text-gray-900 dark:text-white">
                            {item.customer}
                          </p>

                          <p className="mt-1 text-[10px] text-gray-500">
                            {item.email}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* PRODUCT */}

                    <td className="whitespace-nowrap px-5 py-4">
                      <p className="text-[11px] font-medium text-gray-900 dark:text-white">
                        {item.product}
                      </p>

                      <p className="mt-1 text-[10px] text-gray-500">
                        Qty: {item.quantity}
                      </p>
                    </td>

                    {/* REASON */}

                    <td className="whitespace-nowrap px-5 py-4">
                      <span className="text-[11px] text-gray-700 dark:text-gray-300">
                        {item.reason}
                      </span>
                    </td>

                    {/* REFUND */}

                    <td className="whitespace-nowrap px-5 py-4">
                      <p className="text-[11px] font-semibold text-gray-900 dark:text-white">
                        {formatCurrency(item.refundAmount)}
                      </p>
                    </td>

                    {/* DATE */}

                    <td className="whitespace-nowrap px-5 py-4">
                      <div className="flex items-center gap-2">
                        <CalendarDays
                          size={12}
                          className="text-gray-400"
                        />

                        <span className="text-[11px] text-gray-600 dark:text-gray-300">
                          {formatDate(item.requestDate)}
                        </span>
                      </div>
                    </td>

                    {/* STATUS */}

                    <td className="whitespace-nowrap px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-semibold ${getStatusStyle(
                          item.status
                        )}`}
                      >
                        {getStatusIcon(item.status)}
                        {item.status}
                      </span>
                    </td>

                    {/* ACTION */}

                    <td className="whitespace-nowrap px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedReturn(item);
                          setRejectionReason("");
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2 text-[11px] font-semibold text-gray-600 transition hover:border-orange-500 hover:text-orange-500 dark:border-[#303644] dark:text-gray-300"
                      >
                        <Eye size={13} />
                        View
                      </button>
                    </td>
                  </tr>
                ))}

                {/* EMPTY STATE */}

                {filteredReturns.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-5 py-14 text-center">
                      <RotateCcw
                        size={30}
                        className="mx-auto text-gray-400"
                      />

                      <p className="mt-3 text-[12px] font-semibold text-gray-700 dark:text-gray-300">
                        No return requests found
                      </p>

                      <p className="mt-1 text-[11px] text-gray-500">
                        Try changing your search or status filter.
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* FOOTER */}

          <div className="flex flex-col gap-2 border-t border-gray-100 px-5 py-4 dark:border-[#20242d] sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[11px] text-gray-500">
              Showing {filteredReturns.length} of {totalReturns} return requests
            </p>

            <p className="text-[10px] text-gray-400">
              Return management records
            </p>
          </div>
        </div>
      </div>

      {/* =====================================================
          RETURN DETAILS MODAL
      ===================================================== */}

      {selectedReturn && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-gray-200 bg-white shadow-2xl dark:border-[#292e39] dark:bg-[#0d1017]">

            {/* MODAL HEADER */}

            <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4 dark:border-[#292e39]">
              <div>
                <h2 className="text-[16px] font-bold text-gray-900 dark:text-white">
                  Return Details
                </h2>

                <p className="mt-1 text-[11px] text-gray-500">
                  {selectedReturn.id}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSelectedReturn(null);
                  setRejectionReason("");
                }}
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-gray-100 text-gray-500 transition hover:bg-red-500/10 hover:text-red-500 dark:bg-white/5"
                aria-label="Close modal"
              >
                <X size={16} />
              </button>
            </div>

            {/* MODAL BODY */}

            <div className="space-y-5 p-5">

              {/* RETURN STATUS */}

              <div className="flex items-center justify-between rounded-xl bg-gray-50 p-4 dark:bg-white/[0.03]">
                <div>
                  <p className="text-[10px] text-gray-500">
                    Current Return Status
                  </p>

                  <p className="mt-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold ${getStatusStyle(
                        selectedReturn.status
                      )}`}
                    >
                      {getStatusIcon(selectedReturn.status)}
                      {selectedReturn.status}
                    </span>
                  </p>
                </div>

                <RotateCcw
                  size={22}
                  className="text-orange-500"
                />
              </div>

              {/* CUSTOMER */}

              <div>
                <p className="mb-2 text-[11px] font-semibold text-gray-500 dark:text-gray-400">
                  Customer Information
                </p>

                <div className="rounded-xl border border-gray-100 p-3 dark:border-[#292e39]">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-500/10 text-orange-500">
                      <User size={16} />
                    </div>

                    <div>
                      <p className="text-[12px] font-semibold text-gray-900 dark:text-white">
                        {selectedReturn.customer}
                      </p>

                      <p className="mt-1 flex items-center gap-1.5 text-[11px] text-gray-500">
                        <Mail size={11} />
                        {selectedReturn.email}
                      </p>

                      <p className="mt-1 flex items-center gap-1.5 text-[11px] text-gray-500">
                        <Phone size={11} />
                        {selectedReturn.phone}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* ORDER AND PRODUCT */}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-[10px] text-gray-500">
                    Order ID
                  </p>

                  <p className="mt-1 text-[11px] font-semibold text-gray-900 dark:text-white">
                    {selectedReturn.orderId}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] text-gray-500">
                    Product SKU
                  </p>

                  <p className="mt-1 text-[11px] font-semibold text-gray-900 dark:text-white">
                    {selectedReturn.sku}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-gray-100 p-4 dark:border-[#292e39]">
                <p className="text-[10px] text-gray-500">
                  Product Information
                </p>

                <p className="mt-2 text-[12px] font-semibold text-gray-900 dark:text-white">
                  {selectedReturn.product}
                </p>

                <p className="mt-1 text-[11px] text-gray-500">
                  Quantity: {selectedReturn.quantity}
                </p>

                <p className="mt-2 text-[12px] font-bold text-orange-500">
                  Product Amount: {formatCurrency(selectedReturn.amount)}
                </p>
              </div>

              {/* RETURN REASON */}

              <div>
                <p className="mb-2 text-[11px] font-semibold text-gray-500 dark:text-gray-400">
                  Return Reason
                </p>

                <div className="rounded-xl border border-gray-100 p-3 dark:border-[#292e39]">
                  <p className="text-[12px] font-semibold text-gray-900 dark:text-white">
                    {selectedReturn.reason}
                  </p>

                  <p className="mt-2 text-[11px] leading-5 text-gray-500 dark:text-gray-400">
                    {selectedReturn.description}
                  </p>
                </div>
              </div>

              {/* REJECTION REASON DISPLAY */}

              {selectedReturn.status === "Rejected" &&
                selectedReturn.rejectionReason && (
                  <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-4">
                    <p className="text-[11px] font-semibold text-red-500">
                      Rejection Reason
                    </p>

                    <p className="mt-2 text-[11px] leading-5 text-gray-600 dark:text-gray-300">
                      {selectedReturn.rejectionReason}
                    </p>
                  </div>
                )}

              {/* REFUND DETAILS */}

              <div className="grid grid-cols-2 gap-4 rounded-xl bg-emerald-500/5 p-4">
                <div>
                  <p className="text-[10px] text-gray-500">
                    Refund Amount
                  </p>

                  <p className="mt-2 text-[16px] font-bold text-emerald-500">
                    {formatCurrency(selectedReturn.refundAmount)}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] text-gray-500">
                    Request Date
                  </p>

                  <p className="mt-2 text-[11px] font-semibold text-gray-900 dark:text-white">
                    {formatDate(selectedReturn.requestDate)}
                  </p>
                </div>
              </div>

              {/* REJECTION REASON INPUT */}

              {selectedReturn.status === "Requested" && (
                <div>
                  <label className="mb-2 block text-[11px] font-semibold text-gray-700 dark:text-gray-300">
                    Rejection Reason
                  </label>

                  <textarea
                    rows={2}
                    value={rejectionReason}
                    onChange={(e) =>
                      setRejectionReason(e.target.value)
                    }
                    placeholder="Enter reason if rejecting this return..."
                    className="w-full resize-y rounded-xl border border-gray-200 bg-gray-50 p-3 text-[11px] text-gray-900 outline-none focus:border-orange-500 dark:border-[#292e39] dark:bg-[#08090b] dark:text-white"
                  />
                </div>
              )}

              {/* APPROVE / REJECT ACTIONS */}

              {selectedReturn.status === "Requested" && (
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      handleRejectReturn(selectedReturn.id)
                    }
                    className="flex-1 rounded-xl border border-red-500/20 px-4 py-2.5 text-[11px] font-semibold text-red-500 transition hover:bg-red-500/10"
                  >
                    <span className="inline-flex items-center justify-center gap-2">
                      <XCircle size={13} />
                      Reject Return
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      handleApproveReturn(selectedReturn.id)
                    }
                    className="flex-1 rounded-xl bg-gradient-to-r from-orange-500 to-red-500 px-4 py-2.5 text-[11px] font-semibold text-white shadow-lg shadow-orange-500/20 transition hover:-translate-y-0.5"
                  >
                    <span className="inline-flex items-center justify-center gap-2">
                      <CheckCircle2 size={13} />
                      Approve Return
                    </span>
                  </button>
                </div>
              )}

              {/* APPROVED */}

              {selectedReturn.status === "Approved" && (
                <div className="space-y-3">
                  <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-4">
                    <p className="text-[11px] font-semibold text-blue-500">
                      Return Approved
                    </p>

                    <p className="mt-1 text-[11px] text-gray-500">
                      You can now schedule the pickup for this return.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      updateReturnStatus(
                        selectedReturn.id,
                        "Pickup Scheduled"
                      )
                    }
                    className="w-full rounded-xl bg-gradient-to-r from-orange-500 to-red-500 px-4 py-2.5 text-[11px] font-semibold text-white transition hover:opacity-90"
                  >
                    Schedule Pickup
                  </button>
                </div>
              )}

              {/* PICKUP SCHEDULED */}

              {selectedReturn.status === "Pickup Scheduled" && (
                <button
                  type="button"
                  onClick={() =>
                    updateReturnStatus(
                      selectedReturn.id,
                      "Picked Up"
                    )
                  }
                  className="w-full rounded-xl bg-gradient-to-r from-orange-500 to-red-500 px-4 py-2.5 text-[11px] font-semibold text-white transition hover:opacity-90"
                >
                  Mark as Picked Up
                </button>
              )}

              {/* PICKED UP */}

              {selectedReturn.status === "Picked Up" && (
                <button
                  type="button"
                  onClick={() =>
                    updateReturnStatus(
                      selectedReturn.id,
                      "Received"
                    )
                  }
                  className="w-full rounded-xl bg-gradient-to-r from-orange-500 to-red-500 px-4 py-2.5 text-[11px] font-semibold text-white transition hover:opacity-90"
                >
                  Mark as Received
                </button>
              )}

              {/* RECEIVED */}

              {selectedReturn.status === "Received" && (
                <button
                  type="button"
                  onClick={() =>
                    updateReturnStatus(
                      selectedReturn.id,
                      "Refunded"
                    )
                  }
                  className="w-full rounded-xl bg-gradient-to-r from-orange-500 to-red-500 px-4 py-2.5 text-[11px] font-semibold text-white transition hover:opacity-90"
                >
                  <span className="inline-flex items-center justify-center gap-2">
                    <IndianRupee size={13} />
                    Mark Refund Completed
                  </span>
                </button>
              )}

              {/* REFUNDED */}

              {selectedReturn.status === "Refunded" && (
                <div className="rounded-xl bg-emerald-500/5 p-4 text-center">
                  <CheckCircle2
                    size={22}
                    className="mx-auto text-emerald-500"
                  />

                  <p className="mt-2 text-[12px] font-semibold text-emerald-500">
                    Refund Completed
                  </p>

                  <p className="mt-1 text-[11px] text-gray-500">
                    This return request has been completed.
                  </p>
                </div>
              )}

              {/* REJECTED */}

              {selectedReturn.status === "Rejected" && (
                <div className="rounded-xl bg-red-500/5 p-4 text-center">
                  <XCircle
                    size={22}
                    className="mx-auto text-red-500"
                  />

                  <p className="mt-2 text-[12px] font-semibold text-red-500">
                    Return Request Rejected
                  </p>
                </div>
              )}
            </div>

            {/* MODAL FOOTER */}

            <div className="flex justify-end border-t border-gray-200 p-5 dark:border-[#292e39]">
              <button
                type="button"
                onClick={() => {
                  setSelectedReturn(null);
                  setRejectionReason("");
                }}
                className="rounded-xl border border-gray-200 px-5 py-2.5 text-[11px] font-semibold text-gray-600 transition hover:border-orange-500 hover:text-orange-500 dark:border-[#303644] dark:text-gray-300"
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
