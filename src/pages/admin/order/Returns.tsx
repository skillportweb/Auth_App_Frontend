
import { useEffect, useMemo, useState } from "react";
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
  Eye,
  X,
  ArrowLeft,
  Mail,
  Phone,
  Truck,
  RefreshCw,
} from "lucide-react";

import {
  initialReturns,
  formatReturnCurrency,
  formatReturnDate,
  getReturnStatusLabel,
  type ReturnRequest,
  type ReturnStatus,
  type ReturnTimeline,
} from "@/model/ReturnData";

import {
  initialRefunds,
  REFUNDS_STORAGE_KEY,
  type RefundRequest,
  type RefundTimeline,
} from "@/model/RefundData";

const RETURNS_STORAGE_KEY = "admin_returns_v1";

type PickupForm = {
  courierName: string;
  trackingNumber: string;
  pickupDate: string;
};

const emptyPickupForm: PickupForm = {
  courierName: "",
  trackingNumber: "",
  pickupDate: "",
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const stored = localStorage.getItem(key);
    if (!stored) return fallback;

    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) ? (parsed as T) : fallback;
  } catch {
    return fallback;
  }
}

function getStatusStyle(status: ReturnStatus) {
  switch (status) {
    case "APPROVED":
    case "PICKED_UP":
    case "INSPECTION_PASSED":
    case "REFUND_ELIGIBLE":
      return "bg-emerald-500/10 text-emerald-500";

    case "REJECTED":
    case "INSPECTION_FAILED":
      return "bg-red-500/10 text-red-500";

    case "PICKUP_SCHEDULED":
    case "IN_TRANSIT":
      return "bg-blue-500/10 text-blue-500";

    case "RECEIVED":
    case "INSPECTION_PENDING":
      return "bg-purple-500/10 text-purple-500";

    case "CLOSED":
      return "bg-gray-500/10 text-gray-500";

    default:
      return "bg-yellow-500/10 text-yellow-500";
  }
}

function getStatusIcon(status: ReturnStatus) {
  switch (status) {
    case "APPROVED":
    case "PICKED_UP":
    case "INSPECTION_PASSED":
    case "REFUND_ELIGIBLE":
      return <CheckCircle2 size={13} />;

    case "REJECTED":
    case "INSPECTION_FAILED":
      return <XCircle size={13} />;

    case "PICKUP_SCHEDULED":
    case "IN_TRANSIT":
      return <Truck size={13} />;

    default:
      return <Clock3 size={13} />;
  }
}

function createReturnTimeline(
  status: ReturnStatus,
  description: string,
  createdBy = "Admin"
): ReturnTimeline {
  return {
    id: `RT-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    status,
    description,
    createdAt: new Date().toISOString(),
    createdBy,
  };
}

function createRefundTimeline(
  status: RefundRequest["status"],
  description: string
): RefundTimeline {
  return {
    id: `RFT-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    status,
    description,
    createdAt: new Date().toISOString(),
    createdBy: "System",
  };
}

export default function Returns() {
  const [returns, setReturns] = useState<ReturnRequest[]>(() =>
    readStorage(RETURNS_STORAGE_KEY, initialReturns)
  );

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | ReturnStatus>(
    "All"
  );

  const [selectedReturn, setSelectedReturn] =
    useState<ReturnRequest | null>(null);

  const [message, setMessage] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");

  const [showPickupForm, setShowPickupForm] = useState(false);
  const [pickupForm, setPickupForm] =
    useState<PickupForm>(emptyPickupForm);

  useEffect(() => {
    localStorage.setItem(RETURNS_STORAGE_KEY, JSON.stringify(returns));
  }, [returns]);

  const totalReturns = returns.length;

  const pendingRequests = returns.filter(
    (item) => item.status === "REQUESTED"
  ).length;

  const approvedReturns = returns.filter(
    (item) =>
      item.status === "APPROVED" ||
      item.status === "PICKUP_SCHEDULED"
  ).length;

  const pickedUpReturns = returns.filter(
    (item) => item.status === "PICKED_UP"
  ).length;

  const rejectedReturns = returns.filter(
    (item) => item.status === "REJECTED"
  ).length;

  const filteredReturns = useMemo(() => {
    const searchValue = search.toLowerCase().trim();

    return returns.filter((item) => {
      const matchesSearch =
        item.id.toLowerCase().includes(searchValue) ||
        item.orderId.toLowerCase().includes(searchValue) ||
        item.customer.toLowerCase().includes(searchValue) ||
        item.product.toLowerCase().includes(searchValue) ||
        item.email.toLowerCase().includes(searchValue);

      const matchesStatus =
        statusFilter === "All" || item.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [returns, search, statusFilter]);

  const updateReturn = (
    id: string,
    changes: Partial<ReturnRequest>,
    description: string,
    successMessage: string
  ) => {
    setReturns((previous) =>
      previous.map((item) => {
        if (item.id !== id) return item;

        const nextStatus = changes.status ?? item.status;

        return {
          ...item,
          ...changes,
          timeline: [
            ...(item.timeline ?? []),
            createReturnTimeline(nextStatus, description),
          ],
        };
      })
    );

    setSelectedReturn((previous) => {
      if (!previous || previous.id !== id) return previous;

      const nextStatus = changes.status ?? previous.status;

      return {
        ...previous,
        ...changes,
        timeline: [
          ...(previous.timeline ?? []),
          createReturnTimeline(nextStatus, description),
        ],
      };
    });

    setMessage(successMessage);
    setShowPickupForm(false);
    setRejectionReason("");
  };

  const handleApproveReturn = () => {
    if (!selectedReturn) return;

    if (selectedReturn.status !== "REQUESTED") return;

    updateReturn(
      selectedReturn.id,
      { status: "APPROVED" },
      "Return request approved by admin.",
      "Return request approved successfully."
    );
  };

  const handleRejectReturn = () => {
    if (!selectedReturn) return;

    if (!rejectionReason.trim()) {
      setMessage("Please enter a rejection reason.");
      return;
    }

    if (selectedReturn.status !== "REQUESTED") return;

    updateReturn(
      selectedReturn.id,
      {
        status: "REJECTED",
        rejectionReason: rejectionReason.trim(),
      },
      `Return request rejected. Reason: ${rejectionReason.trim()}`,
      "Return request rejected successfully."
    );
  };

  const handleSchedulePickup = () => {
    if (!selectedReturn) return;

    if (
      !pickupForm.courierName.trim() ||
      !pickupForm.trackingNumber.trim() ||
      !pickupForm.pickupDate
    ) {
      setMessage("Please fill all pickup details.");
      return;
    }

    if (selectedReturn.status !== "APPROVED") return;

    updateReturn(
      selectedReturn.id,
      {
        status: "PICKUP_SCHEDULED",
        courierName: pickupForm.courierName.trim(),
        trackingNumber: pickupForm.trackingNumber.trim(),
        pickupDate: pickupForm.pickupDate,
      },
      `Pickup scheduled with ${pickupForm.courierName.trim()}. Tracking number: ${pickupForm.trackingNumber.trim()}.`,
      "Return pickup scheduled successfully."
    );

    setPickupForm(emptyPickupForm);
  };

  const createRefundForReturn = (returnItem: ReturnRequest) => {
    const existingRefunds = readStorage<RefundRequest[]>(
      REFUNDS_STORAGE_KEY,
      initialRefunds
    );

    // Prevent duplicate refund creation for the same return.
    const existingRefund = existingRefunds.find(
      (refund) => refund.returnId === returnItem.id
    );

    if (existingRefund) {
      return existingRefund.id;
    }

    const refundId = `REF-${Date.now()}`;

    const newRefund: RefundRequest = {
      id: refundId,
      returnId: returnItem.id,
      orderId: returnItem.orderId,

      customerId: returnItem.customerId,
      customer: returnItem.customer,
      email: returnItem.email,
      phone: returnItem.phone,

      productId: returnItem.productId,
      product: returnItem.product,
      sku: returnItem.sku,
      productImage: returnItem.productImage,
      quantity: returnItem.quantity,

      orderAmount: returnItem.orderAmount,
      refundAmount: returnItem.refundAmount,

      paymentMethod: "Original Payment Method",
      paymentStatus: "Paid",

      requestDate: new Date().toISOString(),
      status: "PENDING",

      timeline: [
        createRefundTimeline(
          "PENDING",
          `Refund created automatically after pickup confirmation for return ${returnItem.id}.`
        ),
      ],
    };

    localStorage.setItem(
      REFUNDS_STORAGE_KEY,
      JSON.stringify([...existingRefunds, newRefund])
    );

    return refundId;
  };

  const handleConfirmPickup = () => {
    if (!selectedReturn) return;

    if (selectedReturn.status !== "PICKUP_SCHEDULED") return;

    const pickedUpAt = new Date().toISOString();

    const refundId = createRefundForReturn(selectedReturn);

    updateReturn(
      selectedReturn.id,
      {
        status: "PICKED_UP",
        pickedUpAt,
        refundId,
      },
      `Product pickup confirmed. Refund ${refundId} created.`,
      `Pickup confirmed successfully. Refund ${refundId} created.`
    );
  };

  const handleReset = () => {
    setSearch("");
    setStatusFilter("All");
  };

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
      description: "Approved and awaiting pickup",
      icon: <CheckCircle2 size={20} />,
      iconClass: "bg-emerald-500/10 text-emerald-500",
    },
    {
      title: "Picked Up",
      value: pickedUpReturns,
      description: "Pickup confirmed",
      icon: <Package size={20} />,
      iconClass: "bg-blue-500/10 text-blue-500",
    },
  ];

  const closeModal = () => {
    setSelectedReturn(null);
    setShowPickupForm(false);
    setRejectionReason("");
    setPickupForm(emptyPickupForm);
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 dark:bg-[#08090b] dark:text-white">
      <div className="mx-auto max-w-[1600px]">

        {/* Header */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Link
              to="/admin/orders"
              className="mb-4 inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 text-[11px] font-semibold text-gray-700 transition-colors hover:border-orange-300 hover:text-orange-500 dark:border-white/10 dark:bg-[#0d1017] dark:text-gray-300"
            >
              <ArrowLeft size={15} />
              Back to Orders
            </Link>

            <h1 className="text-[24px] font-bold tracking-tight text-gray-900 dark:text-white">
              Returns Management
            </h1>

            <p className="mt-1 text-[11px] text-gray-500 dark:text-gray-400">
              Manage customer return requests and pickup confirmations.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-orange-500/20 bg-orange-500/5 px-4 py-2.5">
            <RotateCcw size={15} className="text-orange-500" />
            <span className="text-[11px] font-semibold text-orange-500">
              Return Management
            </span>
          </div>
        </div>

        {/* Message */}
        {message && (
          <div className="mb-5 flex items-center justify-between rounded-xl border border-orange-500/20 bg-orange-500/5 px-4 py-3">
            <p className="text-[11px] text-orange-500">{message}</p>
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

        {/* Statistics */}
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.title}
              className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-[#20242d] dark:bg-[#0d1017]"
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

                <div className={`rounded-xl p-3 ${stat.iconClass}`}>
                  {stat.icon}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Returns Table */}
        <div className="rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-[#20242d] dark:bg-[#0d1017]">
          <div className="flex flex-col gap-4 border-b border-gray-200 p-5 dark:border-[#20242d] lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-[15px] font-bold text-gray-900 dark:text-white">
                All Return Requests
              </h2>
              <p className="mt-1 text-[11px] text-gray-500 dark:text-gray-400">
                Review, approve and manage customer return requests.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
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
                  className="h-10 w-full rounded-xl border border-gray-200 bg-gray-50 pl-9 pr-4 text-[11px] text-gray-900 outline-none focus:border-orange-500 sm:w-[230px] dark:border-[#292e39] dark:bg-[#08090b] dark:text-white"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as "All" | ReturnStatus)
                }
                className="h-10 rounded-xl border border-gray-200 bg-gray-50 px-4 text-[11px] text-gray-700 outline-none focus:border-orange-500 dark:border-[#292e39] dark:bg-[#08090b] dark:text-gray-300"
              >
                <option value="All">All Return Status</option>
                {[
                  "REQUESTED",
                  "APPROVED",
                  "REJECTED",
                  "PICKUP_SCHEDULED",
                  "PICKED_UP",
                  "IN_TRANSIT",
                  "RECEIVED",
                  "INSPECTION_PENDING",
                  "INSPECTION_PASSED",
                  "INSPECTION_FAILED",
                  "REFUND_ELIGIBLE",
                  "CLOSED",
                ].map((status) => (
                  <option key={status} value={status}>
                    {getReturnStatusLabel(status as ReturnStatus)}
                  </option>
                ))}
              </select>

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

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1150px] text-left">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/70 dark:border-[#20242d] dark:bg-[#11151e]">
                  {[
                    "Return / Order ID",
                    "Customer",
                    "Product",
                    "Return Reason",
                    "Refund Amount",
                    "Request Date",
                    "Return Status",
                    "Action",
                  ].map((heading) => (
                    <th
                      key={heading}
                      className="whitespace-nowrap px-5 py-4 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100 dark:divide-[#20242d]">
                {filteredReturns.map((item) => (
                  <tr
                    key={item.id}
                    className="transition-colors hover:bg-gray-50 dark:hover:bg-[#151a24]"
                  >
                    <td className="whitespace-nowrap px-5 py-4">
                      <p className="text-[11px] font-semibold text-orange-500">
                        {item.id}
                      </p>
                      <p className="mt-1 text-[10px] text-gray-500">
                        {item.orderId}
                      </p>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-orange-500/10 text-[10px] font-bold text-orange-500">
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

                    <td className="whitespace-nowrap px-5 py-4">
                      <p className="text-[11px] font-medium text-gray-900 dark:text-white">
                        {item.product}
                      </p>
                      <p className="mt-1 text-[10px] text-gray-500">
                        Qty: {item.quantity}
                      </p>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      <span className="text-[11px] text-gray-700 dark:text-gray-300">
                        {item.reason}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      <p className="text-[11px] font-semibold text-gray-900 dark:text-white">
                        {formatReturnCurrency(item.refundAmount)}
                      </p>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      <div className="flex items-center gap-2">
                        <CalendarDays size={12} className="text-gray-400" />
                        <span className="text-[11px] text-gray-600 dark:text-gray-300">
                          {formatReturnDate(item.requestDate)}
                        </span>
                      </div>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-semibold ${getStatusStyle(item.status)}`}
                      >
                        {getStatusIcon(item.status)}
                        {getReturnStatusLabel(item.status)}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedReturn(item);
                          setRejectionReason("");
                          setShowPickupForm(false);
                          setPickupForm(emptyPickupForm);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2 text-[11px] font-semibold text-gray-600 transition hover:border-orange-500 hover:text-orange-500 dark:border-[#303644] dark:text-gray-300"
                      >
                        <Eye size={13} />
                        View
                      </button>
                    </td>
                  </tr>
                ))}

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

      {/* Return Details Modal */}
      {selectedReturn && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-gray-200 bg-white shadow-2xl dark:border-[#292e39] dark:bg-[#0d1017]">

            {/* Modal Header */}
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
                onClick={closeModal}
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-gray-100 text-gray-500 transition hover:bg-red-500/10 hover:text-red-500 dark:bg-white/5"
                aria-label="Close modal"
              >
                <X size={16} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="space-y-5 p-5">

              {/* Status */}
              <div className="flex items-center justify-between rounded-xl bg-gray-50 p-4 dark:bg-white/[0.03]">
                <div>
                  <p className="text-[10px] text-gray-500">
                    Current Return Status
                  </p>
                  <p className="mt-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold ${getStatusStyle(selectedReturn.status)}`}
                    >
                      {getStatusIcon(selectedReturn.status)}
                      {getReturnStatusLabel(selectedReturn.status)}
                    </span>
                  </p>
                </div>
                <RotateCcw size={22} className="text-orange-500" />
              </div>

              {/* Customer */}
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

              {/* Order Details */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-[10px] text-gray-500">Order ID</p>
                  <p className="mt-1 text-[11px] font-semibold text-gray-900 dark:text-white">
                    {selectedReturn.orderId}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] text-gray-500">Product SKU</p>
                  <p className="mt-1 text-[11px] font-semibold text-gray-900 dark:text-white">
                    {selectedReturn.sku}
                  </p>
                </div>
              </div>

              {/* Product */}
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
                  Order Amount: {formatReturnCurrency(selectedReturn.orderAmount)}
                </p>
              </div>

              {/* Return Reason */}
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

              {/* Rejection Reason */}
              {selectedReturn.status === "REJECTED" &&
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

              {/* Pickup Details */}
              {selectedReturn.courierName && (
                <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-4">
                  <p className="mb-3 text-[11px] font-semibold text-blue-500">
                    Pickup Information
                  </p>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-[10px] text-gray-500">Courier</p>
                      <p className="mt-1 text-[11px] font-semibold text-gray-900 dark:text-white">
                        {selectedReturn.courierName}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] text-gray-500">
                        Tracking Number
                      </p>
                      <p className="mt-1 text-[11px] font-semibold text-gray-900 dark:text-white">
                        {selectedReturn.trackingNumber || "N/A"}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] text-gray-500">Pickup Date</p>
                      <p className="mt-1 text-[11px] font-semibold text-gray-900 dark:text-white">
                        {formatReturnDate(selectedReturn.pickupDate)}
                      </p>
                    </div>

                    {selectedReturn.pickedUpAt && (
                      <div>
                        <p className="text-[10px] text-gray-500">
                          Picked Up At
                        </p>
                        <p className="mt-1 text-[11px] font-semibold text-gray-900 dark:text-white">
                          {formatReturnDate(selectedReturn.pickedUpAt)}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Refund Amount */}
              <div className="grid grid-cols-2 gap-4 rounded-xl bg-emerald-500/5 p-4">
                <div>
                  <p className="text-[10px] text-gray-500">
                    Expected Refund Amount
                  </p>
                  <p className="mt-2 text-[16px] font-bold text-emerald-500">
                    {formatReturnCurrency(selectedReturn.refundAmount)}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] text-gray-500">Request Date</p>
                  <p className="mt-2 text-[11px] font-semibold text-gray-900 dark:text-white">
                    {formatReturnDate(selectedReturn.requestDate)}
                  </p>
                </div>
              </div>

              {/* Refund Record */}
              {selectedReturn.refundId && (
                <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4">
                  <p className="text-[11px] font-semibold text-emerald-500">
                    Refund Record Created
                  </p>
                  <p className="mt-2 text-[12px] font-bold text-gray-900 dark:text-white">
                    {selectedReturn.refundId}
                  </p>
                  <p className="mt-1 text-[10px] text-gray-500">
                    View the refund details in the Refunds Management module.
                  </p>
                </div>
              )}

              {/* Rejection Input */}
              {selectedReturn.status === "REQUESTED" && (
                <div>
                  <label className="mb-2 block text-[11px] font-semibold text-gray-700 dark:text-gray-300">
                    Rejection Reason (required if rejecting)
                  </label>
                  <textarea
                    rows={2}
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    placeholder="Enter reason if rejecting this return..."
                    className="w-full resize-y rounded-xl border border-gray-200 bg-gray-50 p-3 text-[11px] text-gray-900 outline-none focus:border-orange-500 dark:border-[#292e39] dark:bg-[#08090b] dark:text-white"
                  />
                </div>
              )}

              {/* Approve / Reject */}
              {selectedReturn.status === "REQUESTED" && (
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={handleRejectReturn}
                    className="flex-1 rounded-xl border border-red-500/20 px-4 py-2.5 text-[11px] font-semibold text-red-500 transition hover:bg-red-500/10"
                  >
                    <span className="inline-flex items-center justify-center gap-2">
                      <XCircle size={13} />
                      Reject Return
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={handleApproveReturn}
                    className="flex-1 rounded-xl bg-gradient-to-r from-orange-500 to-red-500 px-4 py-2.5 text-[11px] font-semibold text-white shadow-lg shadow-orange-500/20 transition hover:-translate-y-0.5"
                  >
                    <span className="inline-flex items-center justify-center gap-2">
                      <CheckCircle2 size={13} />
                      Approve Return
                    </span>
                  </button>
                </div>
              )}

              {/* Approved: Schedule Pickup */}
              {selectedReturn.status === "APPROVED" && (
                <div className="space-y-3">
                  <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-4">
                    <p className="text-[11px] font-semibold text-blue-500">
                      Return Approved
                    </p>
                    <p className="mt-1 text-[11px] text-gray-500">
                      Enter courier details to schedule the product pickup.
                    </p>
                  </div>

                  {!showPickupForm ? (
                    <button
                      type="button"
                      onClick={() => setShowPickupForm(true)}
                      className="w-full rounded-xl bg-gradient-to-r from-orange-500 to-red-500 px-4 py-2.5 text-[11px] font-semibold text-white transition hover:opacity-90"
                    >
                      <span className="inline-flex items-center justify-center gap-2">
                        <Truck size={14} />
                        Schedule Pickup
                      </span>
                    </button>
                  ) : (
                    <div className="space-y-3 rounded-xl border border-gray-200 p-4 dark:border-[#292e39]">
                      <div>
                        <label className="mb-2 block text-[10px] font-semibold text-gray-600 dark:text-gray-300">
                          Courier Name
                        </label>
                        <input
                          value={pickupForm.courierName}
                          onChange={(e) =>
                            setPickupForm((prev) => ({
                              ...prev,
                              courierName: e.target.value,
                            }))
                          }
                          placeholder="e.g. DELHIVERY"
                          className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50 px-3 text-[11px] outline-none focus:border-orange-500 dark:border-[#292e39] dark:bg-[#08090b]"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-[10px] font-semibold text-gray-600 dark:text-gray-300">
                          Tracking Number
                        </label>
                        <input
                          value={pickupForm.trackingNumber}
                          onChange={(e) =>
                            setPickupForm((prev) => ({
                              ...prev,
                              trackingNumber: e.target.value,
                            }))
                          }
                          placeholder="Enter tracking number"
                          className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50 px-3 text-[11px] outline-none focus:border-orange-500 dark:border-[#292e39] dark:bg-[#08090b]"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-[10px] font-semibold text-gray-600 dark:text-gray-300">
                          Pickup Date
                        </label>
                        <input
                          type="date"
                          min={new Date().toISOString().split("T")[0]}
                          value={pickupForm.pickupDate}
                          onChange={(e) =>
                            setPickupForm((prev) => ({
                              ...prev,
                              pickupDate: e.target.value,
                            }))
                          }
                          className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50 px-3 text-[11px] outline-none focus:border-orange-500 dark:border-[#292e39] dark:bg-[#08090b]"
                        />
                      </div>

                      <div className="flex gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => {
                            setShowPickupForm(false);
                            setPickupForm(emptyPickupForm);
                          }}
                          className="flex-1 rounded-lg border border-gray-200 px-3 py-2 text-[11px] font-semibold text-gray-600 dark:border-[#303644] dark:text-gray-300"
                        >
                          Cancel
                        </button>

                        <button
                          type="button"
                          onClick={handleSchedulePickup}
                          className="flex-1 rounded-lg bg-gradient-to-r from-orange-500 to-red-500 px-3 py-2 text-[11px] font-semibold text-white"
                        >
                          Confirm Schedule
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Pickup Scheduled */}
              {selectedReturn.status === "PICKUP_SCHEDULED" && (
                <div className="space-y-3">
                  <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-4">
                    <p className="text-[11px] font-semibold text-blue-500">
                      Pickup Scheduled
                    </p>
                    <p className="mt-1 text-[11px] text-gray-500">
                      Confirm only after the courier has collected the product
                      from the customer.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleConfirmPickup}
                    className="w-full rounded-xl bg-gradient-to-r from-orange-500 to-red-500 px-4 py-2.5 text-[11px] font-semibold text-white transition hover:opacity-90"
                  >
                    <span className="inline-flex items-center justify-center gap-2">
                      <CheckCircle2 size={14} />
                      Confirm Picked Up
                    </span>
                  </button>
                </div>
              )}

              {/* Picked Up */}
              {selectedReturn.status === "PICKED_UP" && (
                <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4 text-center">
                  <CheckCircle2
                    size={24}
                    className="mx-auto text-emerald-500"
                  />
                  <p className="mt-2 text-[12px] font-semibold text-emerald-500">
                    Product Picked Up Successfully
                  </p>
                  <p className="mt-1 text-[11px] text-gray-500">
                    {selectedReturn.refundId
                      ? `Refund ${selectedReturn.refundId} has been created.`
                      : "The pickup is confirmed. Check the Refunds module for the refund record."}
                  </p>
                </div>
              )}

              {/* Rejected */}
              {selectedReturn.status === "REJECTED" && (
                <div className="rounded-xl bg-red-500/5 p-4 text-center">
                  <XCircle size={22} className="mx-auto text-red-500" />
                  <p className="mt-2 text-[12px] font-semibold text-red-500">
                    Return Request Rejected
                  </p>
                </div>
              )}

              {/* Timeline */}
              {selectedReturn.timeline?.length > 0 && (
                <div>
                  <p className="mb-3 text-[11px] font-semibold text-gray-500 dark:text-gray-400">
                    Return Timeline
                  </p>

                  <div className="space-y-3">
                    {[...selectedReturn.timeline]
                      .reverse()
                      .map((event) => (
                        <div key={event.id} className="flex gap-3">
                          <div className="mt-1 h-2 w-2 shrink-0 rounded-full bg-orange-500" />
                          <div>
                            <p className="text-[11px] font-semibold text-gray-900 dark:text-white">
                              {getReturnStatusLabel(event.status)}
                            </p>
                            <p className="mt-1 text-[10px] leading-5 text-gray-500">
                              {event.description}
                            </p>
                            <p className="mt-1 text-[9px] text-gray-400">
                              {formatReturnDate(event.createdAt)} ·{" "}
                              {event.createdBy}
                            </p>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex justify-end border-t border-gray-200 p-5 dark:border-[#292e39]">
              <button
                type="button"
                onClick={closeModal}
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
