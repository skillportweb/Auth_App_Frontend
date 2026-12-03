import { useMemo, useState } from "react";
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

/* =========================================================
   TYPES
========================================================= */

type ShipmentStatus =
  | "Pending"
  | "Ready to Ship"
  | "Shipped"
  | "In Transit"
  | "Out for Delivery"
  | "Delivered"
  | "Delayed";

interface Shipment {
  id: string;
  orderId: string;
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
}

/* =========================================================
   DUMMY DATA
========================================================= */

const initialShipments: Shipment[] = [
  {
    id: "SHP-1001",
    orderId: "ORD-1001",
    trackingId: "TRK982736451",
    customer: "Rahul Sharma",
    email: "rahul@example.com",
    courier: "Blue Dart",
    shippingDate: "2026-10-08",
    estimatedDelivery: "2026-10-10",
    status: "Delivered",
    origin: "Delhi",
    destination: "Noida",
    items: 4,
  },
  {
    id: "SHP-1002",
    orderId: "ORD-1002",
    trackingId: "TRK872635190",
    customer: "Amit Verma",
    email: "amit@example.com",
    courier: "Delhivery",
    shippingDate: "2026-10-09",
    estimatedDelivery: "2026-10-12",
    status: "In Transit",
    origin: "Delhi",
    destination: "Bareilly",
    items: 2,
  },
  {
    id: "SHP-1003",
    orderId: "ORD-1003",
    trackingId: "TRK762534891",
    customer: "Priya Singh",
    email: "priya@example.com",
    courier: "DTDC",
    shippingDate: "2026-10-10",
    estimatedDelivery: "2026-10-13",
    status: "Pending",
    origin: "Lucknow",
    destination: "Lucknow",
    items: 3,
  },
  {
    id: "SHP-1004",
    orderId: "ORD-1004",
    trackingId: "TRK652431987",
    customer: "Neha Gupta",
    email: "neha@example.com",
    courier: "Blue Dart",
    shippingDate: "2026-10-11",
    estimatedDelivery: "2026-10-14",
    status: "Out for Delivery",
    origin: "Delhi",
    destination: "Delhi",
    items: 1,
  },
  {
    id: "SHP-1005",
    orderId: "ORD-1005",
    trackingId: "TRK542319876",
    customer: "Vikas Kumar",
    email: "vikas@example.com",
    courier: "Ecom Express",
    shippingDate: "2026-10-12",
    estimatedDelivery: "2026-10-15",
    status: "Delayed",
    origin: "Noida",
    destination: "Ghaziabad",
    items: 2,
  },
  {
    id: "SHP-1006",
    orderId: "ORD-1006",
    trackingId: "TRK432198765",
    customer: "Anjali Verma",
    email: "anjali@example.com",
    courier: "Delhivery",
    shippingDate: "2026-10-13",
    estimatedDelivery: "2026-10-16",
    status: "Ready to Ship",
    origin: "Delhi",
    destination: "Meerut",
    items: 2,
  },
  {
    id: "SHP-1007",
    orderId: "ORD-1007",
    trackingId: "TRK321987654",
    customer: "Sanjay Mishra",
    email: "sanjay@example.com",
    courier: "DTDC",
    shippingDate: "2026-10-14",
    estimatedDelivery: "2026-10-17",
    status: "Shipped",
    origin: "Prayagraj",
    destination: "Prayagraj",
    items: 1,
  },
  {
    id: "SHP-1008",
    orderId: "ORD-1008",
    trackingId: "TRK219876543",
    customer: "Karan Malhotra",
    email: "karan@example.com",
    courier: "Blue Dart",
    shippingDate: "2026-10-15",
    estimatedDelivery: "2026-10-18",
    status: "In Transit",
    origin: "Delhi",
    destination: "Noida",
    items: 2,
  },
];

/* =========================================================
   STATUS OPTIONS
========================================================= */

const shipmentStatuses: ShipmentStatus[] = [
  "Pending",
  "Ready to Ship",
  "Shipped",
  "In Transit",
  "Out for Delivery",
  "Delivered",
  "Delayed",
];

/* =========================================================
   HELPERS
========================================================= */

const formatDate = (date: string) => {
  if (!date) return "N/A";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return date;

  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

function getStatusStyle(status: ShipmentStatus) {
  switch (status) {
    case "Delivered":
      return "bg-emerald-500/10 text-emerald-500";

    case "In Transit":
    case "Shipped":
      return "bg-blue-500/10 text-blue-500";

    case "Out for Delivery":
      return "bg-purple-500/10 text-purple-500";

    case "Delayed":
      return "bg-red-500/10 text-red-500";

    case "Ready to Ship":
      return "bg-orange-500/10 text-orange-500";

    default:
      return "bg-yellow-500/10 text-yellow-500";
  }
}

function getStatusIcon(status: ShipmentStatus) {
  switch (status) {
    case "Delivered":
      return <CheckCircle2 size={13} />;

    case "In Transit":
    case "Shipped":
    case "Out for Delivery":
      return <Truck size={13} />;

    case "Delayed":
      return <Clock3 size={13} />;

    case "Ready to Ship":
      return <PackageCheck size={13} />;

    default:
      return <Clock3 size={13} />;
  }
}

/* =========================================================
   MAIN COMPONENT
========================================================= */

export default function Shipments() {
  const [shipments, setShipments] =
    useState<Shipment[]>(initialShipments);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [selectedShipment, setSelectedShipment] =
    useState<Shipment | null>(null);

  const [editStatus, setEditStatus] =
    useState<ShipmentStatus>("Pending");

  const [message, setMessage] = useState("");

  /* =====================================================
     STATISTICS
  ===================================================== */

  const totalShipments = shipments.length;

  const inTransit = shipments.filter(
    (item) =>
      item.status === "In Transit" ||
      item.status === "Shipped" ||
      item.status === "Out for Delivery"
  ).length;

  const delivered = shipments.filter(
    (item) => item.status === "Delivered"
  ).length;

  const pending = shipments.filter(
    (item) =>
      item.status === "Pending" ||
      item.status === "Ready to Ship"
  ).length;

  /* =====================================================
     FILTER SHIPMENTS
  ===================================================== */

  const filteredShipments = useMemo(() => {
    return shipments.filter((shipment) => {
      const searchValue = search.toLowerCase().trim();

      const matchesSearch =
        shipment.orderId.toLowerCase().includes(searchValue) ||
        shipment.id.toLowerCase().includes(searchValue) ||
        shipment.trackingId.toLowerCase().includes(searchValue) ||
        shipment.customer.toLowerCase().includes(searchValue) ||
        shipment.email.toLowerCase().includes(searchValue) ||
        shipment.courier.toLowerCase().includes(searchValue);

      const matchesStatus =
        statusFilter === "All" ||
        shipment.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [shipments, search, statusFilter]);

  /* =====================================================
     UPDATE SHIPMENT STATUS
  ===================================================== */

  const handleUpdateStatus = () => {
    if (!selectedShipment) return;

    setShipments((previous) =>
      previous.map((shipment) =>
        shipment.id === selectedShipment.id
          ? { ...shipment, status: editStatus }
          : shipment
      )
    );

    setSelectedShipment(null);
    setMessage("Shipment status updated successfully.");

    window.setTimeout(() => {
      setMessage("");
    }, 3000);
  };

  /* =====================================================
     OPEN UPDATE MODAL
  ===================================================== */

  const openUpdateModal = (shipment: Shipment) => {
    setSelectedShipment(shipment);
    setEditStatus(shipment.status);
  };

  /* =====================================================
     RESET FILTERS
  ===================================================== */

  const handleReset = () => {
    setSearch("");
    setStatusFilter("All");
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
      description: "Currently on the way",
      icon: <Truck size={19} />,
      iconClass: "bg-blue-500/10 text-blue-500",
    },
    {
      title: "Delivered",
      value: delivered,
      description: "Successfully delivered",
      icon: <CheckCircle2 size={19} />,
      iconClass: "bg-emerald-500/10 text-emerald-500",
    },
    {
      title: "Pending",
      value: pending,
      description: "Awaiting dispatch",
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
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search shipments..."
                  className="h-9 w-full rounded-xl border border-gray-200 bg-gray-50 pl-9 pr-4 text-[11px] outline-none transition focus:border-orange-500 sm:w-[220px] dark:border-white/10 dark:bg-white/[0.03]"
                />
              </div>

              {/* STATUS FILTER */}

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-9 rounded-xl border border-gray-200 bg-gray-50 px-3 text-[11px] outline-none focus:border-orange-500 dark:border-white/10 dark:bg-[#11151d] dark:text-white"
              >
                <option value="All">All Status</option>

                {shipmentStatuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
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
                {filteredShipments.map((shipment) => (
                  <tr
                    key={shipment.id}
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
                        {shipment.status}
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

                {filteredShipments.length === 0 && (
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
              Showing {filteredShipments.length} of {totalShipments} shipments
            </p>

            <p className="text-[10px] text-gray-400">
              Shipment records
            </p>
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

              {/* STATUS UPDATE */}

              <div>
                <label className="mb-2 block text-[10px] font-semibold">
                  Update Shipment Status
                </label>

                <select
                  value={editStatus}
                  onChange={(e) =>
                    setEditStatus(
                      e.target.value as ShipmentStatus
                    )
                  }
                  className="h-10 w-full rounded-xl border border-gray-200 bg-gray-50 px-3 text-[11px] outline-none focus:border-orange-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-white"
                >
                  {shipmentStatuses.map((status) => (
                    <option
                      key={status}
                      value={status}
                      className="text-gray-900"
                    >
                      {status}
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
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-red-500 px-4 py-2 text-[10px] font-semibold text-white shadow-lg shadow-orange-500/20 transition hover:-translate-y-0.5"
              >
                <Save size={13} />
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}