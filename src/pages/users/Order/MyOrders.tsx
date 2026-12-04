
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Package,
  Search,
  ShoppingBag,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Eye,
  Filter,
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
    paymentStatus: "Paid",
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

const statusStyles: Record<string, string> = {
  Delivered:
    "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  Shipped:
    "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  Processing:
    "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
  Confirmed:
    "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  Cancelled:
    "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
};

/* =========================================================
   MAIN COMPONENT
========================================================= */

export default function MyOrders() {
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");

  // Currently using dummy orders
  const orders = useMemo(() => initialOrders, []);

  const filters = [
    "All",
    "Processing",
    "Shipped",
    "Delivered",
    "Cancelled",
  ];

  /* =====================================================
     FILTER ORDERS
  ===================================================== */

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.orderId.toLowerCase().includes(search.toLowerCase()) ||
      order.items.some((item) =>
        item.name.toLowerCase().includes(search.toLowerCase())
      );

    const matchesFilter =
      activeFilter === "All" ||
      order.orderStatus === activeFilter;

    return matchesSearch && matchesFilter;
  });

  /* =====================================================
     ORDER STATISTICS
  ===================================================== */

  const totalOrders = orders.length;

  const deliveredOrders = orders.filter(
    (order) => order.orderStatus === "Delivered"
  ).length;

  const activeOrders = orders.filter(
    (order) =>
      order.orderStatus === "Processing" ||
      order.orderStatus === "Confirmed" ||
      order.orderStatus === "Shipped"
  ).length;

  /* =====================================================
     UI
  ===================================================== */

  return (
    <div className="min-h-screen bg-gray-50 transition-colors dark:bg-[#111827]">

      {/* HEADER */}

      <header className="border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link
            to="/dashboard"
            className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-orange-500 dark:text-gray-300"
          >
            <ArrowLeft size={18} />
            Continue Shopping
          </Link>

          <h1 className="text-lg font-bold text-gray-900 dark:text-white sm:text-xl">
            My Orders
          </h1>

          <ShoppingBag className="text-orange-500" size={22} />
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">

        {/* PAGE HEADING */}

        <div className="mb-7">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            My Orders
          </h2>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Track, manage and view your orders.
          </p>
        </div>

        {/* STATISTICS */}

        <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-3">

          {/* TOTAL ORDERS */}

          <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Total Orders
                </p>

                <h3 className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">
                  {totalOrders}
                </h3>
              </div>

              <div className="rounded-lg bg-orange-100 p-3 dark:bg-orange-500/10">
                <Package className="text-orange-500" size={23} />
              </div>
            </div>
          </div>

          {/* ACTIVE ORDERS */}

          <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Active Orders
                </p>

                <h3 className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">
                  {activeOrders}
                </h3>
              </div>

              <div className="rounded-lg bg-blue-100 p-3 dark:bg-blue-500/10">
                <ShoppingBag className="text-blue-500" size={23} />
              </div>
            </div>
          </div>

          {/* DELIVERED ORDERS */}

          <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Delivered Orders
                </p>

                <h3 className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">
                  {deliveredOrders}
                </h3>
              </div>

              <div className="rounded-lg bg-green-100 p-3 dark:bg-green-500/10">
                <Package className="text-green-500" size={23} />
              </div>
            </div>
          </div>
        </div>

        {/* SEARCH AND FILTERS */}

        <section className="mb-6 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

            {/* SEARCH */}

            <div className="relative w-full lg:max-w-sm">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by order ID or product..."
                className="w-full rounded-lg border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-4 text-sm text-gray-900 outline-none transition focus:border-orange-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              />
            </div>

            {/* FILTERS */}

            <div className="flex flex-wrap items-center gap-2">
              <Filter size={17} className="mr-1 text-gray-400" />

              {filters.map((filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setActiveFilter(filter)}
                  className={`rounded-lg px-3 py-2 text-xs font-semibold transition sm:text-sm ${
                    activeFilter === filter
                      ? "bg-orange-500 text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-orange-50 hover:text-orange-500 dark:bg-gray-800 dark:text-gray-300"
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* ORDERS LIST */}

        <section className="space-y-5">
          {filteredOrders.length > 0 ? (
            filteredOrders.map((order) => (
              <div
                key={order.orderId}
                className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-6"
              >

                {/* ORDER HEADER */}

                <div className="flex flex-col justify-between gap-4 border-b border-gray-100 pb-4 dark:border-gray-800 sm:flex-row sm:items-center">
                  <div className="flex flex-wrap gap-x-8 gap-y-3">
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Order ID
                      </p>

                      <p className="mt-1 text-sm font-bold text-gray-900 dark:text-white">
                        #{order.orderId}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Order Date
                      </p>

                      <p className="mt-1 flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                        <CalendarDays size={15} />
                        {formatDate(order.orderDate)}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`w-fit rounded-full px-3 py-1.5 text-xs font-semibold ${
                      statusStyles[order.orderStatus] ||
                      "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300"
                    }`}
                  >
                    {order.orderStatus}
                  </span>
                </div>

                {/* PRODUCTS */}

                <div className="flex flex-col gap-4 py-5">
                  {order.items.slice(0, 2).map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-4"
                    >
                      <div className="h-16 w-16 shrink-0 rounded-lg border border-gray-100 bg-gray-50 dark:border-gray-700 dark:bg-gray-800">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-full w-full rounded-lg object-contain p-1"
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <h4 className="truncate text-sm font-semibold text-gray-900 dark:text-white">
                          {item.name}
                        </h4>

                        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                          Qty: {item.quantity}
                        </p>
                      </div>

                      <p className="text-sm font-semibold text-gray-900 dark:text-white">
                        {formatPrice(item.price * item.quantity)}
                      </p>
                    </div>
                  ))}

                  {order.items.length > 2 && (
                    <p className="text-xs font-medium text-orange-500">
                      + {order.items.length - 2} more products
                    </p>
                  )}
                </div>

                {/* FOOTER */}

                <div className="flex flex-col justify-between gap-4 border-t border-gray-100 pt-4 dark:border-gray-800 sm:flex-row sm:items-center">
                  <div className="flex flex-wrap gap-x-7 gap-y-2">
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Total Amount
                      </p>

                      <p className="mt-1 text-lg font-bold text-gray-900 dark:text-white">
                        {formatPrice(order.totalAmount)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Payment
                      </p>

                      <p className="mt-1 text-sm font-semibold text-gray-800 dark:text-gray-200">
                        {order.paymentMethod}
                      </p>

                      <p
                        className={`mt-0.5 text-xs font-medium ${
                          order.paymentStatus === "Paid"
                            ? "text-green-600"
                            : "text-yellow-600"
                        }`}
                      >
                        {order.paymentStatus}
                      </p>
                    </div>
                  </div>

                  {/* CUSTOMER ORDER DETAILS */}

                  <Link
                    to= {'/user/userorderdetails'}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600"
                  >
                    <Eye size={17} />
                    View Details
                    <ArrowRight size={16} />
                  </Link>
                </div>
              </div>
            ))
          ) : (
            <div className="rounded-xl border border-gray-200 bg-white px-5 py-14 text-center dark:border-gray-800 dark:bg-gray-900">
              <Package className="mx-auto h-14 w-14 text-gray-300 dark:text-gray-600" />

              <h3 className="mt-4 text-lg font-bold text-gray-900 dark:text-white">
                No Orders Found
              </h3>

              <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                No orders match your search or selected filter.
              </p>

              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setActiveFilter("All");
                }}
                className="mt-5 text-sm font-semibold text-orange-500 hover:text-orange-600"
              >
                Clear Filters
              </button>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
