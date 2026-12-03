import { useState } from "react";
import type { ReactNode } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock3,
  Truck,
  Package,
  MapPin,
  User,
  Phone,
  Mail,
  CreditCard,
  IndianRupee,
  ShoppingBag,
  RotateCcw,
  XCircle,
  Save,
  Printer,
  Ban,
  FileText,
  MessageSquare,
} from "lucide-react";

/* =========================================================
   TYPES
========================================================= */

type OrderStatus =
  | "Pending"
  | "Confirmed"
  | "Processing"
  | "Shipped"
  | "Out for Delivery"
  | "Delivered"
  | "Cancelled"
  | "Returned"
  | "Refunded";

interface Product {
  id: number;
  name: string;
  sku: string;
  quantity: number;
  price: number;
  image: string;
}

interface Address {
  house: string;
  city: string;
  state: string;
  pincode: string;
}

interface Order {
  id: string;
  date: string;
  customer: string;
  email: string;
  phone: string;
  status: OrderStatus;
  paymentStatus: string;
  paymentMethod: string;
  items: number;
  subtotal: number;
  discount: number;
  shipping: number;
  tax: number;
  amount: number;
  address: Address;
  products: Product[];
}

/* =========================================================
   STATUS OPTIONS
========================================================= */

const statusOptions: OrderStatus[] = [
  "Pending",
  "Confirmed",
  "Processing",
  "Shipped",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
  "Returned",
  "Refunded",
];

const timeline: OrderStatus[] = [
  "Pending",
  "Confirmed",
  "Processing",
  "Shipped",
  "Out for Delivery",
  "Delivered",
];

/* =========================================================
   DUMMY ORDERS
========================================================= */

const initialOrders: Order[] = [
  {
    id: "ORD-1001",
    date: "2026-10-07",
    customer: "Rahul Sharma",
    email: "rahul@example.com",
    phone: "+91 98765 43210",
    status: "Delivered",
    paymentStatus: "Paid",
    paymentMethod: "UPI",
    items: 4,
    subtotal: 2499,
    discount: 100,
    shipping: 50,
    tax: 250,
    amount: 2699,
    address: {
      house: "House No. 24, Sector 15",
      city: "Noida",
      state: "Uttar Pradesh",
      pincode: "201301",
    },
    products: [
      {
        id: 1,
        name: "Premium Almonds",
        sku: "ALMOND-001",
        quantity: 2,
        price: 800,
        image:
          "https://images.unsplash.com/photo-1508061253366-f7da158b6d46?auto=format&fit=crop&w=200&q=80",
      },
      {
        id: 2,
        name: "Pure Mustard Oil",
        sku: "MUSTARD-001",
        quantity: 1,
        price: 699,
        image:
          "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=200&q=80",
      },
      {
        id: 3,
        name: "Pure Cow Ghee",
        sku: "GHEE-001",
        quantity: 1,
        price: 200,
        image:
          "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=200&q=80",
      },
    ],
  },
  {
    id: "ORD-1002",
    date: "2026-10-08",
    customer: "Amit Verma",
    email: "amit@example.com",
    phone: "+91 98765 12345",
    status: "Processing",
    paymentStatus: "Paid",
    paymentMethod: "Card",
    items: 2,
    subtotal: 1500,
    discount: 100,
    shipping: 50,
    tax: 150,
    amount: 1600,
    address: {
      house: "House No. 12, Civil Lines",
      city: "Bareilly",
      state: "Uttar Pradesh",
      pincode: "243001",
    },
    products: [
      {
        id: 1,
        name: "Premium Almonds",
        sku: "ALMOND-001",
        quantity: 1,
        price: 800,
        image:
          "https://images.unsplash.com/photo-1508061253366-f7da158b6d46?auto=format&fit=crop&w=200&q=80",
      },
      {
        id: 2,
        name: "Pure Cow Ghee",
        sku: "GHEE-001",
        quantity: 1,
        price: 700,
        image:
          "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=200&q=80",
      },
    ],
  },
  {
    id: "ORD-1003",
    date: "2026-10-09",
    customer: "Priya Singh",
    email: "priya@example.com",
    phone: "+91 91234 56789",
    status: "Pending",
    paymentStatus: "Pending",
    paymentMethod: "COD",
    items: 3,
    subtotal: 1800,
    discount: 100,
    shipping: 50,
    tax: 150,
    amount: 1900,
    address: {
      house: "Flat 302, Green Residency",
      city: "Lucknow",
      state: "Uttar Pradesh",
      pincode: "226001",
    },
    products: [
      {
        id: 1,
        name: "Premium Almonds",
        sku: "ALMOND-001",
        quantity: 1,
        price: 800,
        image:
          "https://images.unsplash.com/photo-1508061253366-f7da158b6d46?auto=format&fit=crop&w=200&q=80",
      },
      {
        id: 2,
        name: "Pure Mustard Oil",
        sku: "MUSTARD-001",
        quantity: 2,
        price: 500,
        image:
          "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=200&q=80",
      },
    ],
  },
  {
    id: "ORD-1004",
    date: "2026-10-10",
    customer: "Neha Gupta",
    email: "neha@example.com",
    phone: "+91 99887 76655",
    status: "Shipped",
    paymentStatus: "Paid",
    paymentMethod: "UPI",
    items: 1,
    subtotal: 1200,
    discount: 100,
    shipping: 50,
    tax: 100,
    amount: 1250,
    address: {
      house: "22, Model Town",
      city: "Delhi",
      state: "Delhi",
      pincode: "110009",
    },
    products: [
      {
        id: 1,
        name: "Pure Cow Ghee",
        sku: "GHEE-001",
        quantity: 1,
        price: 1200,
        image:
          "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=200&q=80",
      },
    ],
  },
  {
    id: "ORD-1005",
    date: "2026-10-11",
    customer: "Vikas Kumar",
    email: "vikas@example.com",
    phone: "+91 98760 12345",
    status: "Cancelled",
    paymentStatus: "Refunded",
    paymentMethod: "Card",
    items: 2,
    subtotal: 2000,
    discount: 100,
    shipping: 50,
    tax: 150,
    amount: 2100,
    address: {
      house: "45, Shastri Nagar",
      city: "Ghaziabad",
      state: "Uttar Pradesh",
      pincode: "201002",
    },
    products: [
      {
        id: 1,
        name: "Premium Almonds",
        sku: "ALMOND-001",
        quantity: 1,
        price: 1000,
        image:
          "https://images.unsplash.com/photo-1508061253366-f7da158b6d46?auto=format&fit=crop&w=200&q=80",
      },
      {
        id: 2,
        name: "Pure Mustard Oil",
        sku: "MUSTARD-001",
        quantity: 1,
        price: 1000,
        image:
          "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=200&q=80",
      },
    ],
  },
  {
    id: "ORD-1006",
    date: "2026-10-12",
    customer: "Anjali Verma",
    email: "anjali@example.com",
    phone: "+91 98765 55555",
    status: "Out for Delivery",
    paymentStatus: "Paid",
    paymentMethod: "Wallet",
    items: 2,
    subtotal: 1600,
    discount: 100,
    shipping: 50,
    tax: 150,
    amount: 1700,
    address: {
      house: "Flat 105, Sunrise Apartments",
      city: "Meerut",
      state: "Uttar Pradesh",
      pincode: "250001",
    },
    products: [
      {
        id: 1,
        name: "Premium Almonds",
        sku: "ALMOND-001",
        quantity: 2,
        price: 800,
        image:
          "https://images.unsplash.com/photo-1508061253366-f7da158b6d46?auto=format&fit=crop&w=200&q=80",
      },
    ],
  },
  {
    id: "ORD-1007",
    date: "2026-10-13",
    customer: "Sanjay Mishra",
    email: "sanjay@example.com",
    phone: "+91 98765 88888",
    status: "Returned",
    paymentStatus: "Refunded",
    paymentMethod: "Net Banking",
    items: 1,
    subtotal: 900,
    discount: 0,
    shipping: 50,
    tax: 50,
    amount: 1000,
    address: {
      house: "10, Civil Lines",
      city: "Prayagraj",
      state: "Uttar Pradesh",
      pincode: "211001",
    },
    products: [
      {
        id: 1,
        name: "Pure Mustard Oil",
        sku: "MUSTARD-001",
        quantity: 1,
        price: 900,
        image:
          "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=200&q=80",
      },
    ],
  },
  {
    id: "ORD-1008",
    date: "2026-10-14",
    customer: "Karan Malhotra",
    email: "karan@example.com",
    phone: "+91 98765 11111",
    status: "Confirmed",
    paymentStatus: "Paid",
    paymentMethod: "UPI",
    items: 2,
    subtotal: 2200,
    discount: 100,
    shipping: 50,
    tax: 150,
    amount: 2300,
    address: {
      house: "B-12, Sector 62",
      city: "Noida",
      state: "Uttar Pradesh",
      pincode: "201309",
    },
    products: [
      {
        id: 1,
        name: "Pure Cow Ghee",
        sku: "GHEE-001",
        quantity: 2,
        price: 1100,
        image:
          "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=200&q=80",
      },
    ],
  },
];

/* =========================================================
   HELPERS
========================================================= */

const formatCurrency = (amount: number) =>
  `₹${Number(amount || 0).toLocaleString("en-IN")}`;

const formatDate = (date: string) => {
  if (!date) return "N/A";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return date;
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const isTerminalStatus = (status: OrderStatus) =>
  ["Cancelled", "Returned", "Refunded"].includes(status);

function getStatusIcon(status: OrderStatus) {
  switch (status) {
    case "Delivered":
      return <CheckCircle2 size={15} />;

    case "Shipped":
    case "Out for Delivery":
      return <Truck size={15} />;

    case "Processing":
    case "Confirmed":
      return <Package size={15} />;

    case "Cancelled":
      return <XCircle size={15} />;

    case "Returned":
    case "Refunded":
      return <RotateCcw size={15} />;

    default:
      return <Clock3 size={15} />;
  }
}

function getStatusStyle(status: OrderStatus): string {
  switch (status) {
    case "Delivered":
      return "bg-emerald-500/10 text-emerald-500";

    case "Shipped":
    case "Out for Delivery":
      return "bg-purple-500/10 text-purple-500";

    case "Processing":
    case "Confirmed":
      return "bg-blue-500/10 text-blue-500";

    case "Cancelled":
    case "Returned":
    case "Refunded":
      return "bg-red-500/10 text-red-500";

    default:
      return "bg-yellow-500/10 text-yellow-500";
  }
}

function getPaymentStatusStyle(status: string): string {
  switch (status) {
    case "Paid":
      return "bg-emerald-500/10 text-emerald-500";

    case "Refunded":
      return "bg-purple-500/10 text-purple-500";

    default:
      return "bg-yellow-500/10 text-yellow-500";
  }
}

/* =========================================================
   REUSABLE COMPONENTS
========================================================= */

interface SectionCardProps {
  title: string;
  subtitle?: string;
  icon: ReactNode;
  children: ReactNode;
  iconClassName?: string;
}

function SectionCard({
  title,
  subtitle,
  icon,
  children,
  iconClassName = "bg-orange-500/10 text-orange-500",
}: SectionCardProps) {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-white/10 dark:bg-[#0d1017]">
      <div className="mb-4 flex items-center gap-3">
        <div
          className={`flex h-9 w-9 items-center justify-center rounded-xl ${iconClassName}`}
        >
          {icon}
        </div>

        <div>
          <h2 className="text-[15px] font-bold">{title}</h2>

          {subtitle && (
            <p className="mt-1 text-[10px] text-gray-500 dark:text-gray-400">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {children}
    </section>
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
      <p className="text-[10px] text-gray-500 dark:text-gray-400">
        {label}
      </p>

      <div className="mt-1 break-words text-[11px] font-semibold">
        {value || "N/A"}
      </div>
    </div>
  );
}

function PriceRow({
  label,
  value,
  valueClassName = "text-gray-900 dark:text-white",
}: {
  label: string;
  value: number;
  valueClassName?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-[11px] text-gray-500 dark:text-gray-400">
        {label}
      </span>

      <span className={`text-[11px] font-medium ${valueClassName}`}>
        {formatCurrency(value)}
      </span>
    </div>
  );
}

/* =========================================================
   MAIN COMPONENT
========================================================= */

export default function OrderDetails() {
  const [searchParams] = useSearchParams();

  const orderId = searchParams.get("id");

  const order = initialOrders.find(
    (item) => item.id === orderId
  );

  const [status, setStatus] = useState<OrderStatus>(
    order?.status ?? "Pending"
  );

  const [savedStatus, setSavedStatus] = useState<OrderStatus>(
    order?.status ?? "Pending"
  );

  const [paymentStatus, setPaymentStatus] = useState(
    order?.paymentStatus ?? "Pending"
  );

  const [showCancelConfirmation, setShowCancelConfirmation] =
    useState(false);

  const [noteInput, setNoteInput] = useState("");

  const [notes, setNotes] = useState<string[]>([]);

  const [message, setMessage] = useState("");

  /* =====================================================
     UPDATE STATUS
  ===================================================== */

  const handleUpdateStatus = () => {
    if (!order) return;

    if (isTerminalStatus(savedStatus)) {
      setMessage("This order has already reached a final status.");
      return;
    }

    setSavedStatus(status);

    if (status === "Refunded") {
      setPaymentStatus("Refunded");
    }

    setMessage("Order status updated successfully.");
  };

  /* =====================================================
     CANCEL ORDER
  ===================================================== */

  const handleCancelOrder = () => {
    if (!order) return;

    if (
      savedStatus === "Delivered" ||
      savedStatus === "Returned" ||
      savedStatus === "Refunded"
    ) {
      setMessage("This order cannot be cancelled.");
      setShowCancelConfirmation(false);
      return;
    }

    setStatus("Cancelled");
    setSavedStatus("Cancelled");
    setShowCancelConfirmation(false);

    setMessage("Order cancelled successfully.");
  };

  /* =====================================================
     ADD ADMIN NOTE
  ===================================================== */

  const handleAddNote = () => {
    const trimmedNote = noteInput.trim();

    if (!trimmedNote) return;

    setNotes((previousNotes) => [
      ...previousNotes,
      trimmedNote,
    ]);

    setNoteInput("");
    setMessage("Note added successfully.");
  };

  /* =====================================================
     PRINT INVOICE
  ===================================================== */

  const handlePrintInvoice = () => {
    window.print();
  };

  /* =====================================================
     ORDER NOT FOUND
  ===================================================== */

  if (!order) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center bg-gray-50 px-5 text-center dark:bg-[#08090b]">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-red-500/10 text-red-500">
          <ShoppingBag size={30} />
        </div>

        <h1 className="mt-5 text-xl font-bold">
          Order Not Found
        </h1>

        <p className="mt-2 max-w-md text-[11px] text-gray-500 dark:text-gray-400">
          The requested order could not be found. Please go back to
          the orders listing and select a valid order.
        </p>

        <Link
          to="/admin/orders"
          className="mt-5 inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 text-[11px] font-semibold text-gray-700 transition-colors hover:border-orange-300 hover:text-orange-500 dark:border-white/10 dark:bg-[#0d1017] dark:text-gray-300"
        >
          <ArrowLeft size={16} />
          Back to Orders
        </Link>
      </div>
    );
  }

  /* =====================================================
     TIMELINE
  ===================================================== */

  const currentTimelineIndex = timeline.indexOf(savedStatus);

  /* =====================================================
     MAIN UI
  ===================================================== */

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 dark:bg-[#08090b] dark:text-white">
      <div className="mx-auto max-w-[1600px]">

        {/* HEADER */}

        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between print:hidden">
          <div>
            <Link
              to="/admin/orders"
              className="mb-4 inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 text-[11px] font-semibold text-gray-700 transition-colors hover:border-orange-300 hover:text-orange-500 dark:border-white/10 dark:bg-[#0d1017] dark:text-gray-300"
            >
              <ArrowLeft size={16} />
              Back to Orders
            </Link>

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500/10 text-orange-500">
                <ShoppingBag size={20} />
              </div>

              <div>
                <h1 className="text-2xl font-bold tracking-tight">
                  Order Details
                </h1>

                <p className="mt-1 text-[11px] text-gray-500 dark:text-gray-400">
                  {order.id} • {formatDate(order.date)}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span
              className={`inline-flex w-fit items-center gap-2 rounded-full px-4 py-2 text-[11px] font-semibold ${getStatusStyle(
                savedStatus
              )}`}
            >
              {getStatusIcon(savedStatus)}
              {savedStatus}
            </span>

            <button
              type="button"
              onClick={handlePrintInvoice}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 text-[11px] font-semibold transition hover:border-orange-500 hover:text-orange-500 dark:border-white/10 dark:bg-white/[0.03]"
            >
              <Printer size={14} />
              Print Invoice
            </button>
          </div>
        </div>

        {/* MESSAGE */}

        {message && (
          <div className="mb-5 flex items-center justify-between rounded-xl border border-orange-500/20 bg-orange-500/5 px-4 py-3 print:hidden">
            <p className="text-[11px] text-orange-500">
              {message}
            </p>

            <button
              type="button"
              onClick={() => setMessage("")}
              className="text-gray-500 hover:text-orange-500"
            >
              <XCircle size={15} />
            </button>
          </div>
        )}

        {/* UPDATE STATUS */}

        <div className="mb-6 rounded-2xl border border-gray-200 bg-white p-4 dark:border-white/10 dark:bg-[#0d1017] print:hidden">
          <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
            <div>
              <p className="text-[11px] font-semibold text-gray-500 dark:text-gray-400">
                Update Order Status
              </p>

              <h2 className="mt-1 text-[15px] font-bold">
                Manage order progress
              </h2>
            </div>

            <div className="flex w-full flex-col gap-3 sm:flex-row xl:w-auto">
              <select
                value={status}
                disabled={isTerminalStatus(savedStatus)}
                onChange={(e) =>
                  setStatus(e.target.value as OrderStatus)
                }
                className="h-10 rounded-xl border border-gray-200 bg-gray-50 px-4 text-[11px] text-gray-900 outline-none focus:border-orange-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/10 dark:bg-white/[0.03] dark:text-white"
              >
                {statusOptions.map((item) => (
                  <option
                    key={item}
                    value={item}
                    className="text-gray-900"
                  >
                    {item}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={handleUpdateStatus}
                disabled={isTerminalStatus(savedStatus)}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-red-500 px-5 text-[11px] font-semibold text-white shadow-lg shadow-orange-500/20 transition-all hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Save size={14} />
                Update Status
              </button>

              <button
                type="button"
                onClick={() => setShowCancelConfirmation(true)}
                disabled={isTerminalStatus(savedStatus)}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-red-500/20 px-5 text-[11px] font-semibold text-red-500 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Ban size={14} />
                Cancel Order
              </button>
            </div>
          </div>

          {/* STATUS TIMELINE */}

          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {timeline.map((item, index) => {
              const completed =
                currentTimelineIndex >= 0 &&
                index <= currentTimelineIndex;

              const active = savedStatus === item;

              return (
                <div key={item}>
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-full ${
                      completed
                        ? "bg-orange-500 text-white"
                        : "bg-gray-100 text-gray-400 dark:bg-white/5"
                    }`}
                  >
                    {getStatusIcon(item)}
                  </div>

                  <p
                    className={`mt-2 text-[10px] font-semibold ${
                      active
                        ? "text-orange-500"
                        : "text-gray-500 dark:text-gray-400"
                    }`}
                  >
                    {item}
                  </p>
                </div>
              );
            })}
          </div>

          {isTerminalStatus(savedStatus) && (
            <p className="mt-5 rounded-xl bg-red-500/5 px-4 py-3 text-[11px] text-red-500">
              This order has reached a final status. Further status
              changes are disabled.
            </p>
          )}
        </div>

        {/* MAIN CONTENT */}

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_380px]">

          {/* LEFT SIDE */}

          <div className="space-y-5">

            {/* ORDER ITEMS */}

            <SectionCard
              title="Order Items"
              subtitle={`${order.products.length} products`}
              icon={<ShoppingBag size={17} />}
            >
              {order.products.map((product) => (
                <div
                  key={product.id}
                  className="flex items-center gap-4 border-b border-gray-100 py-4 last:border-b-0 dark:border-white/5"
                >
                  {product.image ? (
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-14 w-14 rounded-xl object-cover"
                    />
                  ) : (
                    <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-gray-100 text-gray-400 dark:bg-white/5">
                      <Package size={20} />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <h3 className="text-[11px] font-semibold">
                      {product.name}
                    </h3>

                    <p className="mt-1 text-[10px] text-gray-500">
                      SKU: {product.sku}
                    </p>

                    <p className="mt-1 text-[10px] text-gray-500">
                      Qty: {product.quantity}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-[11px] font-semibold">
                      {formatCurrency(
                        product.price * product.quantity
                      )}
                    </p>

                    <p className="mt-1 text-[10px] text-gray-500">
                      {formatCurrency(product.price)} each
                    </p>
                  </div>
                </div>
              ))}
            </SectionCard>

            {/* CUSTOMER INFORMATION */}

            <SectionCard
              title="Customer Information"
              subtitle="Customer details"
              icon={<User size={17} />}
            >
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                <InfoItem
                  label="Customer Name"
                  value={order.customer}
                />

                <InfoItem
                  label="Email Address"
                  value={
                    <span className="flex items-center gap-1.5">
                      <Mail size={12} className="text-gray-400" />
                      {order.email}
                    </span>
                  }
                />

                <InfoItem
                  label="Phone Number"
                  value={
                    <span className="flex items-center gap-1.5">
                      <Phone size={12} className="text-gray-400" />
                      {order.phone}
                    </span>
                  }
                />
              </div>
            </SectionCard>

            {/* SHIPPING ADDRESS */}

            <SectionCard
              title="Shipping Address"
              subtitle="Delivery address"
              icon={<MapPin size={17} />}
              iconClassName="bg-purple-500/10 text-purple-500"
            >
              <p className="text-[11px] leading-6 text-gray-600 dark:text-gray-300">
                {order.address.house}
                <br />
                {order.address.city}, {order.address.state}
                <br />
                India - {order.address.pincode}
              </p>
            </SectionCard>

            {/* ADMIN NOTES */}

            <SectionCard
              title="Admin Notes"
              subtitle="Internal order notes"
              icon={<MessageSquare size={17} />}
            >
              <div className="print:hidden">
                <textarea
                  rows={3}
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="Write an internal note about this order..."
                  className="w-full resize-y rounded-xl border border-gray-200 bg-gray-50 p-3 text-[11px] outline-none transition focus:border-orange-500 dark:border-white/10 dark:bg-white/[0.03]"
                />

                <div className="mt-3 flex justify-end">
                  <button
                    type="button"
                    onClick={handleAddNote}
                    disabled={!noteInput.trim()}
                    className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2 text-[11px] font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Save size={13} />
                    Add Note
                  </button>
                </div>
              </div>

              <div className="mt-4 space-y-3">
                {notes.length === 0 ? (
                  <p className="rounded-xl bg-gray-50 px-4 py-3 text-[11px] text-gray-500 dark:bg-white/[0.03]">
                    No notes added yet.
                  </p>
                ) : (
                  notes.map((note, index) => (
                    <div
                      key={`${index}-${note}`}
                      className="rounded-xl border border-gray-100 p-3 dark:border-white/5"
                    >
                      <p className="text-[11px]">{note}</p>

                      <p className="mt-2 text-[10px] text-gray-400">
                        Admin note
                      </p>
                    </div>
                  ))
                )}
              </div>
            </SectionCard>
          </div>

          {/* RIGHT SIDE */}

          <div className="space-y-5">

            {/* PAYMENT */}

            <SectionCard
              title="Payment"
              subtitle="Payment information"
              icon={<CreditCard size={17} />}
              iconClassName="bg-emerald-500/10 text-emerald-500"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[11px] text-gray-500">
                    Payment Method
                  </span>

                  <span className="text-[11px] font-semibold">
                    {order.paymentMethod}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="text-[11px] text-gray-500">
                    Payment Status
                  </span>

                  <span
                    className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${getPaymentStatusStyle(
                      paymentStatus
                    )}`}
                  >
                    {paymentStatus}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="text-[11px] text-gray-500">
                    Order Amount
                  </span>

                  <span className="text-[11px] font-bold text-orange-500">
                    {formatCurrency(order.amount)}
                  </span>
                </div>
              </div>
            </SectionCard>

            {/* PRICE SUMMARY */}

            <SectionCard
              title="Price Summary"
              subtitle="Order amount details"
              icon={<IndianRupee size={17} />}
            >
              <div className="space-y-4">
                <PriceRow
                  label="Subtotal"
                  value={order.subtotal}
                />

                <PriceRow
                  label="Discount"
                  value={order.discount}
                  valueClassName="text-emerald-500"
                />

                <PriceRow
                  label="Shipping"
                  value={order.shipping}
                />

                <PriceRow
                  label="Tax / GST"
                  value={order.tax}
                />

                <div className="border-t border-gray-200 pt-4 dark:border-white/10">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold">
                      Total
                    </span>

                    <span className="text-xl font-bold text-orange-500">
                      {formatCurrency(order.amount)}
                    </span>
                  </div>
                </div>
              </div>
            </SectionCard>

            {/* ORDER INFORMATION */}

            <SectionCard
              title="Order Information"
              icon={<FileText size={17} />}
            >
              <div className="space-y-4">
                <InfoItem
                  label="Order ID"
                  value={order.id}
                />

                <InfoItem
                  label="Order Date"
                  value={formatDate(order.date)}
                />

                <InfoItem
                  label="Number of Items"
                  value={order.items}
                />

                <div className="flex items-center justify-between gap-3">
                  <span className="text-[11px] text-gray-500">
                    Current Status
                  </span>

                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold ${getStatusStyle(
                      savedStatus
                    )}`}
                  >
                    {getStatusIcon(savedStatus)}
                    {savedStatus}
                  </span>
                </div>
              </div>
            </SectionCard>

            {/* ORDER MANAGEMENT LINKS */}

            <SectionCard
              title="Order Management"
              subtitle="Related management pages"
              icon={<Package size={17} />}
            >
              <div className="space-y-3 print:hidden">
                <Link
                  to="/admin/shipments"
                  className="group flex items-center justify-between rounded-xl border border-gray-100 px-4 py-3 text-[11px] font-semibold transition-all duration-200 hover:border-orange-500 hover:text-orange-500 dark:border-white/5 dark:hover:border-orange-500"
                >
                  <span className="flex items-center gap-3">
                    <Truck size={16} />
                    Shipments
                  </span>

                  <ArrowRight
                    size={15}
                    className="transition-transform duration-200 group-hover:translate-x-1"
                  />
                </Link>

                <Link
                  to="/admin/returns"
                  className="group flex items-center justify-between rounded-xl border border-gray-100 px-4 py-3 text-[11px] font-semibold transition-all duration-200 hover:border-orange-500 hover:text-orange-500 dark:border-white/5 dark:hover:border-orange-500"
                >
                  <span className="flex items-center gap-3">
                    <RotateCcw size={16} />
                    Returns
                  </span>

                  <ArrowRight
                    size={15}
                    className="transition-transform duration-200 group-hover:translate-x-1"
                  />
                </Link>

                <Link
                  to="/admin/refunds"
                  className="group flex items-center justify-between rounded-xl border border-gray-100 px-4 py-3 text-[11px] font-semibold transition-all duration-200 hover:border-orange-500 hover:text-orange-500 dark:border-white/5 dark:hover:border-orange-500"
                >
                  <span className="flex items-center gap-3">
                    <IndianRupee size={16} />
                    Refunds
                  </span>

                  <ArrowRight
                    size={15}
                    className="transition-transform duration-200 group-hover:translate-x-1"
                  />
                </Link>
              </div>
            </SectionCard>
          </div>
        </div>
      </div>

      {/* CANCEL CONFIRMATION */}

      {showCancelConfirmation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 print:hidden">
          <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-5 shadow-2xl dark:border-white/10 dark:bg-[#11151d]">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-500/10 text-red-500">
              <Ban size={20} />
            </div>

            <h2 className="mt-4 text-[15px] font-bold">
              Cancel this order?
            </h2>

            <p className="mt-2 text-[11px] leading-6 text-gray-500 dark:text-gray-400">
              Are you sure you want to cancel order{" "}
              <span className="font-semibold text-gray-900 dark:text-white">
                {order.id}
              </span>
              ? This action will update the order status in the current
              frontend session.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowCancelConfirmation(false)}
                className="rounded-xl border border-gray-200 px-4 py-2 text-[11px] font-semibold transition hover:bg-gray-50 dark:border-white/10 dark:hover:bg-white/5"
              >
                Keep Order
              </button>

              <button
                type="button"
                onClick={handleCancelOrder}
                className="rounded-xl bg-red-500 px-4 py-2 text-[11px] font-semibold text-white transition hover:bg-red-600"
              >
                Yes, Cancel Order
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}