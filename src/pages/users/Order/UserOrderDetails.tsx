import { Link, useLocation } from "react-router-dom";
import { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Headphones,
  MapPin,
  Package,
  Phone,
  Printer,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Truck,
  User,
  XCircle,
  ClipboardCheck,
  Home,
  Info,
} from "lucide-react";

/* =========================================================
   TYPES
========================================================= */

interface OrderItem {
  id: string | number;
  name: string;
  category?: string;
  price: number;
  oldPrice?: number;
  weight?: string;
  image: string;
  quantity: number;
}

interface DeliveryAddress {
  name?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
}

/* Address shape used on the OrderSuccess page (supported as fallback) */
interface ShippingAddress {
  name?: string;
  phone?: string;
  line1?: string;
  line2?: string;
  city?: string;
  state?: string;
  pincode?: string;
}

interface Order {
  orderId: string;
  orderDate: string;
  items: OrderItem[];
  itemCount?: number;
  mrpTotal?: number;
  sellingPrice?: number;
  discount?: number;
  deliveryCharge?: number;
  totalSavings?: number;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  deliveryAddress?: DeliveryAddress;
  shippingAddress?: ShippingAddress;
}

/* =========================================================
   DUMMY ORDERS (fallback only)
========================================================= */

const initialOrders: Order[] = [
  {
    orderId: "ORD-20261201-001",
    orderDate: "2026-12-01",
    items: [
      {
        id: 1,
        name: "Fresh Apples",
        category: "Fruits",
        price: 200,
        oldPrice: 250,
        weight: "1 Kg",
        image:
          "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=300",
        quantity: 1,
      },
      {
        id: 2,
        name: "Fresh Bananas",
        category: "Fruits",
        price: 220,
        oldPrice: 250,
        weight: "1 Dozen",
        image:
          "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=300",
        quantity: 1,
      },
    ],
    itemCount: 2,
    mrpTotal: 500,
    discount: 80,
    deliveryCharge: 0,
    totalSavings: 80,
    totalAmount: 420,
    paymentMethod: "upi",
    paymentStatus: "Paid",
    orderStatus: "Delivered",
    deliveryAddress: {
      name: "Rahul Sharma",
      phone: "+91 98765 43210",
      address: "House No. 21, Civil Lines",
      city: "Bareilly",
      state: "Uttar Pradesh",
      pincode: "243001",
    },
  },
];

/* =========================================================
   HELPERS
========================================================= */

const formatPrice = (price: number = 0) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);

const formatDate = (date: string) => {
  if (!date) return "N/A";
  const d = new Date(date);
  if (isNaN(d.getTime())) return "N/A";

  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const formatShortDate = (d: Date) =>
  d.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });

const getDeliveryWindow = (orderDate: string) => {
  const base = new Date(orderDate);
  const start = isNaN(base.getTime()) ? new Date() : new Date(base);
  const end = new Date(start);
  start.setDate(start.getDate() + 4);
  end.setDate(end.getDate() + 7);
  return `${formatShortDate(start)} - ${formatShortDate(end)}`;
};

const getPaymentMethod = (method: string) => {
  switch (method?.toLowerCase()) {
    case "cod":
      return "Cash on Delivery";
    case "upi":
      return "UPI";
    case "qr":
      return "QR Code";
    default:
      return method || "N/A";
  }
};

const trackingSteps = [
  {
    status: "Confirmed",
    title: "Order Confirmed",
    description: "Your order has been confirmed.",
    icon: ClipboardCheck,
  },
  {
    status: "Processing",
    title: "Processing",
    description: "Your order is being prepared.",
    icon: Package,
  },
  {
    status: "Shipped",
    title: "Shipped",
    description: "Your order is on the way.",
    icon: Truck,
  },
  {
    status: "Delivered",
    title: "Delivered",
    description: "Your order has been delivered.",
    icon: Home,
  },
];

const getStatusIndex = (status: string) => {
  switch (status?.toLowerCase()) {
    case "confirmed":
      return 0;
    case "processing":
      return 1;
    case "shipped":
      return 2;
    case "delivered":
      return 3;
    default:
      return -1;
  }
};

const statusBadge = (status: string) => {
  switch (status?.toLowerCase()) {
    case "cancelled":
      return "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400";
    case "delivered":
      return "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400";
    case "shipped":
    case "confirmed":
      return "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400";
    default:
      return "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400";
  }
};

/* shared button classes */
const btnBase =
  "inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition";
const btnPrimary = `${btnBase} bg-orange-500 text-white hover:bg-orange-600`;
const btnOutline = `${btnBase} border border-gray-300 text-gray-700 hover:border-orange-500 hover:text-orange-500 dark:border-gray-700 dark:text-gray-200`;
const btnDanger = `${btnBase} border border-red-200 text-red-600 hover:bg-red-50 dark:border-red-900/50 dark:hover:bg-red-900/20`;

const cardClass =
  "rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-6";

/* =========================================================
   ORDER DETAILS
========================================================= */

export default function UserOrderDetails() {
  const location = useLocation();
  const [copied, setCopied] = useState(false);
  const [cancelled, setCancelled] = useState(false);

  const order = useMemo<Order>(() => {
    // Supports both: navigate(..., { state: order }) and { state: { order } }
    const state = location.state as any;
    const fromState: Order | undefined =
      state?.order ?? (state?.orderId ? state : undefined);

    return fromState ?? initialOrders[0];
  }, [location.state]);

  const orderStatus = cancelled ? "Cancelled" : order.orderStatus;
  const paymentStatus =
    cancelled && order.paymentStatus?.toLowerCase() === "paid"
      ? "Refunded"
      : order.paymentStatus;

  const statusIndex = getStatusIndex(orderStatus);
  const isCancelled = orderStatus?.toLowerCase() === "cancelled";
  const isDelivered = orderStatus?.toLowerCase() === "delivered";
  const isActive = !isCancelled && !isDelivered;
  const isCOD = order.paymentMethod?.toLowerCase() === "cod";
  const isPaid = paymentStatus?.toLowerCase() === "paid";

  const items = order.items ?? [];

  const itemCount =
    order.itemCount ?? items.reduce((total, item) => total + item.quantity, 0);

  const mrpTotal =
    order.mrpTotal ??
    items.reduce(
      (total, item) => total + (item.oldPrice || item.price) * item.quantity,
      0
    );

  const discount = order.discount ?? Math.max(0, mrpTotal - order.totalAmount);
  const savings = order.totalSavings ?? discount;

  /* address: supports deliveryAddress and shippingAddress shapes */
  const address: DeliveryAddress | undefined =
    order.deliveryAddress ??
    (order.shippingAddress
      ? {
          name: order.shippingAddress.name,
          phone: order.shippingAddress.phone,
          address: [order.shippingAddress.line1, order.shippingAddress.line2]
            .filter(Boolean)
            .join(", "),
          city: order.shippingAddress.city,
          state: order.shippingAddress.state,
          pincode: order.shippingAddress.pincode,
        }
      : undefined);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(order.orderId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard not available */
    }
  };

  const handleCancel = () => {
    const ok = window.confirm(
      "Are you sure you want to cancel this order? This action cannot be undone."
    );
    if (!ok) return;

    // TODO: call your cancel-order API here
    setCancelled(true);
  };

  /* reusable action buttons (used in sidebar) */
  const actions = (
    <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-2 lg:grid-cols-1">
      {isActive && (
        <Link
          to="/user/orders"
          className={`${btnPrimary} min-[420px]:col-span-2 lg:col-span-1`}
        >
          <Truck size={17} />
          Track Order
        </Link>
      )}

      {isDelivered && (
        <button type="button" onClick={() => window.print()} className={btnPrimary + " min-[420px]:col-span-2 lg:col-span-1"}>
          <Printer size={17} />
          Download Invoice
        </button>
      )}

      {(isDelivered || isCancelled) && (
        <Link to="/dashboard" className={btnOutline}>
          <RotateCcw size={17} />
          Buy Again
        </Link>
      )}

      {isActive && (
        <button type="button" onClick={handleCancel} className={btnDanger}>
          <XCircle size={17} />
          Cancel Order
        </button>
      )}

      <Link to="/user/orders" className={btnOutline}>
        <ArrowLeft size={17} />
        My Orders
      </Link>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 transition-colors dark:bg-[#111827]">
      {/* ================= HEADER (sticky) ================= */}
      <header className="sticky top-0 z-30 border-b border-gray-200 bg-white/95 backdrop-blur dark:border-gray-800 dark:bg-gray-900/95 print:hidden">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:h-16 sm:px-6 lg:px-8">
          <Link
            to="/user/orders"
            className="inline-flex shrink-0 items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-orange-500 dark:text-gray-300"
          >
            <ArrowLeft size={18} />
            <span className="hidden sm:inline">Back to My Orders</span>
          </Link>

          <h1 className="truncate text-base font-bold text-gray-900 dark:text-white sm:text-lg lg:text-xl">
            Order Details
          </h1>

          <div className="flex shrink-0 items-center gap-2">
            <span className="hidden items-center gap-1.5 text-sm font-medium text-green-600 md:flex">
              <ShieldCheck size={17} />
              Secure
            </span>
            <ShoppingBag size={22} className="text-orange-500" />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pb-12 pt-5 sm:px-6 sm:pt-7 lg:px-8 lg:pt-8">
        {/* Breadcrumb */}
        <nav className="mb-2 hidden text-xs text-gray-500 dark:text-gray-400 sm:block print:hidden">
          <Link to="/dashboard" className="hover:text-orange-500">
            Home
          </Link>
          <span className="mx-1.5">/</span>
          <Link to="/user/orders" className="hover:text-orange-500">
            My Orders
          </Link>
          <span className="mx-1.5">/</span>
          <span className="text-gray-700 dark:text-gray-300">
            #{order.orderId}
          </span>
        </nav>

        {/* ================= OVERVIEW ================= */}
        <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <div className="flex flex-col gap-3 border-b border-gray-100 p-4 dark:border-gray-800 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div className="min-w-0">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white sm:text-2xl">
                Order Details
              </h2>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Complete information about your order.
              </p>
            </div>

            <span
              className={`w-fit rounded-full px-4 py-1.5 text-sm font-semibold ${statusBadge(
                orderStatus
              )}`}
            >
              {orderStatus}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-x-4 gap-y-5 p-4 sm:p-6 lg:grid-cols-4">
            <div className="col-span-2 lg:col-span-1">
              <p className="text-[11px] uppercase tracking-wide text-gray-500 dark:text-gray-400">
                Order ID
              </p>
              <div className="mt-1.5 flex items-center gap-2">
                <p className="break-all text-sm font-bold text-gray-900 dark:text-white">
                  #{order.orderId}
                </p>
                <button
                  type="button"
                  onClick={handleCopy}
                  aria-label="Copy order ID"
                  className="shrink-0 rounded-md p-1 text-gray-400 transition hover:bg-gray-100 hover:text-orange-500 dark:hover:bg-gray-800 print:hidden"
                >
                  {copied ? (
                    <Check size={15} className="text-green-600" />
                  ) : (
                    <Copy size={15} />
                  )}
                </button>
              </div>
            </div>

            <div>
              <p className="text-[11px] uppercase tracking-wide text-gray-500 dark:text-gray-400">
                Order Date
              </p>
              <p className="mt-1.5 flex items-center gap-2 text-sm font-semibold text-gray-900 dark:text-white">
                <CalendarDays size={16} className="shrink-0 text-orange-500" />
                {formatDate(order.orderDate)}
              </p>
            </div>

            <div>
              <p className="text-[11px] uppercase tracking-wide text-gray-500 dark:text-gray-400">
                Total Items
              </p>
              <p className="mt-1.5 text-sm font-bold text-gray-900 dark:text-white">
                {itemCount} {itemCount === 1 ? "Item" : "Items"}
              </p>
            </div>

            <div className="col-span-2 lg:col-span-1">
              <p className="text-[11px] uppercase tracking-wide text-gray-500 dark:text-gray-400">
                {isDelivered
                  ? "Delivered"
                  : isCancelled
                    ? "Delivery"
                    : "Estimated Delivery"}
              </p>
              <p
                className={`mt-1.5 text-sm font-bold ${
                  isCancelled
                    ? "text-red-600 dark:text-red-400"
                    : "text-green-600 dark:text-green-400"
                }`}
              >
                {isCancelled
                  ? "Cancelled"
                  : isDelivered
                    ? "Successfully"
                    : getDeliveryWindow(order.orderDate)}
              </p>
            </div>
          </div>
        </section>

        {/* ================= TRACKING ================= */}
        <section className={`${cardClass} mt-5 sm:mt-6`}>
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-lg bg-orange-100 p-2.5 dark:bg-orange-500/10">
              <Truck className="text-orange-500" size={22} />
            </div>

            <div>
              <h3 className="text-base font-bold text-gray-900 dark:text-white sm:text-lg">
                Order Tracking
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Track your order progress.
              </p>
            </div>
          </div>

          {isCancelled ? (
            <div className="flex items-start gap-3 rounded-xl bg-red-50 p-4 dark:bg-red-900/20">
              <XCircle className="mt-0.5 shrink-0 text-red-500" size={24} />

              <div>
                <p className="font-semibold text-red-700 dark:text-red-400">
                  Order Cancelled
                </p>
                <p className="mt-1 text-sm leading-6 text-red-600 dark:text-red-300">
                  This order has been cancelled.
                  {paymentStatus?.toLowerCase() === "refunded" &&
                    " Your refund has been initiated and will reflect in your account in 5-7 working days."}
                </p>
              </div>
            </div>
          ) : (
            <ol className="grid grid-cols-1 sm:grid-cols-4">
              {trackingSteps.map((step, index) => {
                const Icon = step.icon;
                const completed = statusIndex >= index;
                const current = statusIndex === index && !isDelivered;
                const isLast = index === trackingSteps.length - 1;

                return (
                  <li
                    key={step.status}
                    className={`relative flex gap-4 sm:flex-col sm:items-center sm:gap-0 sm:text-center ${
                      isLast ? "" : "pb-7 sm:pb-0"
                    }`}
                  >
                    {/* mobile: vertical connector */}
                    {!isLast && (
                      <span
                        aria-hidden
                        className={`absolute bottom-0 left-5 top-10 w-0.5 -translate-x-1/2 sm:hidden ${
                          statusIndex > index
                            ? "bg-green-500"
                            : "bg-gray-200 dark:bg-gray-700"
                        }`}
                      />
                    )}

                    {/* tablet+: horizontal connector */}
                    {!isLast && (
                      <span
                        aria-hidden
                        className={`absolute left-1/2 top-5 hidden h-0.5 w-full -translate-y-1/2 sm:block ${
                          statusIndex > index
                            ? "bg-green-500"
                            : "bg-gray-200 dark:bg-gray-700"
                        }`}
                      />
                    )}

                    <div
                      className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                        completed
                          ? current
                            ? "bg-orange-500 text-white ring-4 ring-orange-100 dark:ring-orange-500/20"
                            : "bg-green-500 text-white"
                          : "bg-gray-100 text-gray-400 dark:bg-gray-800 dark:text-gray-500"
                      }`}
                    >
                      <Icon size={19} />
                    </div>

                    <div className="pt-1.5 sm:mt-3 sm:px-2 sm:pt-0">
                      <p
                        className={`text-sm font-bold ${
                          completed
                            ? "text-gray-900 dark:text-white"
                            : "text-gray-400 dark:text-gray-500"
                        }`}
                      >
                        {step.title}
                      </p>
                      <p className="mt-1 text-xs leading-5 text-gray-500 dark:text-gray-400">
                        {current ? "In progress" : step.description}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </section>

        {/* ================= MAIN GRID ================= */}
        <div className="mt-5 grid grid-cols-1 gap-5 sm:mt-6 sm:gap-6 lg:grid-cols-3">
          {/* ---------- LEFT ---------- */}
          <div className="space-y-5 sm:space-y-6 lg:col-span-2">
            {/* Products */}
            <section className={cardClass}>
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-gray-900 dark:text-white sm:text-lg">
                    Ordered Products
                  </h3>
                  <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
                    {itemCount} {itemCount === 1 ? "item" : "items"} in this
                    order
                  </p>
                </div>
                <Package className="text-orange-500" size={22} />
              </div>

              <div className="divide-y divide-gray-100 dark:divide-gray-800">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start gap-3 py-4 first:pt-0 last:pb-0 sm:gap-4"
                  >
                    <div className="h-16 w-16 shrink-0 rounded-xl border border-gray-100 bg-gray-50 dark:border-gray-700 dark:bg-gray-800 sm:h-20 sm:w-20 lg:h-24 lg:w-24">
                      <img
                        src={item.image}
                        alt={item.name}
                        loading="lazy"
                        className="h-full w-full rounded-xl object-contain p-1.5 sm:p-2"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h4 className="line-clamp-2 text-sm font-semibold text-gray-900 dark:text-white sm:text-base">
                        {item.name}
                      </h4>

                      <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-gray-500 dark:text-gray-400">
                        {item.category && <span>{item.category}</span>}
                        {item.weight && <span>Weight: {item.weight}</span>}
                      </div>

                      <p className="mt-2 text-xs text-gray-600 dark:text-gray-300 sm:text-sm">
                        Qty: {item.quantity} × {formatPrice(item.price)}
                      </p>
                    </div>

                    <div className="shrink-0 text-right">
                      <p className="text-sm font-bold text-gray-900 dark:text-white sm:text-base">
                        {formatPrice(item.price * item.quantity)}
                      </p>

                      {item.oldPrice && item.oldPrice > item.price && (
                        <p className="mt-1 text-xs text-gray-400 line-through">
                          {formatPrice(item.oldPrice * item.quantity)}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Address + Payment (side by side on tablet+) */}
            <div className="grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-2">
              <section className={cardClass}>
                <div className="mb-4 flex items-center gap-3">
                  <div className="rounded-lg bg-orange-100 p-2.5 dark:bg-orange-500/10">
                    <MapPin className="text-orange-500" size={20} />
                  </div>
                  <h3 className="text-base font-bold text-gray-900 dark:text-white sm:text-lg">
                    Delivery Address
                  </h3>
                </div>

                {address ? (
                  <div className="space-y-2.5 text-sm">
                    <p className="flex items-center gap-2 font-semibold text-gray-900 dark:text-white">
                      <User size={15} className="shrink-0 text-gray-400" />
                      {address.name || "Customer"}
                    </p>

                    {address.phone && (
                      <p className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                        <Phone size={15} className="shrink-0 text-gray-400" />
                        {address.phone}
                      </p>
                    )}

                    <p className="flex items-start gap-2 leading-6 text-gray-500 dark:text-gray-400">
                      <MapPin
                        size={15}
                        className="mt-1 shrink-0 text-gray-400"
                      />
                      <span>
                        {[
                          address.address,
                          address.city,
                          address.state,
                          address.pincode,
                        ]
                          .filter(Boolean)
                          .join(", ")}
                      </span>
                    </p>
                  </div>
                ) : (
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Delivery address is not available for this order.
                  </p>
                )}
              </section>

              <section className={cardClass}>
                <div className="mb-4 flex items-center gap-3">
                  <div className="rounded-lg bg-orange-100 p-2.5 dark:bg-orange-500/10">
                    <CreditCard className="text-orange-500" size={20} />
                  </div>
                  <h3 className="text-base font-bold text-gray-900 dark:text-white sm:text-lg">
                    Payment Details
                  </h3>
                </div>

                <div className="space-y-3.5 text-sm">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-gray-500 dark:text-gray-400">
                      Method
                    </span>
                    <span className="text-right font-semibold text-gray-900 dark:text-white">
                      {getPaymentMethod(order.paymentMethod)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-gray-500 dark:text-gray-400">
                      Payment Status
                    </span>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        isPaid
                          ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                          : paymentStatus?.toLowerCase() === "refunded"
                            ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                            : "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400"
                      }`}
                    >
                      {paymentStatus || "Pending"}
                    </span>
                  </div>
                </div>

                {isCOD && !isPaid && !isCancelled && (
                  <p className="mt-4 flex items-start gap-2 rounded-lg bg-yellow-50 p-3 text-xs leading-5 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300">
                    <Info size={15} className="mt-0.5 shrink-0" />
                    Please keep {formatPrice(order.totalAmount)} ready to pay
                    at the time of delivery.
                  </p>
                )}
              </section>
            </div>
          </div>

          {/* ---------- RIGHT (sticky on desktop) ---------- */}
          <aside className="space-y-5 sm:space-y-6">
            <div className="space-y-5 sm:space-y-6 lg:sticky lg:top-24">
              <section className={cardClass}>
                <h3 className="mb-4 text-base font-bold text-gray-900 dark:text-white sm:text-lg">
                  Price Summary
                </h3>

                <div className="space-y-3.5 text-sm">
                  <div className="flex justify-between gap-3">
                    <span className="text-gray-500 dark:text-gray-400">
                      Total MRP ({itemCount}{" "}
                      {itemCount === 1 ? "item" : "items"})
                    </span>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {formatPrice(mrpTotal)}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3">
                    <span className="text-gray-500 dark:text-gray-400">
                      Discount
                    </span>
                    <span className="font-medium text-green-600">
                      - {formatPrice(discount)}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3">
                    <span className="text-gray-500 dark:text-gray-400">
                      Delivery Charges
                    </span>
                    <span
                      className={`font-medium ${
                        (order.deliveryCharge ?? 0) === 0
                          ? "text-green-600"
                          : "text-gray-900 dark:text-white"
                      }`}
                    >
                      {(order.deliveryCharge ?? 0) === 0
                        ? "FREE"
                        : formatPrice(order.deliveryCharge ?? 0)}
                    </span>
                  </div>

                  <div className="border-t border-dashed border-gray-200 pt-3.5 dark:border-gray-700">
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-bold text-gray-900 dark:text-white">
                        {isCancelled
                          ? "Order Total"
                          : isPaid
                            ? "Total Paid"
                            : "Amount Payable"}
                      </span>
                      <span className="text-xl font-bold text-orange-500">
                        {formatPrice(order.totalAmount)}
                      </span>
                    </div>
                  </div>

                  {savings > 0 && !isCancelled && (
                    <div className="flex items-center gap-2 rounded-lg bg-green-50 p-3 text-sm font-medium text-green-700 dark:bg-green-900/20 dark:text-green-400">
                      <CheckCircle2 size={18} className="shrink-0" />
                      You saved {formatPrice(savings)} on this order!
                    </div>
                  )}
                </div>
              </section>

              {/* Actions */}
              <section className={`${cardClass} print:hidden`}>
                <h3 className="mb-4 text-base font-bold text-gray-900 dark:text-white sm:text-lg">
                  Order Actions
                </h3>
                {actions}

                <Link
                  to="/dashboard"
                  className="mt-4 flex items-center justify-center gap-1 text-sm font-semibold text-orange-500 hover:text-orange-600"
                >
                  Continue Shopping
                  <ArrowRight size={16} />
                </Link>
              </section>
            </div>
          </aside>
        </div>

        {/* ================= TRUST STRIP ================= */}
        <section className="mt-5 grid grid-cols-1 gap-4 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:mt-6 sm:grid-cols-3 sm:p-5 print:hidden">
          {[
            {
              icon: ShieldCheck,
              title: "Secure & Safe",
              text: "Your order and payment details are protected.",
            },
            {
              icon: RotateCcw,
              title: "Easy Support",
              text: "Received a wrong or damaged item? We'll make it right.",
            },
            {
              icon: Headphones,
              title: "Need Help?",
              text: "Contact our support team with your Order ID.",
            },
          ].map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex items-start gap-3">
              <div className="shrink-0 rounded-lg bg-orange-100 p-2.5 dark:bg-orange-500/10">
                <Icon className="text-orange-500" size={20} />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900 dark:text-white">
                  {title}
                </p>
                <p className="mt-0.5 text-xs leading-5 text-gray-500 dark:text-gray-400">
                  {text}
                </p>
              </div>
            </div>
          ))}
        </section>

        <p className="mt-8 pb-4 text-center text-sm text-gray-500 dark:text-gray-400">
          Thank you for shopping with us!
        </p>
      </main>
    </div>
  );
}