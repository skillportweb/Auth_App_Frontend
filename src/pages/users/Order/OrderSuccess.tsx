
import { useLocation, Link } from "react-router-dom";
import {
  CheckCircle2,
  Package,
  ShoppingBag,
  ArrowRight,
  ArrowLeft,
  CalendarDays,
  CreditCard,
  Truck,
  ShieldCheck,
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
}

const formatPrice = (price: number = 0) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);

const formatDate = (date: string) => {
  if (!date) return "N/A";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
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

export default function OrderSuccess() {
  const location = useLocation();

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

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#111827] transition-colors">
      {/* Header */}
      <header className="border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-orange-500 dark:text-gray-300"
          >
            <ArrowLeft size={18} />
            Continue Shopping
          </Link>

          <h1 className="text-lg font-bold text-gray-900 dark:text-white sm:text-xl">
            Order Confirmation
          </h1>

          <div className="hidden items-center gap-2 text-sm font-medium text-green-600 sm:flex">
            <ShieldCheck size={18} />
            Secure Order
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Success Message */}
        <section className="rounded-2xl border border-green-200 bg-white p-6 text-center shadow-sm dark:border-green-900/50 dark:bg-gray-900 sm:p-10">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
            <CheckCircle2
              size={46}
              className="text-green-600 dark:text-green-400"
            />
          </div>

          <h2 className="mt-5 text-2xl font-bold text-gray-900 dark:text-white sm:text-3xl">
            Thank You for Your Order!
          </h2>

          <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-gray-500 dark:text-gray-400 sm:text-base">
            Your order has been successfully placed. We appreciate your
            purchase and will keep you updated on its progress.
          </p>

          <div className="mx-auto mt-6 grid max-w-xl grid-cols-1 gap-4 rounded-xl bg-gray-50 p-4 dark:bg-gray-800 sm:grid-cols-2">
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Order ID
              </p>
              <p className="mt-1 break-all text-sm font-bold text-gray-900 dark:text-white">
                #{orderDetails.orderId}
              </p>
            </div>

            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Order Date
              </p>
              <p className="mt-1 text-sm font-bold text-gray-900 dark:text-white">
                {formatDate(orderDetails.orderDate)}
              </p>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              to="/user/orders"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-orange-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-orange-600"
            >
              <ShoppingBag size={18} />
              View My Orders
            </Link>

            <Link
              to="/dashboard"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-6 py-3 text-sm font-semibold text-gray-700 transition hover:border-orange-500 hover:text-orange-500 dark:border-gray-700 dark:text-gray-200"
            >
              Continue Shopping
              <ArrowRight size={18} />
            </Link>
          </div>
        </section>

        {/* Order Information */}
        <div className="mt-7 grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Payment Details */}
          <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-lg bg-orange-100 p-2.5 dark:bg-orange-500/10">
                <CreditCard className="text-orange-500" size={21} />
              </div>

              <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                Payment Details
              </h3>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  Payment Method
                </span>
                <span className="text-sm font-semibold text-gray-900 dark:text-white">
                  {getPaymentMethod(orderDetails.paymentMethod)}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  Payment Status
                </span>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    orderDetails.paymentStatus?.toLowerCase() === "paid"
                      ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                      : "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400"
                  }`}
                >
                  {orderDetails.paymentStatus || "Pending"}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  Order Status
                </span>
                <span className="text-sm font-semibold text-green-600">
                  {orderDetails.orderStatus || "Confirmed"}
                </span>
              </div>
            </div>
          </section>

          {/* Delivery Information */}
          <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-lg bg-orange-100 p-2.5 dark:bg-orange-500/10">
                <Truck className="text-orange-500" size={21} />
              </div>

              <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                Delivery Information
              </h3>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                <CalendarDays size={17} className="text-orange-500" />
                Order placed on {formatDate(orderDetails.orderDate)}
              </div>

              <p className="text-sm leading-6 text-gray-500 dark:text-gray-400">
                Your order is confirmed. Delivery updates will be available in
                your My Orders section.
              </p>

              <Link
                to="/user/orders"
                className="inline-flex items-center gap-1 text-sm font-semibold text-orange-500 hover:text-orange-600"
              >
                Track Your Order
                <ArrowRight size={16} />
              </Link>
            </div>
          </section>
        </div>

        {/* Ordered Products */}
        <section className="mt-7 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-6">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                Ordered Products
              </h3>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                {orderDetails.itemCount} items in your order
              </p>
            </div>

            <Package className="text-orange-500" size={24} />
          </div>

          <div className="divide-y divide-gray-100 dark:divide-gray-800">
            {orderDetails.items?.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center"
              >
                <div className="h-20 w-20 shrink-0 rounded-xl border border-gray-100 bg-gray-50 dark:border-gray-700 dark:bg-gray-800">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-full w-full rounded-xl object-contain p-2"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <h4 className="font-semibold text-gray-900 dark:text-white">
                    {item.name}
                  </h4>

                  {item.category && (
                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                      {item.category}
                    </p>
                  )}

                  {item.weight && (
                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                      Weight: {item.weight}
                    </p>
                  )}

                  <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                    Quantity: {item.quantity}
                  </p>
                </div>

                <div className="text-left sm:text-right">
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

        {/* Price Summary */}
        <section className="mt-7 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-6">
          <h3 className="mb-5 text-lg font-bold text-gray-900 dark:text-white">
            Price Summary
          </h3>

          <div className="space-y-4">
            <div className="flex justify-between gap-3 text-sm">
              <span className="text-gray-500 dark:text-gray-400">
                Total MRP
              </span>
              <span className="font-medium text-gray-900 dark:text-white">
                {formatPrice(orderDetails.mrpTotal)}
              </span>
            </div>

            <div className="flex justify-between gap-3 text-sm">
              <span className="text-gray-500 dark:text-gray-400">
                Product Discount
              </span>
              <span className="font-medium text-green-600">
                - {formatPrice(orderDetails.discount)}
              </span>
            </div>

            <div className="flex justify-between gap-3 text-sm">
              <span className="text-gray-500 dark:text-gray-400">
                Delivery Charges
              </span>
              <span className="font-medium text-gray-900 dark:text-white">
                {orderDetails.deliveryCharge === 0
                  ? "FREE"
                  : formatPrice(orderDetails.deliveryCharge)}
              </span>
            </div>

            <div className="border-t border-dashed border-gray-200 pt-4 dark:border-gray-700">
              <div className="flex justify-between gap-3">
                <span className="font-bold text-gray-900 dark:text-white">
                  Total Amount Paid / Payable
                </span>
                <span className="text-xl font-bold text-orange-500">
                  {formatPrice(orderDetails.totalAmount)}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-lg bg-green-50 p-3 text-sm font-medium text-green-700 dark:bg-green-900/20 dark:text-green-400">
              <CheckCircle2 size={18} />
              You saved {formatPrice(orderDetails.totalSavings)} on this order!
            </div>
          </div>
        </section>

        {/* Bottom Note */}
        <p className="mt-7 pb-4 text-center text-sm text-gray-500 dark:text-gray-400">
          Thank you for shopping with us. We hope to see you again!
        </p>
      </main>
    </div>
  );
}
