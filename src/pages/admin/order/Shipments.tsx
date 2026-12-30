
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Truck,
  Package,
  CheckCircle2,
  Clock3,
  MapPin,
  ArrowUpRight,
  ArrowLeft,
  RefreshCw,
  X,
  CalendarDays,
  User,
  PackageCheck,
  Navigation,
  Save,
} from "lucide-react";
import { Link } from "react-router-dom";

import {
  getAllShipments,
  getShipmentById,
  updateShipmentStatus,
} from "@/services/Admin/ShipmentService";

import type {
  ShipmentData,
  ShipmentStatus,
  ShipmentFilterParams,
  ShipmentPageResponse,
  UpdateShipmentStatusRequest,
} from "@/model/ShipmentData";

/* =========================================================
   TYPES
========================================================= */

interface Shipment {
  uuid: string;
  id: string;
  orderId: string;
  orderNumber: string;
  trackingId: string;
  customer: string;
  email: string;
  courier: string;
  shippingDate: string;
  estimatedDelivery: string;
  status: ShipmentStatus;
  origin: string;
  destination: string;
  items: number;
  trackingUrl: string;
}

/* =========================================================
   STATUS OPTIONS
========================================================= */

const shipmentStatuses: ShipmentStatus[] = [
  "CONFIRMED",
  "PROCESSING",
  "PACKED",
  "SHIPPED",
  "IN_TRANSIT",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "FAILED",
  "CANCELLED",
  "RETURN_REQUESTED",
  "RETURNED",
  "REFUNDED",
];

const statusLabels: Record<ShipmentStatus, string> = {
  CONFIRMED: "Confirmed",
  PROCESSING: "Processing",
  PACKED: "Packed",
  SHIPPED: "Shipped",
  IN_TRANSIT: "In Transit",
  OUT_FOR_DELIVERY: "Out for Delivery",
  DELIVERED: "Delivered",
  FAILED: "Failed",
  CANCELLED: "Cancelled",
  RETURN_REQUESTED: "Return Requested",
  RETURNED: "Returned",
  REFUNDED: "Refunded",
};

/* =========================================================
   HELPERS
========================================================= */

const formatDate = (date?: string | null) => {
  if (!date) return "N/A";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return date;

  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const mapShipment = (data: ShipmentData): Shipment => ({
  uuid: data.id,
  id: data.shipmentNumber || data.id,
  orderId: data.orderNumber || data.orderId,
  orderNumber: data.orderNumber || data.orderId,
  trackingId: data.trackingNumber || "N/A",
  customer: data.customerName || "N/A",
  email: data.customerEmail || "N/A",
  courier: data.courierName || "N/A",
  shippingDate: data.shippedAt || "",
  estimatedDelivery: data.estimatedDeliveryAt || "",
  status: data.shipmentStatus,
  origin: data.origin || "Not available",
  destination: data.destination || "Not available",
  items: data.itemsCount ?? 0,
  trackingUrl: data.trackingUrl || "",
});

function getStatusStyle(status: ShipmentStatus) {
  switch (status) {
    case "DELIVERED":
      return "bg-emerald-500/10 text-emerald-500";

    case "IN_TRANSIT":
    case "SHIPPED":
      return "bg-blue-500/10 text-blue-500";

    case "OUT_FOR_DELIVERY":
    case "RETURN_REQUESTED":
      return "bg-purple-500/10 text-purple-500";

    case "FAILED":
    case "CANCELLED":
      return "bg-red-500/10 text-red-500";

    case "PACKED":
    case "PROCESSING":
      return "bg-orange-500/10 text-orange-500";

    case "RETURNED":
    case "REFUNDED":
      return "bg-gray-500/10 text-gray-500";

    case "CONFIRMED":
    default:
      return "bg-yellow-500/10 text-yellow-500";
  }
}

function getStatusIcon(status: ShipmentStatus) {
  switch (status) {
    case "DELIVERED":
      return <CheckCircle2 size={13} />;

    case "IN_TRANSIT":
    case "SHIPPED":
    case "OUT_FOR_DELIVERY":
      return <Truck size={13} />;

    case "FAILED":
    case "CANCELLED":
      return <Clock3 size={13} />;

    case "PACKED":
    case "PROCESSING":
    case "RETURNED":
    case "REFUNDED":
    case "RETURN_REQUESTED":
      return <PackageCheck size={13} />;

    case "CONFIRMED":
    default:
      return <CheckCircle2 size={13} />;
  }
}

/* =========================================================
   MAIN COMPONENT
========================================================= */

export default function Shipments() {
  const [shipments, setShipments] = useState<Shipment[]>([]);

  const [search, setSearch] = useState("");

  const [statusFilter, setStatusFilter] =
    useState<"All" | ShipmentStatus>("All");

  const [selectedShipment, setSelectedShipment] =
    useState<Shipment | null>(null);

  const [editStatus, setEditStatus] =
    useState<ShipmentStatus>("CONFIRMED");

  const [remarks, setRemarks] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const [page, setPage] = useState(0);
  const [pageSize] = useState(10);

  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  /* =====================================================
     FETCH SHIPMENTS
  ===================================================== */

  const fetchShipments = async () => {
    try {
      setLoading(true);
      setError("");

      const params: ShipmentFilterParams = {
        page,
        size: pageSize,

        ...(statusFilter !== "All"
          ? { status: statusFilter }
          : {}),

        ...(search.trim()
          ? /^ORD[-_]/i.test(search.trim())
            ? { orderNumber: search.trim() }
            : { shipmentNumber: search.trim() }
          : {}),
      };

      const response =
        (await getAllShipments(params)) as ShipmentPageResponse;

      setShipments(
        (response.content || []).map(mapShipment)
      );

      setTotalElements(response.totalElements ?? 0);
      setTotalPages(response.totalPages ?? 0);
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to load shipments."
      );

      setShipments([]);
      setTotalElements(0);
      setTotalPages(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      fetchShipments();
    }, 300);

    return () => window.clearTimeout(timer);
  }, [page, pageSize, search, statusFilter]);

  /* =====================================================
     STATISTICS
  ===================================================== */

  const totalShipments = totalElements;

  // Counts below are for the currently loaded page.
  // Backend stats API can make these global later.

  const inTransit = shipments.filter((item) =>
    ["IN_TRANSIT", "SHIPPED", "OUT_FOR_DELIVERY"].includes(
      item.status
    )
  ).length;

  const delivered = shipments.filter(
    (item) => item.status === "DELIVERED"
  ).length;

  const awaitingDispatch = shipments.filter((item) =>
    ["CONFIRMED", "PROCESSING", "PACKED"].includes(item.status)
  ).length;

  const filteredShipments = useMemo(
    () => shipments,
    [shipments]
  );

  /* =====================================================
     UPDATE SHIPMENT STATUS
  ===================================================== */

  const handleUpdateStatus = async () => {
    if (!selectedShipment) return;

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const payload: UpdateShipmentStatusRequest = {
        shipmentStatus: editStatus,

        ...(remarks.trim()
          ? { remarks: remarks.trim() }
          : {}),
      };

      await updateShipmentStatus(
        selectedShipment.uuid,
        payload
      );

      setMessage("Shipment status updated successfully.");

      setSelectedShipment(null);
      setRemarks("");

      await fetchShipments();
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to update shipment status."
      );
    } finally {
      setSaving(false);
    }
  };

  /* =====================================================
     OPEN UPDATE MODAL
  ===================================================== */

  const openUpdateModal = async (shipment: Shipment) => {
    setSelectedShipment(shipment);
    setEditStatus(shipment.status);
    setRemarks("");
    setError("");

    try {
      setDetailsLoading(true);

      const response = (await getShipmentById(
        shipment.uuid
      )) as ShipmentData;

      setSelectedShipment(mapShipment(response));
      setEditStatus(response.shipmentStatus);
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to load shipment details."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  /* =====================================================
     RESET FILTERS
  ===================================================== */

  const handleReset = () => {
    setSearch("");
    setStatusFilter("All");
    setPage(0);
  };

  /* =====================================================
     STAT CARDS
  ===================================================== */

  const stats = [
    {
      title: "Total Shipments",
      value: totalShipments,
      description: "All shipment records",
      icon: <Package size={19} />,
      iconClass: "bg-orange-500/10 text-orange-500",
    },
    {
      title: "In Transit",
      value: inTransit,
      description: "On current page",
      icon: <Truck size={19} />,
      iconClass: "bg-blue-500/10 text-blue-500",
    },
    {
      title: "Delivered",
      value: delivered,
      description: "On current page",
      icon: <CheckCircle2 size={19} />,
      iconClass: "bg-emerald-500/10 text-emerald-500",
    },
    {
      title: "Awaiting Dispatch",
      value: awaitingDispatch,
      description: "On current page",
      icon: <Clock3 size={19} />,
      iconClass: "bg-yellow-500/10 text-yellow-500",
    },
  ];

  /* =====================================================
     UI
  ===================================================== */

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

            <h1 className="text-2xl font-bold tracking-tight">
              Shipments
            </h1>

            <p className="mt-1 text-[11px] text-gray-500 dark:text-gray-400">
              Manage deliveries, shipment tracking and courier
              information.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-orange-500/20 bg-orange-500/5 px-4 py-3">
            <Truck size={16} className="text-orange-500" />

            <span className="text-[10px] font-semibold text-orange-500">
              Shipment Management
            </span>
          </div>
        </div>

        {/* SUCCESS MESSAGE */}

        {message && (
          <div className="mb-5 flex items-center justify-between rounded-xl border border-emerald-500/20 bg-emerald-500/5 px-4 py-3">
            <p className="text-[11px] text-emerald-500">
              {message}
            </p>

            <button
              type="button"
              onClick={() => setMessage("")}
              className="text-gray-400 hover:text-red-500"
              aria-label="Close notification"
            >
              <X size={15} />
            </button>
          </div>
        )}

        {/* ERROR MESSAGE */}

        {error && (
          <div className="mb-5 flex items-center justify-between rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-3">
            <p className="text-[11px] text-red-500">
              {error}
            </p>

            <button
              type="button"
              onClick={() => setError("")}
              aria-label="Close error"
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
              className="rounded-2xl border border-gray-200 bg-white p-4 transition-all hover:-translate-y-1 hover:shadow-lg dark:border-white/10 dark:bg-[#0d1017]"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[11px] font-medium text-gray-500 dark:text-gray-400">
                    {stat.title}
                  </p>

                  <h2 className="mt-2 text-xl font-bold">
                    {stat.value}
                  </h2>

                  <p className="mt-1 text-[10px] text-gray-400">
                    {stat.description}
                  </p>
                </div>

                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${stat.iconClass}`}
                >
                  {stat.icon}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* SHIPMENT LIST */}

        <div className="rounded-2xl border border-gray-200 bg-white dark:border-white/10 dark:bg-[#0d1017]">

          {/* TABLE HEADER */}

          <div className="flex flex-col gap-4 border-b border-gray-200 p-4 dark:border-white/10 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-[15px] font-bold">
                All Shipments
              </h2>

              <p className="mt-1 text-[10px] text-gray-500 dark:text-gray-400">
                View and manage all order shipments.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">

              {/* SEARCH */}

              <div className="relative">
                <Search
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(0);
                  }}
                  placeholder="Search shipments..."
                  className="h-9 w-full rounded-xl border border-gray-200 bg-gray-50 pl-9 pr-4 text-[11px] outline-none transition focus:border-orange-500 sm:w-[220px] dark:border-white/10 dark:bg-white/[0.03]"
                />
              </div>

              {/* STATUS FILTER */}

              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(
                    e.target.value as "All" | ShipmentStatus
                  );
                  setPage(0);
                }}
                className="h-9 rounded-xl border border-gray-200 bg-gray-50 px-3 text-[11px] outline-none focus:border-orange-500 dark:border-white/10 dark:bg-[#11151d] dark:text-white"
              >
                <option value="All">All Status</option>

                {shipmentStatuses.map((status) => (
                  <option key={status} value={status}>
                    {statusLabels[status]}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex h-9 items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 text-[11px] font-semibold transition hover:border-orange-500 hover:text-orange-500 dark:border-white/10"
              >
                <RefreshCw size={13} />
                Reset
              </button>
            </div>
          </div>

          {/* TABLE */}

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/70 dark:border-white/5 dark:bg-white/[0.02]">
                  <th className="px-5 py-3 text-[10px] font-semibold uppercase tracking-wider text-gray-500">
                    Shipment / Order
                  </th>

                  <th className="px-5 py-3 text-[10px] font-semibold uppercase tracking-wider text-gray-500">
                    Customer
                  </th>

                  <th className="px-5 py-3 text-[10px] font-semibold uppercase tracking-wider text-gray-500">
                    Courier
                  </th>

                  <th className="px-5 py-3 text-[10px] font-semibold uppercase tracking-wider text-gray-500">
                    Tracking ID
                  </th>

                  <th className="px-5 py-3 text-[10px] font-semibold uppercase tracking-wider text-gray-500">
                    Delivery Date
                  </th>

                  <th className="px-5 py-3 text-[10px] font-semibold uppercase tracking-wider text-gray-500">
                    Status
                  </th>

                  <th className="px-5 py-3 text-right text-[10px] font-semibold uppercase tracking-wider text-gray-500">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody>
                {loading && (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-5 py-10 text-center text-[11px] text-gray-500"
                    >
                      Loading shipments...
                    </td>
                  </tr>
                )}

                {!loading &&
                  filteredShipments.map((shipment) => (
                    <tr
                      key={shipment.uuid}
                      className="border-b border-gray-100 transition-colors hover:bg-gray-50/70 dark:border-white/5 dark:hover:bg-white/[0.02]"
                    >
                      {/* SHIPMENT ID */}

                      <td className="px-5 py-3.5">
                        <div>
                          <p className="text-[11px] font-bold text-orange-500">
                            {shipment.id}
                          </p>

                          <p className="mt-1 text-[10px] text-gray-500">
                            {shipment.orderId}
                          </p>
                        </div>
                      </td>

                      {/* CUSTOMER */}

                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-orange-500/10 text-[10px] font-bold text-orange-500">
                            {shipment.customer
                              .split(" ")
                              .map((word) => word[0])
                              .join("")
                              .slice(0, 2)}
                          </div>

                          <div>
                            <p className="text-[11px] font-semibold">
                              {shipment.customer}
                            </p>

                            <p className="mt-1 text-[10px] text-gray-500">
                              {shipment.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* COURIER */}

                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          <Truck
                            size={14}
                            className="text-gray-400"
                          />

                          <span className="text-[11px] font-medium">
                            {shipment.courier}
                          </span>
                        </div>
                      </td>

                      {/* TRACKING ID */}

                      <td className="px-5 py-3.5">
                        <p className="text-[11px] font-medium">
                          {shipment.trackingId}
                        </p>

                        <p className="mt-1 text-[10px] text-gray-500">
                          {shipment.items} Items
                        </p>
                      </td>

                      {/* DELIVERY DATE */}

                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          <CalendarDays
                            size={13}
                            className="text-gray-400"
                          />

                          <span className="text-[11px]">
                            {formatDate(shipment.estimatedDelivery)}
                          </span>
                        </div>
                      </td>

                      {/* STATUS */}

                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-semibold ${getStatusStyle(
                            shipment.status
                          )}`}
                        >
                          {getStatusIcon(shipment.status)}
                          {statusLabels[shipment.status]}
                        </span>
                      </td>

                      {/* ACTION */}

                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => openUpdateModal(shipment)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-[10px] font-semibold transition hover:border-orange-500 hover:text-orange-500 dark:border-white/10"
                        >
                          Manage
                          <ArrowUpRight size={12} />
                        </button>
                      </td>
                    </tr>
                  ))}

                {/* EMPTY STATE */}

                {!loading && filteredShipments.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-5 py-14 text-center">
                      <Package
                        size={28}
                        className="mx-auto text-gray-400"
                      />

                      <p className="mt-3 text-[12px] font-semibold">
                        No shipments found
                      </p>

                      <p className="mt-1 text-[10px] text-gray-500">
                        Try changing your search or status filter.
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* FOOTER */}

          <div className="flex flex-col gap-2 border-t border-gray-100 px-5 py-3 dark:border-white/10 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[10px] text-gray-500">
              Showing {filteredShipments.length} of {totalElements} shipments
            </p>

            <div className="flex items-center gap-3">
              <button
                type="button"
                disabled={page <= 0 || loading}
                onClick={() =>
                  setPage((current) => Math.max(0, current - 1))
                }
                className="rounded-lg border border-gray-200 px-3 py-1.5 text-[10px] disabled:opacity-40 dark:border-white/10"
              >
                Previous
              </button>

              <span className="text-[10px] text-gray-500">
                Page {totalPages === 0 ? 0 : page + 1} of {totalPages}
              </span>

              <button
                type="button"
                disabled={page + 1 >= totalPages || loading}
                onClick={() => setPage((current) => current + 1)}
                className="rounded-lg border border-gray-200 px-3 py-1.5 text-[10px] disabled:opacity-40 dark:border-white/10"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* =====================================================
          SHIPMENT DETAILS / UPDATE MODAL
      ===================================================== */}

      {selectedShipment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-gray-200 bg-white shadow-2xl dark:border-white/10 dark:bg-[#11151d]">

            {/* MODAL HEADER */}

            <div className="flex items-center justify-between border-b border-gray-100 p-4 dark:border-white/10">
              <div>
                <h2 className="text-[15px] font-bold">
                  Shipment Details
                </h2>

                <p className="mt-1 text-[10px] text-gray-500">
                  {selectedShipment.id}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedShipment(null)}
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-gray-100 text-gray-500 transition hover:bg-red-500/10 hover:text-red-500 dark:bg-white/5"
                aria-label="Close shipment details"
              >
                <X size={15} />
              </button>
            </div>

            {/* MODAL BODY */}

            <div className="space-y-4 p-4">
              {detailsLoading && (
                <p className="text-[11px] text-gray-500">
                  Loading shipment details...
                </p>
              )}

              {/* ORDER INFO */}

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-gray-50 p-3 dark:bg-white/[0.03]">
                  <p className="text-[10px] text-gray-500">
                    Order ID
                  </p>

                  <p className="mt-1.5 text-[11px] font-bold">
                    {selectedShipment.orderId}
                  </p>
                </div>

                <div className="rounded-xl bg-gray-50 p-3 dark:bg-white/[0.03]">
                  <p className="text-[10px] text-gray-500">
                    Tracking ID
                  </p>

                  <p className="mt-1.5 break-all text-[11px] font-bold">
                    {selectedShipment.trackingId}
                  </p>
                </div>
              </div>

              {/* CUSTOMER */}

              <div>
                <p className="mb-2 text-[10px] font-semibold text-gray-500">
                  Customer Information
                </p>

                <div className="flex items-center gap-3 rounded-xl border border-gray-100 p-3 dark:border-white/10">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-orange-500/10 text-orange-500">
                    <User size={15} />
                  </div>

                  <div>
                    <p className="text-[11px] font-semibold">
                      {selectedShipment.customer}
                    </p>

                    <p className="mt-1 text-[10px] text-gray-500">
                      {selectedShipment.email}
                    </p>
                  </div>
                </div>
              </div>

              {/* COURIER */}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="mb-1.5 text-[10px] text-gray-500">
                    Courier Partner
                  </p>

                  <p className="text-[11px] font-semibold">
                    {selectedShipment.courier}
                  </p>
                </div>

                <div>
                  <p className="mb-1.5 text-[10px] text-gray-500">
                    Total Items
                  </p>

                  <p className="text-[11px] font-semibold">
                    {selectedShipment.items}
                  </p>
                </div>
              </div>

              {/* ROUTE */}

              <div className="rounded-xl border border-gray-100 p-3 dark:border-white/10">
                <p className="mb-3 text-[10px] font-semibold">
                  Shipment Route
                </p>

                <div className="flex items-center gap-3">
                  <MapPin
                    size={15}
                    className="text-orange-500"
                  />

                  <div>
                    <p className="text-[10px] text-gray-500">
                      Origin
                    </p>

                    <p className="text-[11px] font-semibold">
                      {selectedShipment.origin}
                    </p>
                  </div>
                </div>

                <div className="ml-2 my-2 h-4 border-l border-dashed border-gray-300 dark:border-white/20" />

                <div className="flex items-center gap-3">
                  <Navigation
                    size={15}
                    className="text-emerald-500"
                  />

                  <div>
                    <p className="text-[10px] text-gray-500">
                      Destination
                    </p>

                    <p className="text-[11px] font-semibold">
                      {selectedShipment.destination}
                    </p>
                  </div>
                </div>
              </div>

              {/* DATES */}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-[10px] text-gray-500">
                    Shipping Date
                  </p>

                  <p className="mt-1 text-[11px] font-semibold">
                    {formatDate(selectedShipment.shippingDate)}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] text-gray-500">
                    Estimated Delivery
                  </p>

                  <p className="mt-1 text-[11px] font-semibold">
                    {formatDate(selectedShipment.estimatedDelivery)}
                  </p>
                </div>
              </div>

              {/* UPDATE REMARKS */}

              <div>
                <label className="mb-2 block text-[10px] font-semibold">
                  Update Remarks
                </label>

                <textarea
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  rows={2}
                  maxLength={500}
                  placeholder="Enter shipment update remarks..."
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 p-3 text-[11px] outline-none focus:border-orange-500 dark:border-white/10 dark:bg-white/[0.03]"
                />
              </div>

              {/* STATUS UPDATE */}

              <div>
                <label className="mb-2 block text-[10px] font-semibold">
                  Update Shipment Status
                </label>

                <select
                  value={editStatus}
                  onChange={(e) =>
                    setEditStatus(e.target.value as ShipmentStatus)
                  }
                  disabled={detailsLoading || saving}
                  className="h-10 w-full rounded-xl border border-gray-200 bg-gray-50 px-3 text-[11px] outline-none focus:border-orange-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-white"
                >
                  {shipmentStatuses.map((status) => (
                    <option
                      key={status}
                      value={status}
                      className="text-gray-900"
                    >
                      {statusLabels[status]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* MODAL FOOTER */}

            <div className="flex justify-end gap-3 border-t border-gray-100 p-4 dark:border-white/10">
              <button
                type="button"
                onClick={() => setSelectedShipment(null)}
                className="rounded-xl border border-gray-200 px-4 py-2 text-[10px] font-semibold transition hover:bg-gray-50 dark:border-white/10 dark:hover:bg-white/5"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleUpdateStatus}
                disabled={saving || detailsLoading}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-red-500 px-4 py-2 text-[10px] font-semibold text-white shadow-lg shadow-orange-500/20 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Save size={13} />
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
