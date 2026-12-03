
import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  ShoppingBag,
  Download,
  Search,
  Filter,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  Eye,
  Package,
  Truck,
  Clock3,
  CheckCircle2,
  XCircle,
  IndianRupee,
  CreditCard,
  CalendarDays,
  CheckSquare,
  Square,
  SlidersHorizontal,
  RotateCcw,
  X,
  FileSpreadsheet,
} from "lucide-react";

/* =========================================================
   TYPES
========================================================= */

type OrderStatus =
  | "Pending"
  | "Processing"
  | "Shipped"
  | "Delivered"
  | "Cancelled"
  | "Refunded";

type PaymentStatus =
  | "Pending"
  | "Paid"
  | "Failed"
  | "Refunded";

type PaymentMethod =
  | "UPI"
  | "Credit Card"
  | "Debit Card"
  | "Net Banking"
  | "Cash on Delivery"
  | "Wallet";

type OrderSortField =
  | "id"
  | "date"
  | "customer"
  | "amount"
  | "status";

type SortDirection = "asc" | "desc";

interface Order {
  id: string;
  customer: string;
  email: string;
  phone: string;
  items: number;
  productNames: string[];
  amount: number;
  subtotal: number;
  shipping: number;
  discount: number;
  tax: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  date: string;
  expectedDelivery: string;
  shippingAddress: string;
  city: string;
  postalCode: string;
  trackingId: string;
  couponCode?: string;
}

/* =========================================================
   DUMMY DATA
   All dummy data is maintained in this same file.
========================================================= */

const initialOrders: Order[] = [
  {
    id: "ORD-1001",
    customer: "Rahul Sharma",
    email: "rahul@example.com",
    phone: "+91 9876543210",
    items: 2,
    productNames: ["Wireless Headphones", "USB-C Cable"],
    amount: 3498,
    subtotal: 3298,
    shipping: 100,
    discount: 200,
    tax: 300,
    paymentMethod: "UPI",
    paymentStatus: "Paid",
    status: "Delivered",
    date: "2026-12-01",
    expectedDelivery: "2026-12-05",
    shippingAddress: "21, Civil Lines",
    city: "Bareilly",
    postalCode: "243001",
    trackingId: "TRK1001001",
    couponCode: "WELCOME200",
  },
  {
    id: "ORD-1002",
    customer: "Priya Verma",
    email: "priya@example.com",
    phone: "+91 9876543211",
    items: 1,
    productNames: ["Smart Watch"],
    amount: 4999,
    subtotal: 4999,
    shipping: 0,
    discount: 0,
    tax: 450,
    paymentMethod: "Credit Card",
    paymentStatus: "Paid",
    status: "Shipped",
    date: "2026-12-01",
    expectedDelivery: "2026-12-06",
    shippingAddress: "14, Sector 62",
    city: "Noida",
    postalCode: "201301",
    trackingId: "TRK1001002",
  },
  {
    id: "ORD-1003",
    customer: "Amit Kumar",
    email: "amit@example.com",
    phone: "+91 9876543212",
    items: 3,
    productNames: ["Bluetooth Speaker", "Power Bank", "USB Cable"],
    amount: 5297,
    subtotal: 5097,
    shipping: 100,
    discount: 200,
    tax: 450,
    paymentMethod: "Cash on Delivery",
    paymentStatus: "Pending",
    status: "Processing",
    date: "2026-11-30",
    expectedDelivery: "2026-12-07",
    shippingAddress: "45, Indirapuram",
    city: "Ghaziabad",
    postalCode: "201014",
    trackingId: "TRK1001003",
  },
  {
    id: "ORD-1004",
    customer: "Neha Singh",
    email: "neha@example.com",
    phone: "+91 9876543213",
    items: 1,
    productNames: ["Laptop Stand"],
    amount: 1299,
    subtotal: 1299,
    shipping: 0,
    discount: 0,
    tax: 117,
    paymentMethod: "UPI",
    paymentStatus: "Paid",
    status: "Pending",
    date: "2026-11-30",
    expectedDelivery: "2026-12-08",
    shippingAddress: "22, Raj Nagar",
    city: "Ghaziabad",
    postalCode: "201002",
    trackingId: "",
  },
  {
    id: "ORD-1005",
    customer: "Vikas Gupta",
    email: "vikas@example.com",
    phone: "+91 9876543214",
    items: 2,
    productNames: ["Mechanical Keyboard", "Gaming Mouse"],
    amount: 4798,
    subtotal: 4798,
    shipping: 100,
    discount: 100,
    tax: 400,
    paymentMethod: "Debit Card",
    paymentStatus: "Paid",
    status: "Cancelled",
    date: "2026-11-29",
    expectedDelivery: "2026-12-05",
    shippingAddress: "17, Lajpat Nagar",
    city: "New Delhi",
    postalCode: "110024",
    trackingId: "",
  },
  {
    id: "ORD-1006",
    customer: "Anjali Mehta",
    email: "anjali@example.com",
    phone: "+91 9876543215",
    items: 1,
    productNames: ["USB-C Hub"],
    amount: 899,
    subtotal: 899,
    shipping: 50,
    discount: 0,
    tax: 81,
    paymentMethod: "Net Banking",
    paymentStatus: "Paid",
    status: "Delivered",
    date: "2026-11-28",
    expectedDelivery: "2026-12-02",
    shippingAddress: "8, Vaishali",
    city: "Ghaziabad",
    postalCode: "201010",
    trackingId: "TRK1001006",
  },
  {
    id: "ORD-1007",
    customer: "Rohit Yadav",
    email: "rohit@example.com",
    phone: "+91 9876543216",
    items: 2,
    productNames: ["Gaming Mouse", "Mouse Pad"],
    amount: 2199,
    subtotal: 2199,
    shipping: 0,
    discount: 0,
    tax: 198,
    paymentMethod: "Wallet",
    paymentStatus: "Paid",
    status: "Shipped",
    date: "2026-11-27",
    expectedDelivery: "2026-12-04",
    shippingAddress: "11, Model Town",
    city: "Delhi",
    postalCode: "110009",
    trackingId: "TRK1001007",
  },
  {
    id: "ORD-1008",
    customer: "Pooja Agarwal",
    email: "pooja@example.com",
    phone: "+91 9876543217",
    items: 1,
    productNames: ["Monitor"],
    amount: 8999,
    subtotal: 8999,
    shipping: 0,
    discount: 500,
    tax: 810,
    paymentMethod: "Credit Card",
    paymentStatus: "Refunded",
    status: "Refunded",
    date: "2026-11-26",
    expectedDelivery: "2026-12-03",
    shippingAddress: "32, Sector 18",
    city: "Noida",
    postalCode: "201301",
    trackingId: "",
    couponCode: "SAVE500",
  },
  {
    id: "ORD-1009",
    customer: "Karan Malhotra",
    email: "karan@example.com",
    phone: "+91 9876543218",
    items: 2,
    productNames: ["Smart Watch", "Wireless Charger"],
    amount: 6499,
    subtotal: 6499,
    shipping: 100,
    discount: 300,
    tax: 585,
    paymentMethod: "UPI",
    paymentStatus: "Paid",
    status: "Processing",
    date: "2026-11-25",
    expectedDelivery: "2026-12-06",
    shippingAddress: "19, Sector 15",
    city: "Gurugram",
    postalCode: "122001",
    trackingId: "",
  },
  {
    id: "ORD-1010",
    customer: "Simran Kaur",
    email: "simran@example.com",
    phone: "+91 9876543219",
    items: 1,
    productNames: ["Bluetooth Speaker"],
    amount: 1799,
    subtotal: 1799,
    shipping: 50,
    discount: 0,
    tax: 162,
    paymentMethod: "Cash on Delivery",
    paymentStatus: "Pending",
    status: "Pending",
    date: "2026-11-24",
    expectedDelivery: "2026-12-09",
    shippingAddress: "5, Sector 21",
    city: "Faridabad",
    postalCode: "121001",
    trackingId: "",
  },
  {
    id: "ORD-1011",
    customer: "Arjun Patel",
    email: "arjun@example.com",
    phone: "+91 9876543220",
    items: 3,
    productNames: ["Laptop Stand", "Keyboard", "Mouse"],
    amount: 5899,
    subtotal: 5899,
    shipping: 100,
    discount: 400,
    tax: 530,
    paymentMethod: "Debit Card",
    paymentStatus: "Failed",
    status: "Cancelled",
    date: "2026-11-23",
    expectedDelivery: "2026-12-01",
    shippingAddress: "9, Sector 44",
    city: "Noida",
    postalCode: "201303",
    trackingId: "",
  },
  {
    id: "ORD-1012",
    customer: "Sneha Joshi",
    email: "sneha@example.com",
    phone: "+91 9876543221",
    items: 1,
    productNames: ["Mechanical Keyboard"],
    amount: 3299,
    subtotal: 3299,
    shipping: 0,
    discount: 0,
    tax: 297,
    paymentMethod: "UPI",
    paymentStatus: "Paid",
    status: "Delivered",
    date: "2026-11-22",
    expectedDelivery: "2026-11-29",
    shippingAddress: "41, Civil Lines",
    city: "Bareilly",
    postalCode: "243001",
    trackingId: "TRK1001012",
  },
];

/* =========================================================
   FILTER TYPES
========================================================= */

interface OrderFilters {
  search: string;
  status: string;
  paymentStatus: string;
  paymentMethod: string;
  fromDate: string;
  toDate: string;
  minAmount: string;
  maxAmount: string;
}

const defaultFilters: OrderFilters = {
  search: "",
  status: "All",
  paymentStatus: "All",
  paymentMethod: "All",
  fromDate: "",
  toDate: "",
  minAmount: "",
  maxAmount: "",
};

const orderStatuses: OrderStatus[] = [
  "Pending",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
  "Refunded",
];

const paymentStatuses: PaymentStatus[] = [
  "Pending",
  "Paid",
  "Failed",
  "Refunded",
];

const paymentMethods: PaymentMethod[] = [
  "UPI",
  "Credit Card",
  "Debit Card",
  "Net Banking",
  "Cash on Delivery",
  "Wallet",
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
  if (!date) return "-";

  return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const statusStyles: Record<OrderStatus, string> = {
  Pending:
    "bg-amber-500/10 text-amber-600 border-amber-500/20",
  Processing:
    "bg-blue-500/10 text-blue-500 border-blue-500/20",
  Shipped:
    "bg-purple-500/10 text-purple-500 border-purple-500/20",
  Delivered:
    "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
  Cancelled:
    "bg-red-500/10 text-red-500 border-red-500/20",
  Refunded:
    "bg-gray-500/10 text-gray-500 border-gray-500/20",
};

const paymentStyles: Record<PaymentStatus, string> = {
  Pending:
    "bg-amber-500/10 text-amber-600 border-amber-500/20",
  Paid:
    "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
  Failed:
    "bg-red-500/10 text-red-500 border-red-500/20",
  Refunded:
    "bg-gray-500/10 text-gray-500 border-gray-500/20",
};

function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full border px-2.5 py-1 text-[10px] font-semibold ${statusStyles[status]}`}
    >
      {status}
    </span>
  );
}

function PaymentBadge({ status }: { status: PaymentStatus }) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full border px-2.5 py-1 text-[10px] font-semibold ${paymentStyles[status]}`}
    >
      {status}
    </span>
  );
}

function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  color,
}: {
  title: string;
  value: string;
  subtitle: string;
  icon: React.ElementType;
  color: string;
}) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-lg dark:border-white/10 dark:bg-[#0d1017]">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
            {title}
          </p>
          <h3 className="mt-2 text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
            {value}
          </h3>
          <p className="mt-1 text-[10px] text-gray-500 dark:text-gray-400">
            {subtitle}
          </p>
        </div>

        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={21} />
        </div>
      </div>
    </div>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
}) {
  return (
    <label className="block min-w-0">
      <span className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
        {label}
      </span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50 px-3 text-xs text-gray-700 outline-none transition focus:border-orange-500 dark:border-white/10 dark:bg-[#08090b] dark:text-gray-200"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}

function InfoItem({
  label,
  value,
}: {
  label: string;
  value: ReactNode;
}) {
  return (
    <div>
      <p className="text-[10px] font-medium uppercase tracking-wide text-gray-500">
        {label}
      </p>
      <div className="mt-1 text-xs font-medium text-gray-800 dark:text-gray-200">
        {value}
      </div>
    </div>
  );
}

/* =========================================================
   MAIN ORDERS COMPONENT
========================================================= */

export default function Orders() {
  const [orders, setOrders] = useState<Order[]>(initialOrders);

  const [filters, setFilters] =
    useState<OrderFilters>(defaultFilters);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  const [sortField, setSortField] =
    useState<OrderSortField>("date");

  const [sortDirection, setSortDirection] =
    useState<SortDirection>("desc");

  const [bulkStatus, setBulkStatus] =
    useState<OrderStatus | "">("");

  const [selectedOrder, setSelectedOrder] =
    useState<Order | null>(null);

  const [showFilters, setShowFilters] = useState(true);
  const [notification, setNotification] = useState("");

  /* =====================================================
     STATISTICS
  ===================================================== */

  const stats = useMemo(() => {
    const totalRevenue = orders
      .filter(
        (order) =>
          order.paymentStatus === "Paid" &&
          order.status !== "Refunded"
      )
      .reduce((sum, order) => sum + order.amount, 0);

    return {
      total: orders.length,
      pending: orders.filter((o) => o.status === "Pending").length,
      processing: orders.filter(
        (o) => o.status === "Processing"
      ).length,
      shipped: orders.filter((o) => o.status === "Shipped").length,
      delivered: orders.filter(
        (o) => o.status === "Delivered"
      ).length,
      cancelled: orders.filter(
        (o) => o.status === "Cancelled"
      ).length,
      refunded: orders.filter(
        (o) => o.status === "Refunded"
      ).length,
      revenue: totalRevenue,
    };
  }, [orders]);

  /* =====================================================
     FILTER ORDERS
  ===================================================== */

  const filteredOrders = useMemo(() => {
    const searchValue = filters.search.toLowerCase().trim();

    return orders.filter((order) => {
      const matchesSearch =
        !searchValue ||
        order.id.toLowerCase().includes(searchValue) ||
        order.customer.toLowerCase().includes(searchValue) ||
        order.email.toLowerCase().includes(searchValue) ||
        order.phone.toLowerCase().includes(searchValue) ||
        order.trackingId.toLowerCase().includes(searchValue) ||
        order.productNames.some((product) =>
          product.toLowerCase().includes(searchValue)
        );

      const matchesStatus =
        filters.status === "All" ||
        order.status === filters.status;

      const matchesPaymentStatus =
        filters.paymentStatus === "All" ||
        order.paymentStatus === filters.paymentStatus;

      const matchesPaymentMethod =
        filters.paymentMethod === "All" ||
        order.paymentMethod === filters.paymentMethod;

      const matchesFromDate =
        !filters.fromDate || order.date >= filters.fromDate;

      const matchesToDate =
        !filters.toDate || order.date <= filters.toDate;

      const matchesMinAmount =
        filters.minAmount === "" ||
        order.amount >= Number(filters.minAmount);

      const matchesMaxAmount =
        filters.maxAmount === "" ||
        order.amount <= Number(filters.maxAmount);

      return (
        matchesSearch &&
        matchesStatus &&
        matchesPaymentStatus &&
        matchesPaymentMethod &&
        matchesFromDate &&
        matchesToDate &&
        matchesMinAmount &&
        matchesMaxAmount
      );
    });
  }, [orders, filters]);

  /* =====================================================
     SORT ORDERS
  ===================================================== */

  const sortedOrders = useMemo(() => {
    return [...filteredOrders].sort((a, b) => {
      let result = 0;

      switch (sortField) {
        case "id":
          result = a.id.localeCompare(b.id);
          break;
        case "date":
          result = a.date.localeCompare(b.date);
          break;
        case "amount":
          result = a.amount - b.amount;
          break;
        case "customer":
          result = a.customer.localeCompare(b.customer);
          break;
        case "status":
          result = a.status.localeCompare(b.status);
          break;
      }

      return sortDirection === "asc" ? result : -result;
    });
  }, [filteredOrders, sortField, sortDirection]);

  /* =====================================================
     PAGINATION
  ===================================================== */

  const totalPages = Math.max(
    1,
    Math.ceil(sortedOrders.length / pageSize)
  );

  const paginatedOrders = useMemo(() => {
    const start = (page - 1) * pageSize;
    return sortedOrders.slice(start, start + pageSize);
  }, [sortedOrders, page, pageSize]);

  useEffect(() => {
    setPage(1);
    setSelectedIds([]);
  }, [filters, pageSize]);

  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [page, totalPages]);

  /* =====================================================
     NOTIFICATION
  ===================================================== */

  const showNotification = (message: string) => {
    setNotification(message);
    window.setTimeout(() => setNotification(""), 3000);
  };

  /* =====================================================
     SELECTION
  ===================================================== */

  const handleSelect = (id: string) => {
    setSelectedIds((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  };

  const visibleIds = paginatedOrders.map((order) => order.id);

  const allVisibleSelected =
    visibleIds.length > 0 &&
    visibleIds.every((id) => selectedIds.includes(id));

  const handleSelectAll = () => {
    setSelectedIds((previous) =>
      allVisibleSelected
        ? previous.filter((id) => !visibleIds.includes(id))
        : [...new Set([...previous, ...visibleIds])]
    );
  };

  /* =====================================================
     SORT HANDLER
  ===================================================== */

  const handleSort = (field: OrderSortField) => {
    if (sortField === field) {
      setSortDirection((previous) =>
        previous === "asc" ? "desc" : "asc"
      );
    } else {
      setSortField(field);
      setSortDirection(field === "date" ? "desc" : "asc");
    }
  };

  /* =====================================================
     UPDATE ORDER STATUS
  ===================================================== */

  const updateOrderStatus = (
    orderId: string,
    status: OrderStatus
  ) => {
    setOrders((previous) =>
      previous.map((order) =>
        order.id === orderId
          ? {
              ...order,
              status,
              paymentStatus:
                status === "Refunded"
                  ? "Refunded"
                  : order.paymentStatus,
            }
          : order
      )
    );

    setSelectedOrder((previous) =>
      previous && previous.id === orderId
        ? {
            ...previous,
            status,
            paymentStatus:
              status === "Refunded"
                ? "Refunded"
                : previous.paymentStatus,
          }
        : previous
    );

    showNotification(`${orderId} updated to ${status}`);
  };

  /* =====================================================
     BULK STATUS UPDATE
  ===================================================== */

  const handleBulkStatusUpdate = () => {
    if (!bulkStatus || selectedIds.length === 0) return;

    setOrders((previous) =>
      previous.map((order) =>
        selectedIds.includes(order.id)
          ? {
              ...order,
              status: bulkStatus,
              paymentStatus:
                bulkStatus === "Refunded"
                  ? "Refunded"
                  : order.paymentStatus,
            }
          : order
      )
    );

    showNotification(
      `${selectedIds.length} orders updated to ${bulkStatus}`
    );

    setSelectedIds([]);
    setBulkStatus("");
  };

  /* =====================================================
     RESET FILTERS
  ===================================================== */

  const handleResetFilters = () => {
    setFilters(defaultFilters);
    setPage(1);
    setSelectedIds([]);
  };

  /* =====================================================
     CSV EXPORT
  ===================================================== */

  const handleExport = () => {
    if (filteredOrders.length === 0) {
      showNotification("No orders available to export");
      return;
    }

    const headers = [
      "Order ID",
      "Customer",
      "Email",
      "Phone",
      "Products",
      "Items",
      "Subtotal",
      "Discount",
      "Shipping",
      "Tax",
      "Total Amount",
      "Payment Method",
      "Payment Status",
      "Order Status",
      "Order Date",
      "Expected Delivery",
      "Tracking ID",
      "City",
      "Postal Code",
    ];

    const escapeCSV = (value: string | number) =>
      `"${String(value).replace(/"/g, '""')}"`;

    const rows = filteredOrders.map((order) => [
      order.id,
      order.customer,
      order.email,
      order.phone,
      order.productNames.join("; "),
      order.items,
      order.subtotal,
      order.discount,
      order.shipping,
      order.tax,
      order.amount,
      order.paymentMethod,
      order.paymentStatus,
      order.status,
      order.date,
      order.expectedDelivery,
      order.trackingId,
      order.city,
      order.postalCode,
    ]);

    const csv = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) => row.map(escapeCSV).join(",")),
    ].join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download = `orders-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;

    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);

    URL.revokeObjectURL(url);

    showNotification("Orders CSV exported successfully");
  };

  const startItem =
    sortedOrders.length === 0 ? 0 : (page - 1) * pageSize + 1;

  const endItem = Math.min(
    page * pageSize,
    sortedOrders.length
  );

  /* =====================================================
     UI
  ===================================================== */

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 dark:bg-[#08090b] dark:text-white">
      <div className="mx-auto max-w-[1600px] space-y-6">

        {/* NOTIFICATION */}

        {notification && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-xs font-medium text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 size={16} />
            {notification}
          </div>
        )}

        {/* HEADER */}

        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-500/10 text-orange-500">
                <ShoppingBag size={19} />
              </div>

              <span className="text-xs font-semibold text-orange-500">
                Store Management
              </span>
            </div>

            <h1 className="text-[28px] font-bold tracking-tight sm:text-[34px]">
              Orders
            </h1>

            <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
              Manage, monitor and track all customer orders from one place.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 text-xs font-semibold text-gray-600 transition hover:border-orange-500 hover:text-orange-500 dark:border-white/10 dark:bg-[#0d1017] dark:text-gray-300"
            >
              <RefreshCw size={15} />
              Reset Filters
            </button>

            <button
              type="button"
              onClick={handleExport}
              disabled={filteredOrders.length === 0}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-red-500 px-5 text-xs font-semibold text-white shadow-lg shadow-orange-500/20 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Download size={16} />
              Export CSV
            </button>
          </div>
        </div>

        {/* STATS */}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Orders"
            value={String(stats.total)}
            subtitle="All orders received"
            icon={ShoppingBag}
            color="bg-orange-500/10 text-orange-500"
          />

          <StatCard
            title="Pending Orders"
            value={String(stats.pending)}
            subtitle="Awaiting confirmation"
            icon={Clock3}
            color="bg-amber-500/10 text-amber-500"
          />

          <StatCard
            title="Processing Orders"
            value={String(stats.processing)}
            subtitle="Currently being prepared"
            icon={Package}
            color="bg-blue-500/10 text-blue-500"
          />

          <StatCard
            title="Shipped Orders"
            value={String(stats.shipped)}
            subtitle="Orders in transit"
            icon={Truck}
            color="bg-purple-500/10 text-purple-500"
          />

          <StatCard
            title="Delivered Orders"
            value={String(stats.delivered)}
            subtitle="Successfully delivered"
            icon={CheckCircle2}
            color="bg-emerald-500/10 text-emerald-500"
          />

          <StatCard
            title="Cancelled Orders"
            value={String(stats.cancelled)}
            subtitle="Cancelled orders"
            icon={XCircle}
            color="bg-red-500/10 text-red-500"
          />

          <StatCard
            title="Refunded Orders"
            value={String(stats.refunded)}
            subtitle="Refunded orders"
            icon={RotateCcw}
            color="bg-gray-500/10 text-gray-500"
          />

          <StatCard
            title="Paid Order Revenue"
            value={formatCurrency(stats.revenue)}
            subtitle="Paid orders excluding refunded"
            icon={IndianRupee}
            color="bg-emerald-500/10 text-emerald-500"
          />
        </div>

        {/* QUICK STATUS SUMMARY */}

        <div className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-white/10 dark:bg-[#0d1017]">
          <div className="mb-3 flex items-center gap-2">
            <SlidersHorizontal size={16} className="text-orange-500" />
            <h2 className="text-xs font-bold">Order Status Overview</h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {orderStatuses.map((status) => {
              const count = orders.filter(
                (order) => order.status === status
              ).length;

              return (
                <button
                  key={status}
                  type="button"
                  onClick={() =>
                    setFilters((previous) => ({
                      ...previous,
                      status:
                        previous.status === status ? "All" : status,
                    }))
                  }
                  className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-[10px] font-semibold transition ${
                    filters.status === status
                      ? "border-orange-500 bg-orange-500/10 text-orange-500"
                      : "border-gray-200 text-gray-600 hover:border-orange-500 dark:border-white/10 dark:text-gray-300"
                  }`}
                >
                  {status}
                  <span className="rounded-md bg-gray-100 px-1.5 py-0.5 dark:bg-white/10">
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* FILTERS */}

        <div className="rounded-2xl border border-gray-200 bg-white dark:border-white/10 dark:bg-[#0d1017]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 px-5 py-4 dark:border-white/10">
            <div className="flex items-center gap-2">
              <div className="rounded-lg bg-orange-500/10 p-2 text-orange-500">
                <Filter size={16} />
              </div>

              <div>
                <h2 className="text-sm font-bold">Filter Orders</h2>
                <p className="mt-0.5 text-[10px] text-gray-500">
                  Search and narrow down your orders
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowFilters((previous) => !previous)}
              className="flex items-center gap-2 text-xs font-semibold text-orange-500"
            >
              {showFilters ? "Hide Filters" : "Show Filters"}
              <SlidersHorizontal size={15} />
            </button>
          </div>

          {showFilters && (
            <div className="space-y-4 p-5">
              {/* Search */}

              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type="text"
                  value={filters.search}
                  onChange={(e) =>
                    setFilters((previous) => ({
                      ...previous,
                      search: e.target.value,
                    }))
                  }
                  placeholder="Search by order ID, customer, email, phone, product or tracking ID..."
                  className="h-11 w-full rounded-xl border border-gray-200 bg-gray-50 pl-10 pr-4 text-xs text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-orange-500 dark:border-white/10 dark:bg-[#08090b] dark:text-white"
                />
              </div>

              {/* Dropdown Filters */}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <FilterSelect
                  label="Order Status"
                  value={filters.status}
                  onChange={(value) =>
                    setFilters((previous) => ({
                      ...previous,
                      status: value,
                    }))
                  }
                  options={["All", ...orderStatuses]}
                />

                <FilterSelect
                  label="Payment Status"
                  value={filters.paymentStatus}
                  onChange={(value) =>
                    setFilters((previous) => ({
                      ...previous,
                      paymentStatus: value,
                    }))
                  }
                  options={["All", ...paymentStatuses]}
                />

                <FilterSelect
                  label="Payment Method"
                  value={filters.paymentMethod}
                  onChange={(value) =>
                    setFilters((previous) => ({
                      ...previous,
                      paymentMethod: value,
                    }))
                  }
                  options={["All", ...paymentMethods]}
                />

                <div>
                  <span className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                    From Date
                  </span>
                  <input
                    type="date"
                    value={filters.fromDate}
                    max={filters.toDate || undefined}
                    onChange={(e) =>
                      setFilters((previous) => ({
                        ...previous,
                        fromDate: e.target.value,
                      }))
                    }
                    className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50 px-3 text-xs text-gray-700 outline-none focus:border-orange-500 dark:border-white/10 dark:bg-[#08090b] dark:text-gray-200"
                  />
                </div>

                <div>
                  <span className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                    To Date
                  </span>
                  <input
                    type="date"
                    value={filters.toDate}
                    min={filters.fromDate || undefined}
                    onChange={(e) =>
                      setFilters((previous) => ({
                        ...previous,
                        toDate: e.target.value,
                      }))
                    }
                    className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50 px-3 text-xs text-gray-700 outline-none focus:border-orange-500 dark:border-white/10 dark:bg-[#08090b] dark:text-gray-200"
                  />
                </div>

                <div>
                  <span className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                    Minimum Amount
                  </span>
                  <input
                    type="number"
                    min="0"
                    value={filters.minAmount}
                    onChange={(e) =>
                      setFilters((previous) => ({
                        ...previous,
                        minAmount: e.target.value,
                      }))
                    }
                    placeholder="Min amount"
                    className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50 px-3 text-xs text-gray-700 outline-none focus:border-orange-500 dark:border-white/10 dark:bg-[#08090b] dark:text-gray-200"
                  />
                </div>

                <div>
                  <span className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                    Maximum Amount
                  </span>
                  <input
                    type="number"
                    min="0"
                    value={filters.maxAmount}
                    onChange={(e) =>
                      setFilters((previous) => ({
                        ...previous,
                        maxAmount: e.target.value,
                      }))
                    }
                    placeholder="Max amount"
                    className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50 px-3 text-xs text-gray-700 outline-none focus:border-orange-500 dark:border-white/10 dark:bg-[#08090b] dark:text-gray-200"
                  />
                </div>

                <div className="flex items-end">
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-gray-200 text-xs font-semibold text-gray-600 transition hover:border-orange-500 hover:text-orange-500 dark:border-white/10 dark:text-gray-300"
                  >
                    <RefreshCw size={14} />
                    Clear All Filters
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* BULK ACTIONS */}

        {selectedIds.length > 0 && (
          <div className="flex flex-col justify-between gap-3 rounded-xl border border-orange-500/20 bg-orange-500/5 p-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2 text-xs font-semibold text-orange-500">
              <CheckSquare size={17} />
              {selectedIds.length} order(s) selected
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={bulkStatus}
                onChange={(e) =>
                  setBulkStatus(e.target.value as OrderStatus | "")
                }
                className="h-9 rounded-lg border border-gray-200 bg-white px-3 text-xs text-gray-700 outline-none focus:border-orange-500 dark:border-white/10 dark:bg-[#0d1017] dark:text-gray-200"
              >
                <option value="">Select new status</option>
                {orderStatuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>

              <button
                type="button"
                disabled={!bulkStatus}
                onClick={handleBulkStatusUpdate}
                className="h-9 rounded-lg bg-gradient-to-r from-orange-500 to-red-500 px-4 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                Apply to Selected
              </button>

              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="flex h-9 items-center gap-1 rounded-lg border border-gray-200 px-3 text-xs font-semibold text-gray-600 dark:border-white/10 dark:text-gray-300"
              >
                <X size={14} />
                Clear
              </button>
            </div>
          </div>
        )}

        {/* ORDERS TABLE */}

        <div className="rounded-2xl border border-gray-200 bg-white dark:border-white/10 dark:bg-[#0d1017]">
          <div className="flex flex-col gap-3 border-b border-gray-200 px-5 py-4 dark:border-white/10 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-sm font-bold">All Orders</h2>
              <p className="mt-1 text-[10px] text-gray-500">
                {filteredOrders.length} orders matching your filters
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-orange-500/10 px-3 py-1.5 text-[10px] font-semibold text-orange-500">
                {selectedIds.length} selected
              </span>

              <span className="rounded-full bg-gray-100 px-3 py-1.5 text-[10px] font-semibold text-gray-600 dark:bg-white/10 dark:text-gray-300">
                {filteredOrders.length} results
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1250px] text-left">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50 text-[10px] uppercase tracking-wide text-gray-500 dark:border-white/10 dark:bg-[#11151e] dark:text-gray-400">
                  <th className="w-12 px-5 py-4">
                    <button
                      type="button"
                      onClick={handleSelectAll}
                      aria-label="Select all visible orders"
                      className="text-orange-500"
                    >
                      {allVisibleSelected ? (
                        <CheckSquare size={17} />
                      ) : (
                        <Square size={17} />
                      )}
                    </button>
                  </th>

                  <th className="px-4 py-4 font-semibold">
                    <button
                      type="button"
                      onClick={() => handleSort("id")}
                      className="flex items-center gap-1"
                    >
                      Order ID
                      <ArrowUpDown size={12} />
                    </button>
                  </th>

                  <th className="px-4 py-4 font-semibold">
                    <button
                      type="button"
                      onClick={() => handleSort("customer")}
                      className="flex items-center gap-1"
                    >
                      Customer
                      <ArrowUpDown size={12} />
                    </button>
                  </th>

                  <th className="px-4 py-4 font-semibold">Items</th>

                  <th className="px-4 py-4 font-semibold">
                    <button
                      type="button"
                      onClick={() => handleSort("amount")}
                      className="flex items-center gap-1"
                    >
                      Total Amount
                      <ArrowUpDown size={12} />
                    </button>
                  </th>

                  <th className="px-4 py-4 font-semibold">Payment</th>

                  <th className="px-4 py-4 font-semibold">
                    <button
                      type="button"
                      onClick={() => handleSort("status")}
                      className="flex items-center gap-1"
                    >
                      Order Status
                      <ArrowUpDown size={12} />
                    </button>
                  </th>

                  <th className="px-4 py-4 font-semibold">
                    <button
                      type="button"
                      onClick={() => handleSort("date")}
                      className="flex items-center gap-1"
                    >
                      Order Date
                      <ArrowUpDown size={12} />
                    </button>
                  </th>

                  <th className="px-4 py-4 text-right font-semibold">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100 dark:divide-white/10">
                {paginatedOrders.map((order) => {
                  const isSelected = selectedIds.includes(order.id);

                  return (
                    <tr
                      key={order.id}
                      className={`transition hover:bg-gray-50 dark:hover:bg-[#151a24] ${
                        isSelected
                          ? "bg-orange-500/5"
                          : ""
                      }`}
                    >
                      <td className="px-5 py-4">
                        <button
                          type="button"
                          onClick={() => handleSelect(order.id)}
                          aria-label={`Select ${order.id}`}
                          className="text-orange-500"
                        >
                          {isSelected ? (
                            <CheckSquare size={17} />
                          ) : (
                            <Square size={17} />
                          )}
                        </button>
                      </td>

                      <td className="px-4 py-4">
                        <p className="text-xs font-bold text-orange-500">
                          {order.id}
                        </p>
                        {order.trackingId && (
                          <p className="mt-1 text-[9px] text-gray-500">
                            {order.trackingId}
                          </p>
                        )}
                      </td>

                      <td className="px-4 py-4">
                        <p className="text-xs font-semibold text-gray-900 dark:text-white">
                          {order.customer}
                        </p>
                        <p className="mt-1 text-[10px] text-gray-500">
                          {order.email}
                        </p>
                      </td>

                      <td className="px-4 py-4">
                        <p className="text-xs font-semibold text-gray-800 dark:text-gray-200">
                          {order.items} item(s)
                        </p>
                        <p className="mt-1 max-w-[160px] truncate text-[10px] text-gray-500">
                          {order.productNames.join(", ")}
                        </p>
                      </td>

                      <td className="px-4 py-4">
                        <p className="text-xs font-bold text-gray-900 dark:text-white">
                          {formatCurrency(order.amount)}
                        </p>
                      </td>

                      <td className="px-4 py-4">
                        <p className="mb-1 text-[10px] text-gray-600 dark:text-gray-300">
                          {order.paymentMethod}
                        </p>
                        <PaymentBadge status={order.paymentStatus} />
                      </td>

                      <td className="px-4 py-4">
                        <StatusBadge status={order.status} />
                      </td>

                      <td className="px-4 py-4">
                        <p className="flex items-center gap-1.5 whitespace-nowrap text-xs text-gray-600 dark:text-gray-300">
                          <CalendarDays
                            size={13}
                            className="text-gray-400"
                          />
                          {formatDate(order.date)}
                        </p>
                      </td>

                      <td className="px-4 py-4 text-right">
                        <Link
                          to={`/admin/order-details?id=${encodeURIComponent(order.id)}`}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2 text-[10px] font-semibold text-gray-600 transition hover:border-orange-500 hover:text-orange-500 dark:border-white/10 dark:text-gray-300"
                        >
                          <Eye size={14} />
                          Details
                        </Link>
                      </td>
                    </tr>
                  );
                })}

                {paginatedOrders.length === 0 && (
                  <tr>
                    <td colSpan={9} className="px-5 py-16 text-center">
                      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-500/10 text-orange-500">
                        <ShoppingBag size={25} />
                      </div>

                      <h3 className="mt-4 text-sm font-bold text-gray-800 dark:text-white">
                        No Orders Found
                      </h3>

                      <p className="mt-1 text-xs text-gray-500">
                        No orders match your current search and filters.
                      </p>

                      <button
                        type="button"
                        onClick={handleResetFilters}
                        className="mt-4 inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-orange-500 to-red-500 px-4 py-2 text-xs font-semibold text-white"
                      >
                        <RefreshCw size={14} />
                        Reset Filters
                      </button>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* PAGINATION */}

          <div className="flex flex-col gap-3 border-t border-gray-200 px-5 py-4 dark:border-white/10 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[10px] text-gray-500">
              Showing{" "}
              <span className="font-semibold text-gray-800 dark:text-gray-200">
                {startItem}-{endItem}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-gray-800 dark:text-gray-200">
                {sortedOrders.length}
              </span>{" "}
              orders
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-2 text-[10px] text-gray-500">
                Rows:
                <select
                  value={pageSize}
                  onChange={(e) => setPageSize(Number(e.target.value))}
                  className="h-8 rounded-lg border border-gray-200 bg-gray-50 px-2 text-xs text-gray-700 outline-none dark:border-white/10 dark:bg-[#08090b] dark:text-gray-200"
                >
                  {[5, 10, 20, 50].map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
              </label>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((previous) => previous - 1)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 text-gray-600 transition hover:border-orange-500 hover:text-orange-500 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/10 dark:text-gray-300"
                  aria-label="Previous page"
                >
                  <ChevronLeft size={16} />
                </button>

                {Array.from(
                  { length: totalPages },
                  (_, index) => index + 1
                )
                  .filter(
                    (pageNumber) =>
                      pageNumber === 1 ||
                      pageNumber === totalPages ||
                      Math.abs(pageNumber - page) <= 1
                  )
                  .map((pageNumber, index, array) => {
                    const previousNumber = array[index - 1];

                    return (
                      <span key={pageNumber} className="contents">
                        {previousNumber &&
                          pageNumber - previousNumber > 1 && (
                            <span className="px-1 text-xs text-gray-400">
                              ...
                            </span>
                          )}

                        <button
                          type="button"
                          onClick={() => setPage(pageNumber)}
                          className={`h-8 min-w-8 rounded-lg px-2 text-xs font-semibold transition ${
                            page === pageNumber
                              ? "bg-gradient-to-r from-orange-500 to-red-500 text-white"
                              : "border border-gray-200 text-gray-600 hover:border-orange-500 hover:text-orange-500 dark:border-white/10 dark:text-gray-300"
                          }`}
                        >
                          {pageNumber}
                        </button>
                      </span>
                    );
                  })}

                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((previous) => previous + 1)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 text-gray-600 transition hover:border-orange-500 hover:text-orange-500 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/10 dark:text-gray-300"
                  aria-label="Next page"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ORDER QUICK VIEW */}

        {selectedOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
            <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-gray-200 bg-white shadow-2xl dark:border-white/10 dark:bg-[#0d1017]">
              <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-white px-5 py-4 dark:border-white/10 dark:bg-[#0d1017]">
                <div>
                  <h2 className="text-base font-bold">
                    Order Quick View
                  </h2>
                  <p className="mt-1 text-[10px] text-gray-500">
                    {selectedOrder.id}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-red-500 dark:hover:bg-white/10"
                  aria-label="Close order details"
                >
                  <X size={19} />
                </button>
              </div>

              <div className="space-y-5 p-5">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-orange-500/20 bg-orange-500/5 p-4">
                  <div>
                    <p className="text-[10px] text-gray-500">
                      Order Total
                    </p>
                    <h3 className="mt-1 text-2xl font-bold">
                      {formatCurrency(selectedOrder.amount)}
                    </h3>
                  </div>

                  <div className="space-y-2 text-right">
                    <StatusBadge status={selectedOrder.status} />
                    <div>
                      <PaymentBadge
                        status={selectedOrder.paymentStatus}
                      />
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-gray-200 p-4 dark:border-white/10">
                  <h3 className="mb-4 flex items-center gap-2 text-xs font-bold">
                    <ShoppingBag size={15} className="text-orange-500" />
                    Order Information
                  </h3>

                  <div className="grid grid-cols-2 gap-4">
                    <InfoItem
                      label="Order ID"
                      value={selectedOrder.id}
                    />
                    <InfoItem
                      label="Order Date"
                      value={formatDate(selectedOrder.date)}
                    />
                    <InfoItem
                      label="Items"
                      value={`${selectedOrder.items} item(s)`}
                    />
                    <InfoItem
                      label="Payment Method"
                      value={selectedOrder.paymentMethod}
                    />
                    <InfoItem
                      label="Expected Delivery"
                      value={formatDate(selectedOrder.expectedDelivery)}
                    />
                    <InfoItem
                      label="Tracking ID"
                      value={selectedOrder.trackingId || "Not assigned"}
                    />
                  </div>
                </div>

                <div className="rounded-xl border border-gray-200 p-4 dark:border-white/10">
                  <h3 className="mb-4 flex items-center gap-2 text-xs font-bold">
                    <CreditCard size={15} className="text-orange-500" />
                    Customer Information
                  </h3>

                  <div className="grid grid-cols-2 gap-4">
                    <InfoItem
                      label="Customer"
                      value={selectedOrder.customer}
                    />
                    <InfoItem
                      label="Email"
                      value={selectedOrder.email}
                    />
                    <InfoItem
                      label="Phone"
                      value={selectedOrder.phone}
                    />
                    <InfoItem
                      label="City"
                      value={selectedOrder.city}
                    />
                  </div>

                  <div className="mt-4 border-t border-gray-100 pt-4 dark:border-white/10">
                    <InfoItem
                      label="Shipping Address"
                      value={`${selectedOrder.shippingAddress}, ${selectedOrder.city}, ${selectedOrder.postalCode}`}
                    />
                  </div>
                </div>

                <div className="rounded-xl border border-gray-200 p-4 dark:border-white/10">
                  <h3 className="mb-4 text-xs font-bold">
                    Ordered Products
                  </h3>

                  <div className="space-y-3">
                    {selectedOrder.productNames.map((product, index) => (
                      <div
                        key={`${product}-${index}`}
                        className="flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-2">
                          <div className="rounded-lg bg-orange-500/10 p-2 text-orange-500">
                            <Package size={15} />
                          </div>
                          <span className="text-xs font-medium">
                            {product}
                          </span>
                        </div>
                        <span className="text-[10px] text-gray-500">
                          Product {index + 1}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-gray-200 p-4 dark:border-white/10">
                  <h3 className="mb-4 flex items-center gap-2 text-xs font-bold">
                    <IndianRupee size={15} className="text-orange-500" />
                    Price Summary
                  </h3>

                  <div className="space-y-3 text-xs">
                    <div className="flex justify-between text-gray-500">
                      <span>Subtotal</span>
                      <span>{formatCurrency(selectedOrder.subtotal)}</span>
                    </div>

                    <div className="flex justify-between text-gray-500">
                      <span>Discount</span>
                      <span>
                        -{formatCurrency(selectedOrder.discount)}
                      </span>
                    </div>

                    <div className="flex justify-between text-gray-500">
                      <span>Shipping</span>
                      <span>{formatCurrency(selectedOrder.shipping)}</span>
                    </div>

                    <div className="flex justify-between text-gray-500">
                      <span>Tax</span>
                      <span>{formatCurrency(selectedOrder.tax)}</span>
                    </div>

                    {selectedOrder.couponCode && (
                      <div className="flex justify-between text-emerald-500">
                        <span>Coupon</span>
                        <span>{selectedOrder.couponCode}</span>
                      </div>
                    )}

                    <div className="flex justify-between border-t border-gray-200 pt-3 font-bold text-gray-900 dark:border-white/10 dark:text-white">
                      <span>Total</span>
                      <span>{formatCurrency(selectedOrder.amount)}</span>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-gray-200 p-4 dark:border-white/10">
                  <h3 className="mb-3 text-xs font-bold">
                    Update Order Status
                  </h3>

                  <div className="flex flex-wrap gap-2">
                    {orderStatuses.map((status) => (
                      <button
                        key={status}
                        type="button"
                        disabled={selectedOrder.status === status}
                        onClick={() =>
                          updateOrderStatus(selectedOrder.id, status)
                        }
                        className={`rounded-lg border px-3 py-2 text-[10px] font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${
                          selectedOrder.status === status
                            ? "border-orange-500 bg-orange-500/10 text-orange-500"
                            : "border-gray-200 text-gray-600 hover:border-orange-500 hover:text-orange-500 dark:border-white/10 dark:text-gray-300"
                        }`}
                      >
                        {status}
                      </button>
                    ))}
                  </div>

                  <p className="mt-3 text-[10px] text-gray-500">
                    Status changes here are currently local demo updates.
                    Connect the order status API before using this in production.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap justify-between gap-2 border-t border-gray-200 px-5 py-4 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="rounded-lg border border-gray-200 px-4 py-2 text-xs font-semibold text-gray-600 dark:border-white/10 dark:text-gray-300"
                >
                  Close
                </button>

                <Link
                  to={`/admin/order-details?id=${encodeURIComponent(selectedOrder.id)}`}
                  className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-orange-500 to-red-500 px-4 py-2 text-xs font-semibold text-white"
                >
                  <Eye size={14} />
                  Full Order Details
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
