
import { Link, useLocation } from "react-router-dom";
import { useMemo } from "react";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  CreditCard,
  MapPin,
  Package,
  ShoppingBag,
  Truck,
  XCircle,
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
}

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
  {
    orderId: "ORD-20261128-002",
    orderDate: "2026-11-28",
    items: [
      {
        id: 3,
        name: "Fresh Orange",
        category: "Fruits",
        price: 240,
        oldPrice: 280,
        weight: "1 Kg",
        image:
          "https://images.unsplash.com/photo-1547514701-42782101795e?w=300",
        quantity: 1,
      },
    ],
    itemCount: 1,
    mrpTotal: 280,
    discount: 40,
    deliveryCharge: 0,
    totalSavings: 40,
    totalAmount: 240,
    paymentMethod: "cod",
    paymentStatus: "Pending",
    orderStatus: "Shipped",
    deliveryAddress: {
      name: "Amit Verma",
      phone: "+91 98765 12345",
      address: "Shastri Nagar",
      city: "Bareilly",
      state: "Uttar Pradesh",
      pincode: "243001",
    },
  },
  {
    orderId: "ORD-20261125-003",
    orderDate: "2026-11-25",
    items: [
      {
        id: 4,
        name: "Fresh Strawberries",
        category: "Fruits",
        price: 250,
        oldPrice: 300,
        weight: "500 g",
        image:
          "https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=300",
        quantity: 1,
      },
    ],
    itemCount: 1,
    mrpTotal: 300,
    discount: 50,
    deliveryCharge: 0,
    totalSavings: 50,
    totalAmount: 250,
    paymentMethod: "upi",
    paymentStatus: "Paid",
    orderStatus: "Processing",
    deliveryAddress: {
      name: "Priya Singh",
      phone: "+91 99887 66554",
      address: "Rajendra Nagar",
      city: "Bareilly",
      state: "Uttar Pradesh",
      pincode: "243001",
    },
  },
  {
    orderId: "ORD-20261120-004",
    orderDate: "2026-11-20",
    items: [
      {
        id: 5,
        name: "Fresh Grapes",
        category: "Fruits",
        price: 300,
        oldPrice: 350,
        weight: "1 Kg",
        image:
          "https://images.unsplash.com/photo-1537640538966-79f369143f8f?w=300",
        quantity: 1,
      },
    ],
    itemCount: 1,
    mrpTotal: 350,
    discount: 50,
    deliveryCharge: 0,
    totalSavings: 50,
    totalAmount: 300,
    paymentMethod: "upi",
    paymentStatus: "Paid",
    orderStatus: "Cancelled",
    deliveryAddress: {
      name: "Neha Gupta",
      phone: "+91 98765 88776",
      address: "Model Town",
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

const trackingSteps = [
  {
    status: "Confirmed",
    title: "Order Confirmed",
    description: "Your order has been confirmed.",
    icon: CheckCircle2,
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
    icon: CheckCircle2,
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

/* =========================================================
   ORDER DETAILS
========================================================= */

export default function UserOrderDetails() {
  const location = useLocation();

  const order = useMemo<Order>(() => {
    const selectedOrder = location.state?.order as Order | undefined;

    if (selectedOrder) {
      return selectedOrder;
    }

    return initialOrders[0];
  }, [location.state]);

  const statusIndex = getStatusIndex(order.orderStatus);

  const isCancelled =
    order.orderStatus?.toLowerCase() === "cancelled";

  const itemCount =
    order.itemCount ??
    order.items.reduce(
      (total, item) => total + item.quantity,
      0
    );

  const mrpTotal =
    order.mrpTotal ??
    order.items.reduce(
      (total, item) =>
        total + (item.oldPrice || item.price) * item.quantity,
      0
    );

  const discount =
    order.discount ??
    Math.max(0, mrpTotal - order.totalAmount);

  const address = order.deliveryAddress;

  return (
    <div className="min-h-screen bg-gray-50 transition-colors dark:bg-[#111827]">
      {/* Header */}

      <header className="border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link
            to="/user/orders"
            className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-orange-500 dark:text-gray-300"
          >
            <ArrowLeft size={18} />
            Back to My Orders
          </Link>

          <h1 className="text-lg font-bold text-gray-900 dark:text-white sm:text-xl">
            Order Details
          </h1>

          <ShoppingBag size={22} className="text-orange-500" />
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Page Heading */}

        <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              Order Details
            </h2>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Complete information about your order.
            </p>
          </div>

          <span
            className={`w-fit rounded-full px-4 py-2 text-sm font-semibold ${
              isCancelled
                ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                : order.orderStatus?.toLowerCase() === "delivered"
                  ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                  : "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400"
            }`}
          >
            {order.orderStatus}
          </span>
        </div>

        {/* Order Overview */}

        <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-6">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Order ID
              </p>

              <p className="mt-2 break-all text-sm font-bold text-gray-900 dark:text-white">
                #{order.orderId}
              </p>
            </div>

            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Order Date
              </p>

              <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-gray-900 dark:text-white">
                <CalendarDays size={16} className="text-orange-500" />
                {formatDate(order.orderDate)}
              </p>
            </div>

            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Total Items
              </p>

              <p className="mt-2 text-sm font-bold text-gray-900 dark:text-white">
                {itemCount} Items
              </p>
            </div>
          </div>
        </section>

        {/* Order Tracking */}

        <section className="mt-7 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-6">
          <div className="mb-7 flex items-center gap-3">
            <div className="rounded-lg bg-orange-100 p-2.5 dark:bg-orange-500/10">
              <Truck className="text-orange-500" size={22} />
            </div>

            <div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                Order Tracking
              </h3>

              <p className="text-xs text-gray-500 dark:text-gray-400">
                Track your order progress.
              </p>
            </div>
          </div>

          {isCancelled ? (
            <div className="flex items-center gap-3 rounded-xl bg-red-50 p-4 dark:bg-red-900/20">
              <XCircle
                className="shrink-0 text-red-500"
                size={25}
              />

              <div>
                <p className="font-semibold text-red-700 dark:text-red-400">
                  Order Cancelled
                </p>

                <p className="mt-1 text-sm text-red-600 dark:text-red-300">
                  This order has been cancelled.
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-4">
              {trackingSteps.map((step, index) => {
                const Icon = step.icon;
                const completed = statusIndex >= index;

                return (
                  <div
                    key={step.status}
                    className="relative flex gap-3 sm:block"
                  >
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
                        completed
                          ? "bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400"
                          : "bg-gray-100 text-gray-400 dark:bg-gray-800 dark:text-gray-500"
                      }`}
                    >
                      <Icon size={21} />
                    </div>

                    <div className="pt-1 sm:mt-3">
                      <p
                        className={`text-sm font-bold ${
                          completed
                            ? "text-gray-900 dark:text-white"
                            : "text-gray-400 dark:text-gray-500"
                        }`}
                      >
                        {step.title}
                      </p>

                      <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                        {step.description}
                      </p>
                    </div>

                    {index < trackingSteps.length - 1 && (
                      <div
                        className={`absolute left-[21px] top-11 h-5 w-0.5 sm:hidden ${
                          statusIndex > index
                            ? "bg-green-500"
                            : "bg-gray-200 dark:bg-gray-700"
                        }`}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Main Content */}

        <div className="mt-7 grid grid-cols-1 gap-7 lg:grid-cols-3">
          {/* Left Column */}

          <div className="space-y-7 lg:col-span-2">
            {/* Products */}

            <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-6">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                    Ordered Products
                  </h3>

                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    {itemCount} items in this order
                  </p>
                </div>

                <Package className="text-orange-500" size={24} />
              </div>

              <div className="divide-y divide-gray-100 dark:divide-gray-800">
                {order.items.map((item) => (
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

                    <div className="sm:text-right">
                      <p className="font-bold text-gray-900 dark:text-white">
                        {formatPrice(item.price * item.quantity)}
                      </p>

                      {item.oldPrice &&
                        item.oldPrice > item.price && (
                          <p className="mt-1 text-xs text-gray-400 line-through">
                            {formatPrice(
                              item.oldPrice * item.quantity
                            )}
                          </p>
                        )}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Delivery Address */}

            <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-6">
              <div className="mb-5 flex items-center gap-3">
                <div className="rounded-lg bg-orange-100 p-2.5 dark:bg-orange-500/10">
                  <MapPin className="text-orange-500" size={21} />
                </div>

                <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                  Delivery Address
                </h3>
              </div>

              {address ? (
                <div className="space-y-2">
                  <p className="font-semibold text-gray-900 dark:text-white">
                    {address.name || "Customer"}
                  </p>

                  {address.phone && (
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      {address.phone}
                    </p>
                  )}

                  <p className="text-sm leading-6 text-gray-500 dark:text-gray-400">
                    {[
                      address.address,
                      address.city,
                      address.state,
                      address.pincode,
                    ]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                </div>
              ) : (
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Delivery address is not available for this order.
                </p>
              )}
            </section>
          </div>

          {/* Right Column */}

          <div className="space-y-7">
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
                <div className="flex justify-between gap-3">
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    Method
                  </span>

                  <span className="text-right text-sm font-semibold text-gray-900 dark:text-white">
                    {getPaymentMethod(order.paymentMethod)}
                  </span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    Payment Status
                  </span>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      order.paymentStatus?.toLowerCase() === "paid"
                        ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                        : order.paymentStatus?.toLowerCase() === "refunded"
                          ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                          : "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400"
                    }`}
                  >
                    {order.paymentStatus || "Pending"}
                  </span>
                </div>
              </div>
            </section>

            {/* Price Summary */}

            <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
              <h3 className="mb-5 text-lg font-bold text-gray-900 dark:text-white">
                Price Summary
              </h3>

              <div className="space-y-4">
                <div className="flex justify-between gap-3 text-sm">
                  <span className="text-gray-500 dark:text-gray-400">
                    Total MRP
                  </span>

                  <span className="font-medium text-gray-900 dark:text-white">
                    {formatPrice(order.mrpTotal ?? mrpTotal)}
                  </span>
                </div>

                <div className="flex justify-between gap-3 text-sm">
                  <span className="text-gray-500 dark:text-gray-400">
                    Discount
                  </span>

                  <span className="font-medium text-green-600">
                    - {formatPrice(discount)}
                  </span>
                </div>

                <div className="flex justify-between gap-3 text-sm">
                  <span className="text-gray-500 dark:text-gray-400">
                    Delivery Charges
                  </span>

                  <span className="font-medium text-gray-900 dark:text-white">
                    {order.deliveryCharge === 0
                      ? "FREE"
                      : formatPrice(order.deliveryCharge ?? 0)}
                  </span>
                </div>

                <div className="border-t border-dashed border-gray-200 pt-4 dark:border-gray-700">
                  <div className="flex justify-between gap-3">
                    <span className="font-bold text-gray-900 dark:text-white">
                      Total Amount
                    </span>

                    <span className="text-xl font-bold text-orange-500">
                      {formatPrice(order.totalAmount)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 rounded-lg bg-green-50 p-3 text-sm font-medium text-green-700 dark:bg-green-900/20 dark:text-green-400">
                  <CheckCircle2 size={18} />
                  You saved{" "}
                  {formatPrice(order.totalSavings ?? discount)}
                </div>
              </div>
            </section>

            {/* Back to Orders */}

            <Link
              to="/user/orders"
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-700 transition hover:border-orange-500 hover:text-orange-500 dark:border-gray-700 dark:text-gray-200"
            >
              <ArrowLeft size={17} />
              Back to My Orders
            </Link>
          </div>
        </div>

        {/* Bottom Note */}

        <p className="mt-8 pb-4 text-center text-sm text-gray-500 dark:text-gray-400">
          Thank you for shopping with us!
        </p>
      </main>
    </div>
  );
}
