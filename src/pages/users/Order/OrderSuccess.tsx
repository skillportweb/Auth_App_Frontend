import { useState } from "react";
import { useLocation, Link } from "react-router-dom";
import {
  CheckCircle2,
  Package,
  ShoppingBag,
  ArrowRight,
  CalendarDays,
  CreditCard,
  Truck,
  ShieldCheck,
  Copy,
  Check,
  MapPin,
  Printer,
  Headphones,
  RotateCcw,
  BadgeCheck,
  ClipboardCheck,
  Box,
  Home,
} from "lucide-react";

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

interface ShippingAddress {
  name?: string;
  phone?: string;
  line1?: string;
  line2?: string;
  city?: string;
  state?: string;
  pincode?: string;
}

interface OrderDetails {
  orderId: string;
  items: OrderItem[];
  itemCount: number;
  mrpTotal: number;
  sellingPrice: number;
  discount: number;
  deliveryCharge: number;
  totalSavings: number;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  orderDate: string;
  shippingAddress?: ShippingAddress;
  email?: string;
}

const formatPrice = (price: number = 0) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);

const formatDate = (date: string | Date) => {
  if (!date) return "N/A";
  const d = new Date(date);
  if (isNaN(d.getTime())) return "N/A";

  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const formatShortDate = (date: Date) =>
  date.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });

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

/** Estimated delivery window: 4 to 7 days from order date */
const getDeliveryWindow = (orderDate: string) => {
  const base = new Date(orderDate);
  const start = isNaN(base.getTime()) ? new Date() : new Date(base);
  const end = new Date(start);
  start.setDate(start.getDate() + 4);
  end.setDate(end.getDate() + 7);
  return `${formatShortDate(start)} - ${formatShortDate(end)}`;
};

const TRACK_STEPS = [
  { label: "Order Placed", icon: ClipboardCheck },
  { label: "Packed", icon: Box },
  { label: "Shipped", icon: Truck },
  { label: "Delivered", icon: Home },
];

const getActiveStep = (status: string) => {
  switch (status?.toLowerCase()) {
    case "packed":
    case "processing":
      return 1;
    case "shipped":
    case "out for delivery":
      return 2;
    case "delivered":
      return 3;
    default:
      return 0; // confirmed / placed / pending
  }
};

export default function OrderSuccess() {
  const location = useLocation();
  const [copied, setCopied] = useState(false);

  const orderDetails: OrderDetails | null = (() => {
    if (location.state) {
      return location.state as OrderDetails;
    }

    try {
      const savedOrder = sessionStorage.getItem("lastOrder");
      return savedOrder ? JSON.parse(savedOrder) : null;
    } catch {
      return null;
    }
  })();

  if (!orderDetails) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-[#111827] flex items-center justify-center px-4">
        <div className="w-full max-w-md rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-8 text-center shadow-sm">
          <Package className="mx-auto mb-4 h-14 w-14 text-gray-400" />

          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            Order Details Not Found
          </h2>

          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            We couldn't find your order details. Please check your orders.
          </p>

          <Link
            to="/user/orders"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-orange-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-600"
          >
            View My Orders
            <ArrowRight size={17} />
          </Link>
        </div>
      </div>
    );
  }

  const items = orderDetails.items ?? [];
  const totalQty =
    items.reduce((sum, i) => sum + (i.quantity || 0), 0) ||
    orderDetails.itemCount ||
    0;

  const isCOD = orderDetails.paymentMethod?.toLowerCase() === "cod";
  const isPaid = orderDetails.paymentStatus?.toLowerCase() === "paid";
  const activeStep = getActiveStep(orderDetails.orderStatus);
  const address = orderDetails.shippingAddress;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(orderDetails.orderId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard not available */
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 transition-colors dark:bg-[#111827]">
      {/* Top bar */}
      <header className="border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900 print:hidden">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link
            to="/dashboard"
            className="text-lg font-bold text-orange-500 sm:text-xl"
          >
            Home
          </Link>

          <h1 className="text-base font-bold text-gray-900 dark:text-white sm:text-lg">
            Order Confirmation
          </h1>

          <div className="hidden items-center gap-2 text-sm font-medium text-green-600 sm:flex">
            <ShieldCheck size={18} />
            Secure Order
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {/* Success banner */}
        <section className="overflow-hidden rounded-2xl border border-green-200 bg-white shadow-sm dark:border-green-900/50 dark:bg-gray-900">
          <div className="flex flex-col items-center gap-4 bg-gradient-to-r from-green-50 to-emerald-50 p-6 text-center dark:from-green-900/20 dark:to-emerald-900/10 sm:flex-row sm:p-8 sm:text-left">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/40">
              <CheckCircle2
                size={38}
                className="text-green-600 dark:text-green-400"
              />
            </div>

            <div className="min-w-0 flex-1">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white sm:text-2xl">
                Order placed successfully!
              </h2>
              <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
                Thank you for shopping with us.{" "}
                {orderDetails.email
                  ? `A confirmation has been sent to ${orderDetails.email}.`
                  : "We'll keep you updated on every step of your order."}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 divide-y divide-gray-100 border-t border-gray-100 dark:divide-gray-800 dark:border-gray-800 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            <div className="p-4 sm:p-5">
              <p className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">
                Order ID
              </p>
              <div className="mt-1 flex items-center gap-2">
                <p className="break-all text-sm font-bold text-gray-900 dark:text-white">
                  #{orderDetails.orderId}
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

            <div className="p-4 sm:p-5">
              <p className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">
                Order Date
              </p>
              <p className="mt-1 text-sm font-bold text-gray-900 dark:text-white">
                {formatDate(orderDetails.orderDate)}
              </p>
            </div>

            <div className="p-4 sm:p-5">
              <p className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">
                Estimated Delivery
              </p>
              <p className="mt-1 text-sm font-bold text-green-600 dark:text-green-400">
                {getDeliveryWindow(orderDetails.orderDate)}
              </p>
            </div>
          </div>
        </section>

        {/* Order tracker */}
        <section className="mt-6 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-6">
          <h3 className="mb-6 text-base font-bold text-gray-900 dark:text-white">
            Order Status
          </h3>

          <ol className="flex items-start">
            {TRACK_STEPS.map((step, index) => {
              const done = index <= activeStep;
              const Icon = step.icon;
              const isLast = index === TRACK_STEPS.length - 1;

              return (
                <li
                  key={step.label}
                  className={`relative flex flex-1 flex-col items-center text-center ${
                    isLast ? "" : "after:absolute after:left-1/2 after:top-5 after:h-0.5 after:w-full after:content-['']"
                  } ${
                    !isLast && index < activeStep
                      ? "after:bg-green-500"
                      : "after:bg-gray-200 dark:after:bg-gray-700"
                  }`}
                >
                  <div
                    className={`relative z-10 flex h-10 w-10 items-center justify-center rounded-full border-2 ${
                      done
                        ? "border-green-500 bg-green-500 text-white"
                        : "border-gray-300 bg-white text-gray-400 dark:border-gray-600 dark:bg-gray-900"
                    }`}
                  >
                    <Icon size={18} />
                  </div>
                  <span
                    className={`mt-2 text-xs font-medium sm:text-sm ${
                      done
                        ? "text-gray-900 dark:text-white"
                        : "text-gray-400 dark:text-gray-500"
                    }`}
                  >
                    {step.label}
                  </span>
                </li>
              );
            })}
          </ol>
        </section>

        {/* Two column layout */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Left column */}
          <div className="space-y-6 lg:col-span-2">
            {/* Ordered products */}
            <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-6">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-gray-900 dark:text-white">
                    Items in your order
                  </h3>
                  <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
                    {totalQty} {totalQty === 1 ? "item" : "items"}
                  </p>
                </div>
                <Package className="text-orange-500" size={22} />
              </div>

              <div className="divide-y divide-gray-100 dark:divide-gray-800">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start gap-4 py-4 first:pt-0 last:pb-0"
                  >
                    <div className="h-20 w-20 shrink-0 rounded-xl border border-gray-100 bg-gray-50 dark:border-gray-700 dark:bg-gray-800">
                      <img
                        src={item.image}
                        alt={item.name}
                        loading="lazy"
                        className="h-full w-full rounded-xl object-contain p-2"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h4 className="line-clamp-2 font-semibold text-gray-900 dark:text-white">
                        {item.name}
                      </h4>

                      <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-gray-500 dark:text-gray-400">
                        {item.category && <span>{item.category}</span>}
                        {item.weight && <span>Weight: {item.weight}</span>}
                      </div>

                      <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                        Qty: {item.quantity} × {formatPrice(item.price)}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="font-bold text-gray-900 dark:text-white">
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

            {/* Delivery + Payment */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
                <div className="mb-4 flex items-center gap-3">
                  <div className="rounded-lg bg-orange-100 p-2.5 dark:bg-orange-500/10">
                    <MapPin className="text-orange-500" size={20} />
                  </div>
                  <h3 className="text-base font-bold text-gray-900 dark:text-white">
                    Delivery Address
                  </h3>
                </div>

                {address ? (
                  <div className="space-y-1 text-sm text-gray-600 dark:text-gray-300">
                    {address.name && (
                      <p className="font-semibold text-gray-900 dark:text-white">
                        {address.name}
                      </p>
                    )}
                    {address.line1 && <p>{address.line1}</p>}
                    {address.line2 && <p>{address.line2}</p>}
                    <p>
                      {[address.city, address.state, address.pincode]
                        .filter(Boolean)
                        .join(", ")}
                    </p>
                    {address.phone && (
                      <p className="pt-1 text-gray-500 dark:text-gray-400">
                        Phone: {address.phone}
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="text-sm leading-6 text-gray-500 dark:text-gray-400">
                    Your delivery address is saved with this order. You can view
                    it anytime in My Orders.
                  </p>
                )}

                <div className="mt-4 flex items-center gap-2 border-t border-gray-100 pt-4 text-sm text-gray-600 dark:border-gray-800 dark:text-gray-300">
                  <CalendarDays size={17} className="text-orange-500" />
                  Arriving {getDeliveryWindow(orderDetails.orderDate)}
                </div>
              </section>

              <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
                <div className="mb-4 flex items-center gap-3">
                  <div className="rounded-lg bg-orange-100 p-2.5 dark:bg-orange-500/10">
                    <CreditCard className="text-orange-500" size={20} />
                  </div>
                  <h3 className="text-base font-bold text-gray-900 dark:text-white">
                    Payment Details
                  </h3>
                </div>

                <div className="space-y-3 text-sm">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-gray-500 dark:text-gray-400">
                      Method
                    </span>
                    <span className="font-semibold text-gray-900 dark:text-white">
                      {getPaymentMethod(orderDetails.paymentMethod)}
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
                          : "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400"
                      }`}
                    >
                      {orderDetails.paymentStatus || "Pending"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-gray-500 dark:text-gray-400">
                      Order Status
                    </span>
                    <span className="font-semibold text-green-600">
                      {orderDetails.orderStatus || "Confirmed"}
                    </span>
                  </div>
                </div>

                {isCOD && !isPaid && (
                  <p className="mt-4 rounded-lg bg-yellow-50 p-3 text-xs leading-5 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300">
                    Please keep {formatPrice(orderDetails.totalAmount)} ready to
                    pay at the time of delivery.
                  </p>
                )}
              </section>
            </div>
          </div>

          {/* Right column: sticky summary */}
          <aside className="space-y-6 lg:col-span-1">
            <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 lg:sticky lg:top-6">
              <h3 className="mb-4 text-base font-bold text-gray-900 dark:text-white">
                Price Summary
              </h3>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between gap-3">
                  <span className="text-gray-500 dark:text-gray-400">
                    Total MRP ({totalQty} {totalQty === 1 ? "item" : "items"})
                  </span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {formatPrice(orderDetails.mrpTotal)}
                  </span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-gray-500 dark:text-gray-400">
                    Product Discount
                  </span>
                  <span className="font-medium text-green-600">
                    - {formatPrice(orderDetails.discount)}
                  </span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-gray-500 dark:text-gray-400">
                    Delivery Charges
                  </span>
                  <span
                    className={`font-medium ${
                      orderDetails.deliveryCharge === 0
                        ? "text-green-600"
                        : "text-gray-900 dark:text-white"
                    }`}
                  >
                    {orderDetails.deliveryCharge === 0
                      ? "FREE"
                      : formatPrice(orderDetails.deliveryCharge)}
                  </span>
                </div>

                <div className="border-t border-dashed border-gray-200 pt-3 dark:border-gray-700">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-bold text-gray-900 dark:text-white">
                      {isPaid ? "Total Paid" : "Amount Payable"}
                    </span>
                    <span className="text-xl font-bold text-orange-500">
                      {formatPrice(orderDetails.totalAmount)}
                    </span>
                  </div>
                </div>

                {orderDetails.totalSavings > 0 && (
                  <div className="flex items-center gap-2 rounded-lg bg-green-50 p-3 text-sm font-medium text-green-700 dark:bg-green-900/20 dark:text-green-400">
                    <BadgeCheck size={18} className="shrink-0" />
                    You saved {formatPrice(orderDetails.totalSavings)} on this
                    order!
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="mt-5 space-y-3 print:hidden">
                <Link
                  to="/user/orders"
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-orange-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-600"
                >
                  <Truck size={18} />
                  Track Order
                </Link>

                <Link
                  to="/user/orders"
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-700 transition hover:border-orange-500 hover:text-orange-500 dark:border-gray-700 dark:text-gray-200"
                >
                  <ShoppingBag size={18} />
                  View My Orders
                </Link>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-700 transition hover:border-orange-500 hover:text-orange-500 dark:border-gray-700 dark:text-gray-200"
                >
                  <Printer size={18} />
                  Print / Save Invoice
                </button>

                <Link
                  to="/dashboard"
                  className="flex w-full items-center justify-center gap-1 pt-1 text-sm font-semibold text-orange-500 hover:text-orange-600"
                >
                  Continue Shopping
                  <ArrowRight size={16} />
                </Link>
              </div>
            </section>
          </aside>
        </div>

        {/* Trust strip */}
        <section className="mt-6 grid grid-cols-1 gap-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:grid-cols-3 print:hidden">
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
              <div className="rounded-lg bg-orange-100 p-2.5 dark:bg-orange-500/10">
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

        <p className="mt-6 pb-4 text-center text-sm text-gray-500 dark:text-gray-400">
          Thank you for shopping with us. We hope to see you again!
        </p>
      </main>
    </div>
  );
}