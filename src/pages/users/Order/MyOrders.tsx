import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Package,
  Search,
  ShoppingBag,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Truck,
  CheckCircle2,
  XCircle,
  Clock,
  RotateCcw,
  Printer,
  X,
  ChevronDown,
} from "lucide-react";

/* =========================================================
   TYPES
========================================================= */

interface OrderItem {
  id: string | number;
  name: string;
  image: string;
  price: number;
  quantity: number;
}

interface Order {
  orderId: string;
  orderDate: string;
  items: OrderItem[];
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
}

type SortKey = "newest" | "oldest" | "amount-high" | "amount-low";

/* =========================================================
   DUMMY ORDERS
========================================================= */

const initialOrders: Order[] = [
  {
    orderId: "ORD-20261201-001",
    orderDate: "2026-12-01",
    items: [
      {
        id: 1,
        name: "Fresh Organic Apples",
        image:
          "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=200",
        price: 180,
        quantity: 2,
      },
      {
        id: 2,
        name: "Fresh Bananas",
        image:
          "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=200",
        price: 60,
        quantity: 1,
      },
    ],
    totalAmount: 420,
    paymentMethod: "UPI",
    paymentStatus: "Paid",
    orderStatus: "Delivered",
  },
  {
    orderId: "ORD-20261128-002",
    orderDate: "2026-11-28",
    items: [
      {
        id: 3,
        name: "Fresh Orange",
        image:
          "https://images.unsplash.com/photo-1547514701-42782101795e?w=200",
        price: 120,
        quantity: 2,
      },
    ],
    totalAmount: 240,
    paymentMethod: "Cash on Delivery",
    paymentStatus: "Pending",
    orderStatus: "Shipped",
  },
  {
    orderId: "ORD-20261125-003",
    orderDate: "2026-11-25",
    items: [
      {
        id: 4,
        name: "Fresh Strawberries",
        image:
          "https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=200",
        price: 250,
        quantity: 1,
      },
    ],
    totalAmount: 250,
    paymentMethod: "UPI",
    paymentStatus: "Paid",
    orderStatus: "Processing",
  },
  {
    orderId: "ORD-20261120-004",
    orderDate: "2026-11-20",
    items: [
      {
        id: 5,
        name: "Fresh Green Grapes",
        image:
          "https://images.unsplash.com/photo-1537640538966-79f369143f8f?w=200",
        price: 150,
        quantity: 2,
      },
    ],
    totalAmount: 300,
    paymentMethod: "UPI",
    paymentStatus: "Refunded",
    orderStatus: "Cancelled",
  },
];

/* =========================================================
   HELPERS
========================================================= */

const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const formatShortDate = (d: Date) =>
  d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });

const addDays = (date: string, days: number) => {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
};

const statusStyles: Record<string, string> = {
  Delivered:
    "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  Shipped: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  Processing:
    "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
  Confirmed:
    "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  Cancelled: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
};

const STEP_INDEX: Record<string, number> = {
  Confirmed: 0,
  Processing: 1,
  Shipped: 2,
  Delivered: 3,
};

const STEP_LABELS = ["Placed", "Packed", "Shipped", "Delivered"];

const getStatusMessage = (order: Order) => {
  switch (order.orderStatus) {
    case "Delivered":
      return {
        icon: CheckCircle2,
        text: "Delivered successfully",
        color: "text-green-600 dark:text-green-400",
      };
    case "Shipped":
      return {
        icon: Truck,
        text: `Arriving by ${formatShortDate(addDays(order.orderDate, 7))}`,
        color: "text-blue-600 dark:text-blue-400",
      };
    case "Cancelled":
      return {
        icon: XCircle,
        text:
          order.paymentStatus === "Refunded"
            ? "Cancelled. Refund initiated"
            : "Order cancelled",
        color: "text-red-600 dark:text-red-400",
      };
    default:
      return {
        icon: Clock,
        text: `Expected by ${formatShortDate(addDays(order.orderDate, 7))}`,
        color: "text-orange-600 dark:text-orange-400",
      };
  }
};

const isActive = (status: string) =>
  ["Processing", "Confirmed", "Shipped"].includes(status);

const paymentColor = (status: string) => {
  if (status === "Paid") return "text-green-600";
  if (status === "Refunded") return "text-blue-600";
  return "text-yellow-600";
};

/* shared button classes */
const btnBase =
  "inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition";
const btnOutline = `${btnBase} border border-gray-300 text-gray-700 hover:border-orange-500 hover:text-orange-500 dark:border-gray-700 dark:text-gray-200`;
const btnPrimary = `${btnBase} bg-orange-500 text-white hover:bg-orange-600`;
const btnDanger = `${btnBase} border border-red-200 text-red-600 hover:bg-red-50 dark:border-red-900/50 dark:hover:bg-red-900/20`;

/* =========================================================
   MAIN COMPONENT
========================================================= */

export default function MyOrders() {
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [sortBy, setSortBy] = useState<SortKey>("newest");
  const [visibleCount, setVisibleCount] = useState(5);

  const filters = ["All", "Processing", "Shipped", "Delivered", "Cancelled"];

  const countFor = (filter: string) =>
    filter === "All"
      ? orders.length
      : orders.filter((o) => o.orderStatus === filter).length;

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();

    const list = orders.filter((order) => {
      const matchesSearch =
        !q ||
        order.orderId.toLowerCase().includes(q) ||
        order.items.some((item) => item.name.toLowerCase().includes(q));

      const matchesFilter =
        activeFilter === "All" || order.orderStatus === activeFilter;

      return matchesSearch && matchesFilter;
    });

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case "oldest":
          return +new Date(a.orderDate) - +new Date(b.orderDate);
        case "amount-high":
          return b.totalAmount - a.totalAmount;
        case "amount-low":
          return a.totalAmount - b.totalAmount;
        default:
          return +new Date(b.orderDate) - +new Date(a.orderDate);
      }
    });
  }, [orders, search, activeFilter, sortBy]);

  const visibleOrders = filteredOrders.slice(0, visibleCount);

  const totalOrders = orders.length;
  const deliveredOrders = orders.filter(
    (o) => o.orderStatus === "Delivered"
  ).length;
  const activeOrders = orders.filter((o) => isActive(o.orderStatus)).length;
  const totalSpent = orders
    .filter((o) => o.orderStatus !== "Cancelled")
    .reduce((sum, o) => sum + o.totalAmount, 0);

  const stats = [
    {
      label: "Total Orders",
      value: totalOrders,
      icon: Package,
      iconColor: "text-orange-500",
      bg: "bg-orange-100 dark:bg-orange-500/10",
    },
    {
      label: "Active Orders",
      value: activeOrders,
      icon: Truck,
      iconColor: "text-blue-500",
      bg: "bg-blue-100 dark:bg-blue-500/10",
    },
    {
      label: "Delivered",
      value: deliveredOrders,
      icon: CheckCircle2,
      iconColor: "text-green-500",
      bg: "bg-green-100 dark:bg-green-500/10",
    },
    {
      label: "Total Spent",
      value: formatPrice(totalSpent),
      icon: ShoppingBag,
      iconColor: "text-purple-500",
      bg: "bg-purple-100 dark:bg-purple-500/10",
    },
  ];

  const handleCancel = (orderId: string) => {
    const ok = window.confirm(
      "Are you sure you want to cancel this order? This action cannot be undone."
    );
    if (!ok) return;

    // TODO: call your cancel-order API here
    setOrders((prev) =>
      prev.map((o) =>
        o.orderId === orderId
          ? {
              ...o,
              orderStatus: "Cancelled",
              paymentStatus:
                o.paymentStatus === "Paid" ? "Refunded" : o.paymentStatus,
            }
          : o
      )
    );
  };

  const clearFilters = () => {
    setSearch("");
    setActiveFilter("All");
    setSortBy("newest");
    setVisibleCount(5);
  };

  /* =====================================================
     UI
  ===================================================== */

  return (
    <div className="min-h-screen bg-gray-50 transition-colors dark:bg-[#111827]">
      {/* HEADER (sticky) */}
      <header className="sticky top-0 z-30 border-b border-gray-200 bg-white/95 backdrop-blur dark:border-gray-800 dark:bg-gray-900/95">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:h-16 sm:px-6 lg:px-8">
          <Link
            to="/dashboard"
            className="flex shrink-0 items-center gap-2 text-sm font-medium text-gray-600 hover:text-orange-500 dark:text-gray-300"
          >
            <ArrowLeft size={18} />
            <span className="hidden sm:inline">Continue Shopping</span>
          </Link>

          <h1 className="truncate text-base font-bold text-gray-900 dark:text-white sm:text-lg lg:text-xl">
            My Orders
          </h1>

          <ShoppingBag className="shrink-0 text-orange-500" size={22} />
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pb-12 pt-5 sm:px-6 sm:pt-7 lg:px-8 lg:pt-8">
        {/* BREADCRUMB (tablet and up) */}
        <nav className="mb-2 hidden text-xs text-gray-500 dark:text-gray-400 sm:block">
          <Link to="/dashboard" className="hover:text-orange-500">
            Home
          </Link>
          <span className="mx-1.5">/</span>
          <span className="text-gray-700 dark:text-gray-300">My Orders</span>
        </nav>

        {/* HEADING */}
        <div className="mb-5 sm:mb-6">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white sm:text-2xl lg:text-3xl">
            Your Orders
          </h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Track, manage and review all your purchases in one place.
          </p>
        </div>

        {/* STATS: 2 cols mobile, 4 cols desktop */}
        <div className="mb-5 grid grid-cols-2 gap-3 sm:mb-6 sm:gap-4 lg:grid-cols-4 lg:gap-5">
          {stats.map(({ label, value, icon: Icon, iconColor, bg }) => (
            <div
              key={label}
              className="rounded-xl border border-gray-200 bg-white p-3.5 dark:border-gray-800 dark:bg-gray-900 sm:p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-xs text-gray-500 dark:text-gray-400 sm:text-sm">
                    {label}
                  </p>
                  <h3 className="mt-1 truncate text-lg font-bold text-gray-900 dark:text-white sm:mt-1.5 sm:text-2xl">
                    {value}
                  </h3>
                </div>

                <div className={`hidden shrink-0 rounded-lg p-2.5 min-[400px]:block ${bg}`}>
                  <Icon className={iconColor} size={20} />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* SEARCH, SORT & TABS */}
        <section className="mb-4 rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
          <div className="flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:justify-between sm:p-4">
            <div className="relative w-full sm:max-w-md">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setVisibleCount(5);
                }}
                placeholder="Search by order ID or product..."
                className="w-full rounded-lg border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-9 text-sm text-gray-900 outline-none transition focus:border-orange-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            <div className="relative w-full sm:w-56">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortKey)}
                aria-label="Sort orders"
                className="w-full appearance-none rounded-lg border border-gray-200 bg-gray-50 py-2.5 pl-3 pr-9 text-sm text-gray-900 outline-none transition focus:border-orange-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              >
                <option value="newest">Sort: Newest first</option>
                <option value="oldest">Sort: Oldest first</option>
                <option value="amount-high">Sort: Amount high to low</option>
                <option value="amount-low">Sort: Amount low to high</option>
              </select>
              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
            </div>
          </div>

          {/* TABS: scrollable on mobile, hidden scrollbar */}
          <div className="flex gap-1 overflow-x-auto border-t border-gray-100 px-2 [scrollbar-width:none] dark:border-gray-800 [&::-webkit-scrollbar]:hidden">
            {filters.map((filter) => {
              const selected = activeFilter === filter;
              return (
                <button
                  key={filter}
                  type="button"
                  onClick={() => {
                    setActiveFilter(filter);
                    setVisibleCount(5);
                  }}
                  className={`flex shrink-0 items-center gap-1.5 border-b-2 px-3 py-3 text-sm font-semibold transition sm:gap-2 sm:px-4 ${
                    selected
                      ? "border-orange-500 text-orange-500"
                      : "border-transparent text-gray-500 hover:text-orange-500 dark:text-gray-400"
                  }`}
                >
                  {filter}
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs ${
                      selected
                        ? "bg-orange-100 text-orange-600 dark:bg-orange-500/20"
                        : "bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400"
                    }`}
                  >
                    {countFor(filter)}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <p className="mb-3 text-sm text-gray-500 dark:text-gray-400">
          Showing{" "}
          <span className="font-semibold text-gray-800 dark:text-gray-200">
            {visibleOrders.length}
          </span>{" "}
          of {filteredOrders.length}{" "}
          {filteredOrders.length === 1 ? "order" : "orders"}
        </p>

        {/* ORDERS LIST */}
        <section className="space-y-4 sm:space-y-5">
          {visibleOrders.length > 0 ? (
            visibleOrders.map((order) => {
              const status = getStatusMessage(order);
              const StatusIcon = status.icon;
              const cancelled = order.orderStatus === "Cancelled";
              const stepIndex = STEP_INDEX[order.orderStatus] ?? 0;
              const totalQty = order.items.reduce((s, i) => s + i.quantity, 0);

              return (
                <article
                  key={order.orderId}
                  className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900"
                >
                  {/* META STRIP: 2 cols mobile, 4 cols tablet+ */}
                  <div className="grid grid-cols-2 gap-x-4 gap-y-3 border-b border-gray-200 bg-gray-50 px-4 py-3.5 dark:border-gray-800 dark:bg-gray-800/50 sm:px-5 md:grid-cols-4">
                    <div className="col-span-2 md:order-4 md:col-span-1 md:text-right">
                      <p className="text-[11px] uppercase tracking-wide text-gray-500 dark:text-gray-400">
                        Order ID
                      </p>
                      <p className="mt-0.5 break-all text-sm font-bold text-gray-900 dark:text-white">
                        #{order.orderId}
                      </p>
                    </div>

                    <div>
                      <p className="text-[11px] uppercase tracking-wide text-gray-500 dark:text-gray-400">
                        Order Placed
                      </p>
                      <p className="mt-0.5 flex items-center gap-1 text-sm font-medium text-gray-800 dark:text-gray-200">
                        <CalendarDays size={14} className="shrink-0" />
                        {formatDate(order.orderDate)}
                      </p>
                    </div>

                    <div>
                      <p className="text-[11px] uppercase tracking-wide text-gray-500 dark:text-gray-400">
                        Total
                      </p>
                      <p className="mt-0.5 text-sm font-bold text-gray-900 dark:text-white">
                        {formatPrice(order.totalAmount)}
                      </p>
                    </div>

                    <div className="col-span-2 md:col-span-1">
                      <p className="text-[11px] uppercase tracking-wide text-gray-500 dark:text-gray-400">
                        Payment
                      </p>
                      <p className="mt-0.5 text-sm font-medium text-gray-800 dark:text-gray-200">
                        {order.paymentMethod}{" "}
                        <span
                          className={`text-xs font-semibold ${paymentColor(
                            order.paymentStatus
                          )}`}
                        >
                          ({order.paymentStatus})
                        </span>
                      </p>
                    </div>
                  </div>

                  {/* BODY: stacked on mobile/tablet, 2 columns on large screens */}
                  <div className="lg:grid lg:grid-cols-[1fr_17rem] xl:grid-cols-[1fr_19rem]">
                    {/* LEFT: status + tracker + products */}
                    <div className="p-4 sm:p-5">
                      <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-2">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            statusStyles[order.orderStatus] ||
                            "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300"
                          }`}
                        >
                          {order.orderStatus}
                        </span>

                        <span
                          className={`flex items-center gap-1.5 text-sm font-medium ${status.color}`}
                        >
                          <StatusIcon size={16} className="shrink-0" />
                          {status.text}
                        </span>
                      </div>

                      {!cancelled && (
                        <div className="mb-5 max-w-xl">
                          <div className="flex items-center">
                            {STEP_LABELS.map((label, i) => (
                              <div
                                key={label}
                                className={`flex items-center ${
                                  i < STEP_LABELS.length - 1 ? "flex-1" : ""
                                }`}
                              >
                                <div
                                  className={`h-3 w-3 shrink-0 rounded-full border-2 ${
                                    i <= stepIndex
                                      ? "border-green-500 bg-green-500"
                                      : "border-gray-300 bg-white dark:border-gray-600 dark:bg-gray-900"
                                  }`}
                                />
                                {i < STEP_LABELS.length - 1 && (
                                  <div
                                    className={`h-0.5 flex-1 ${
                                      i < stepIndex
                                        ? "bg-green-500"
                                        : "bg-gray-200 dark:bg-gray-700"
                                    }`}
                                  />
                                )}
                              </div>
                            ))}
                          </div>
                          <div className="mt-1.5 flex justify-between text-[10px] text-gray-500 dark:text-gray-400 sm:text-[11px]">
                            {STEP_LABELS.map((label) => (
                              <span key={label}>{label}</span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* PRODUCTS */}
                      <div
                        className={`flex flex-col gap-4 ${
                          cancelled ? "opacity-70" : ""
                        }`}
                      >
                        {order.items.slice(0, 2).map((item) => (
                          <div
                            key={item.id}
                            className="flex items-center gap-3 sm:gap-4"
                          >
                            <div className="h-14 w-14 shrink-0 rounded-lg border border-gray-100 bg-gray-50 dark:border-gray-700 dark:bg-gray-800 sm:h-16 sm:w-16 lg:h-20 lg:w-20">
                              <img
                                src={item.image}
                                alt={item.name}
                                loading="lazy"
                                className="h-full w-full rounded-lg object-contain p-1"
                              />
                            </div>

                            <div className="min-w-0 flex-1">
                              <h4 className="line-clamp-2 text-sm font-semibold text-gray-900 dark:text-white sm:truncate lg:text-base">
                                {item.name}
                              </h4>
                              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400 sm:text-sm">
                                Qty: {item.quantity} × {formatPrice(item.price)}
                              </p>
                            </div>

                            <p className="shrink-0 text-sm font-semibold text-gray-900 dark:text-white sm:text-base">
                              {formatPrice(item.price * item.quantity)}
                            </p>
                          </div>
                        ))}

                        {order.items.length > 2 && (
                          <p className="text-xs font-medium text-orange-500">
                            + {order.items.length - 2} more{" "}
                            {order.items.length - 2 === 1
                              ? "product"
                              : "products"}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* RIGHT / BOTTOM: actions */}
                    <div className="flex flex-col gap-3 border-t border-gray-100 p-4 dark:border-gray-800 sm:p-5 lg:justify-center lg:border-l lg:border-t-0">
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {totalQty} {totalQty === 1 ? "item" : "items"} in this
                        order
                      </p>

                      {/* mobile: 2-col grid, tablet: 3-col, desktop: stacked */}
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-1">
                        <Link
                          to="/user/userorderdetails"
                          state={order}
                          className={`${btnPrimary} col-span-2 sm:col-span-3 lg:col-span-1`}
                        >
                          {isActive(order.orderStatus)
                            ? "Track / Details"
                            : "View Details"}
                          <ArrowRight size={16} />
                        </Link>

                        {isActive(order.orderStatus) && (
                          <button
                            type="button"
                            onClick={() => handleCancel(order.orderId)}
                            className={`${btnDanger} col-span-2 sm:col-span-3 lg:col-span-1`}
                          >
                            <XCircle size={16} />
                            Cancel Order
                          </button>
                        )}

                        {order.orderStatus === "Delivered" && (
                          <button
                            type="button"
                            onClick={() => window.print()}
                            className={btnOutline}
                          >
                            <Printer size={16} />
                            Invoice
                          </button>
                        )}

                        {(order.orderStatus === "Delivered" || cancelled) && (
                          <Link
                            to="/dashboard"
                            className={`${btnOutline} ${
                              cancelled ? "col-span-2 sm:col-span-3 lg:col-span-1" : ""
                            }`}
                          >
                            <RotateCcw size={16} />
                            Buy Again
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })
          ) : (
            <div className="rounded-xl border border-gray-200 bg-white px-5 py-12 text-center dark:border-gray-800 dark:bg-gray-900 sm:py-16">
              <Package className="mx-auto h-12 w-12 text-gray-300 dark:text-gray-600 sm:h-14 sm:w-14" />

              <h3 className="mt-4 text-lg font-bold text-gray-900 dark:text-white">
                {orders.length === 0 ? "No orders yet" : "No Orders Found"}
              </h3>

              <p className="mx-auto mt-2 max-w-sm text-sm text-gray-500 dark:text-gray-400">
                {orders.length === 0
                  ? "Looks like you haven't placed any order yet. Start shopping!"
                  : "No orders match your search or selected filter."}
              </p>

              {orders.length === 0 ? (
                <Link
                  to="/dashboard"
                  className="mt-5 inline-flex items-center gap-2 rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-600"
                >
                  Start Shopping
                  <ArrowRight size={16} />
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-5 text-sm font-semibold text-orange-500 hover:text-orange-600"
                >
                  Clear Filters
                </button>
              )}
            </div>
          )}
        </section>

        {filteredOrders.length > visibleCount && (
          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={() => setVisibleCount((c) => c + 5)}
              className="w-full rounded-lg border border-gray-300 bg-white px-6 py-2.5 text-sm font-semibold text-gray-700 transition hover:border-orange-500 hover:text-orange-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200 sm:w-auto"
            >
              Load More Orders
            </button>
          </div>
        )}
      </main>
    </div>
  );
}