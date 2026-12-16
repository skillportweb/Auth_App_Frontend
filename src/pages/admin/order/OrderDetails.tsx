import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { getOrderById, updateOrderStatus } from "@/services/Admin/OrderService";
import {
  ArrowLeft,
  Package,
  PackageCheck,
  Truck,
  RotateCcw,
  RefreshCcw,
  MapPin,
  Phone,
  Mail,
  CreditCard,
  CheckCircle2,
  Clock,
  ShoppingBag,
  Save,
  ChevronRight,
  XCircle,
  Copy,
  Check,
  Printer,
  Receipt,
  AlertTriangle,
  Wallet,
  Pencil,
  Trash2,
  Plus,
  Minus,
  Send,
  StickyNote,
  Ban,
  BadgeIndianRupee,
  X,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/* Types & data                                                        */
/* ------------------------------------------------------------------ */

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

type PaymentStatus =
  | "Paid"
  | "Pending"
  | "Failed"
  | "Partially refunded"
  | "Refunded";

interface OrderItem {
  id: string | number;
  name: string;
  sku: string;
  image: string;
  price: number;
  quantity: number;
  totalPrice: number;
}

interface HistoryEntry {
  title: string;
  at: string;
  note?: string;
}

interface AdminNote {
  id: number;
  text: string;
  at: string;
}

interface Address {
  name: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
}

const EMPTY_ADDRESS: Address = {
  name: "", phone: "", address: "", city: "", state: "", pincode: "", country: "",
};

const statusOptions: OrderStatus[] = [
  "Pending", "Confirmed", "Processing", "Shipped", "Out for Delivery",
  "Delivered", "Cancelled", "Returned", "Refunded",
];

const statusSteps: OrderStatus[] = [
  "Pending",
  "Confirmed",
  "Processing",
  "Shipped",
  "Out for Delivery",
  "Delivered",
];

const couriers = [
  "Delhivery",
  "Blue Dart",
  "DTDC",
  "India Post",
  "Ecom Express",
  "XpressBees",
];

const cancelReasons = [
  "Customer requested cancellation",
  "Item out of stock",
  "Payment issue",
  "Address not serviceable",
  "Suspected fraud",
  "Other",
];

const refundReasons = [
  "Order cancelled",
  "Product returned",
  "Damaged or wrong item",
  "Delivery delayed",
  "Other",
];

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const formatPrice = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;

const nowStamp = () => {
  const d = new Date();
  return `${d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
  })}, ${d.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  })}`;
};

const inputCls =
  "h-9 w-full rounded-xl border border-gray-200 bg-white px-3 text-xs outline-none transition focus:border-orange-500 dark:border-white/10 dark:bg-[#0d1017] dark:text-white";

const ghostBtn =
  "inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-gray-200 px-3 text-xs font-semibold text-gray-700 transition hover:border-orange-300 hover:text-orange-500 dark:border-white/10 dark:text-gray-300 print:hidden";

const primaryBtn =
  "inline-flex h-9 items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 text-xs font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-40";

const statusStyles: Record<OrderStatus, string> = {
  Pending:
    "bg-yellow-500/10 text-yellow-700 ring-yellow-500/20 dark:text-yellow-400",
  Confirmed: "bg-blue-500/10 text-blue-700 ring-blue-500/20 dark:text-blue-400",
  Processing:
    "bg-indigo-500/10 text-indigo-700 ring-indigo-500/20 dark:text-indigo-400",
  Shipped:
    "bg-purple-500/10 text-purple-700 ring-purple-500/20 dark:text-purple-400",
  "Out for Delivery":
    "bg-orange-500/10 text-orange-700 ring-orange-500/20 dark:text-orange-400",
  Delivered:
    "bg-emerald-500/10 text-emerald-700 ring-emerald-500/20 dark:text-emerald-400",
  Cancelled: "bg-red-500/10 text-red-700 ring-red-500/20 dark:text-red-400",
  Returned: "bg-red-500/10 text-red-700 ring-red-500/20 dark:text-red-400",
  Refunded:
    "bg-emerald-500/10 text-emerald-700 ring-emerald-500/20 dark:text-emerald-400",
};

const paymentStyles: Record<PaymentStatus, string> = {
  Paid: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  Pending: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
  Failed: "bg-red-500/10 text-red-700 dark:text-red-400",
  "Partially refunded": "bg-blue-500/10 text-blue-700 dark:text-blue-400",
  Refunded: "bg-gray-500/10 text-gray-600 dark:text-gray-300",
};

function StatusIcon({
  status,
  size = 15,
}: {
  status: OrderStatus;
  size?: number;
}) {
  if (status === "Delivered") return <PackageCheck size={size} />;
  if (status === "Cancelled") return <XCircle size={size} />;
  if (status === "Returned") return <RotateCcw size={size} />;
  if (status === "Refunded") return <RefreshCcw size={size} />;
  if (status === "Shipped" || status === "Out for Delivery")
    return <Truck size={size} />;
  if (status === "Processing" || status === "Confirmed")
    return <Package size={size} />;
  return <Clock size={size} />;
}

function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ${statusStyles[status]}`}
    >
      <StatusIcon status={status} size={13} />
      {status}
    </span>
  );
}

function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={`Copy ${label}`}
      title={`Copy ${label}`}
      className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-gray-400 transition hover:bg-orange-500/10 hover:text-orange-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-500 print:hidden"
    >
      {copied ? (
        <Check size={14} className="text-emerald-500" />
      ) : (
        <Copy size={14} />
      )}
    </button>
  );
}

function Card({
  title,
  subtitle,
  icon,
  action,
  children,
}: {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="min-w-0 rounded-2xl border border-gray-200 bg-white dark:border-white/10 dark:bg-[#0d1017]">
      <header className="flex items-center justify-between gap-3 border-b border-gray-100 px-4 py-3 dark:border-white/5">
        <div className="flex items-center gap-3">
          {icon && (
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-500/10 text-orange-500">
              {icon}
            </div>
          )}
          <div>
            <h2 className="text-[13px] font-semibold">{title}</h2>
            {subtitle && (
              <p className="mt-0.5 text-xs text-gray-500">{subtitle}</p>
            )}
          </div>
        </div>
        {action}
      </header>
      <div className="p-4">{children}</div>
    </section>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[11px] font-semibold text-gray-500">
        {label}
      </span>
      {children}
    </label>
  );
}

const toUiStatus = (value: unknown): OrderStatus => {
  const normalized = String(value ?? "PENDING").replaceAll("_", " ").toLowerCase();
  const found = statusOptions.find((item) => item.toLowerCase() === normalized);
  return found ?? "Pending";
};

const formatDateTime = (value?: string | null) => {
  if (!value) return "Not available";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return `${date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })} at ${date.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}`;
};

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function OrderDetails() {
  const location = useLocation();
  const orderId = useMemo(() => new URLSearchParams(location.search).get("id"), [location.search]);
  const [order, setOrder] = useState<any>(null);
  const [pageLoading, setPageLoading] = useState(true);
  const [pageError, setPageError] = useState("");

  /* ---- order data from GET /admin/orders/{orderId} ---- */
  const [items, setItems] = useState<OrderItem[]>([]);
  const [address, setAddress] = useState<Address>(EMPTY_ADDRESS);
  const [discount, setDiscount] = useState(0);
  const [shipping, setShipping] = useState(0);
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>("Pending");
  const [refunded, setRefunded] = useState(0);
  const [tracking, setTracking] = useState({ courier: "", awb: "", eta: "" });
  const [status, setStatus] = useState<OrderStatus>("Pending");
  const [savedStatus, setSavedStatus] = useState<OrderStatus>("Pending");
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [notes, setNotes] = useState<AdminNote[]>([]);

  /* ---- ui state ---- */
  const [toast, setToast] = useState<{ text: string; tone: "ok" | "warn" } | null>(null);
  const [statusNote, setStatusNote] = useState("");
  const [notifyCustomer, setNotifyCustomer] = useState(true);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [cancelReason, setCancelReason] = useState(cancelReasons[0]);

  const [editingAddress, setEditingAddress] = useState(false);
  const [addressDraft, setAddressDraft] = useState<Address>(EMPTY_ADDRESS);

  const [editingTracking, setEditingTracking] = useState(false);
  const [trackingDraft, setTrackingDraft] = useState(tracking);

  const [editingCharges, setEditingCharges] = useState(false);
  const [discountDraft, setDiscountDraft] = useState("100");
  const [shippingDraft, setShippingDraft] = useState("50");

  const [noteDraft, setNoteDraft] = useState("");

  const [refundOpen, setRefundOpen] = useState(false);
  const [refundAmount, setRefundAmount] = useState("");
  const [refundReason, setRefundReason] = useState(refundReasons[0]);

  useEffect(() => {
    let active = true;
    const loadOrder = async () => {
      if (!orderId) {
        setPageError("Order ID is missing from the URL.");
        setPageLoading(false);
        return;
      }
      try {
        setPageLoading(true);
        setPageError("");
        const response = await getOrderById(orderId);
        const responseBody: any = response as any;
        const raw: any =
          responseBody?.data?.data ??
          responseBody?.data ??
          responseBody?.result ??
          responseBody;

        if (!active) return;

        const read = (source: any, ...keys: string[]) => {
          for (const key of keys) {
            const value = key.split(".").reduce(
              (current: any, part: string) => current?.[part],
              source
            );
            if (value !== undefined && value !== null && value !== "") return value;
          }
          return undefined;
        };

        const rawItems = read(raw, "items", "orderItems", "products");
        const normalizedItems: OrderItem[] = Array.isArray(rawItems)
          ? rawItems.map((item: any, index: number) => {
              const productImages = read(item, "productImages", "images");
              const firstImage = Array.isArray(productImages)
                ? productImages.find((image: unknown) => typeof image === "string" && image.trim())
                : undefined;
              return {
                id: String(read(item, "orderItemId", "id") ?? index + 1),
                name: String(read(item, "productName", "product.name", "name") ?? "Product"),
                sku: String(read(item, "productSku", "product.sku", "sku") ?? ""),
                image: String(firstImage ?? read(item, "productImage", "imageUrl", "product.imageUrl", "product.image", "image") ?? ""),
                price: Number(read(item, "unitPrice", "price") ?? 0),
                quantity: Number(read(item, "quantity", "qty") ?? 0),
                totalPrice: Number(read(item, "totalPrice", "lineTotal") ?? 0),
              };
            })
          : [];

        const shippingAddress = read(raw, "shippingAddress", "deliveryAddress", "address");
        const addressObject = typeof shippingAddress === "string" ? { address: shippingAddress } : shippingAddress ?? {};
        const paymentObject = read(raw, "payment") ?? {};
        const nextStatus = toUiStatus(read(raw, "status", "orderStatus"));
        const paymentStatusValue = read(paymentObject, "paymentStatus", "status") ?? read(raw, "paymentStatus");
        const paymentStatusText = String(paymentStatusValue ?? "Pending").replaceAll("_", " ").toLowerCase();
        const normalizedPaymentStatus = (
          paymentStatusText === "success" || paymentStatusText === "paid" ? "Paid"
          : paymentStatusText === "failed" ? "Failed"
          : paymentStatusText === "refunded" ? "Refunded"
          : paymentStatusText === "partially refunded" ? "Partially refunded"
          : "Pending"
        ) as PaymentStatus;

        const shipments = read(raw, "shipments");
        const latestShipment = Array.isArray(shipments) ? shipments[0] : undefined;
        const transactionList = read(paymentObject, "transactions");
        const normalizedOrder = {
          ...raw,
          id: read(raw, "id", "orderId") ?? orderId,
          orderNumber: read(raw, "orderNumber", "orderNo") ?? read(raw, "id", "orderId") ?? orderId,
          customerName: read(raw, "customerName", "customer.name", "user.name", "userName") ?? "",
          customerEmail: read(raw, "customerEmail", "customer.email", "user.email", "email") ?? "",
          customerPhone: read(addressObject, "phone", "phoneNumber", "mobile") ?? read(raw, "customerPhone", "customer.phone", "user.phone", "phone") ?? "",
          paymentMethod: read(paymentObject, "paymentMethod", "method") ?? read(raw, "paymentMethod") ?? "",
          paymentStatus: paymentStatusValue ?? "",
          transactionId: read(paymentObject, "gatewayPaymentId", "paymentNumber", "paymentId") ?? "",
          paymentNumber: read(paymentObject, "paymentNumber") ?? "",
          gatewayName: read(paymentObject, "gatewayName") ?? "",
          paymentAmount: read(paymentObject, "amount") ?? read(raw, "totalAmount"),
          transactions: Array.isArray(transactionList) ? transactionList : [],
          subtotal: read(raw, "subtotal", "subTotal"),
          discountAmount: read(raw, "discountAmount", "discount"),
          shippingAmount: read(raw, "shippingAmount", "shippingCharge", "shipping"),
          taxAmount: read(raw, "taxAmount", "tax"),
          totalAmount: read(raw, "totalAmount", "grandTotal", "total"),
          couponCode: read(raw, "couponCode"),
          shipments: Array.isArray(shipments) ? shipments : [],
          latestShipment,
        };

        setOrder(normalizedOrder);
        setStatus(nextStatus);
        setSavedStatus(nextStatus);

        const rawHistory = read(raw, "statusHistory", "history", "timeline");
        setHistory(
          Array.isArray(rawHistory)
            ? rawHistory.map((entry: any) => ({
                title: String(read(entry, "newStatus", "status") ?? "Status updated").replaceAll("_", " "),
                at: formatDateTime(read(entry, "createdAt", "changedAt", "timestamp", "updatedAt")),
                note: [
                  read(entry, "remarks", "note", "comment"),
                  read(entry, "changedBy") ? `By ${read(entry, "changedBy")}` : "",
                ].filter(Boolean).join(" · "),
              }))
            : read(raw, "createdAt", "orderDate")
              ? [{ title: "Order placed", at: formatDateTime(read(raw, "createdAt", "orderDate")), note: "Order created" }]
              : []
        );

        setDiscount(Number(normalizedOrder.discountAmount ?? 0));
        setShipping(Number(normalizedOrder.shippingAmount ?? 0));
        setPaymentStatus(normalizedPaymentStatus);
        setItems(normalizedItems);

        if (shippingAddress) {
          const addressLines = [
            read(addressObject, "addressLine1", "line1", "address", "street"),
            read(addressObject, "addressLine2", "line2"),
            read(addressObject, "landmark"),
          ].filter(Boolean);
          setAddress({
            name: String(read(addressObject, "fullName", "name", "recipientName") ?? normalizedOrder.customerName),
            phone: String(read(addressObject, "phone", "phoneNumber", "mobile") ?? normalizedOrder.customerPhone),
            address: addressLines.join(", "),
            city: String(read(addressObject, "city") ?? ""),
            state: String(read(addressObject, "state") ?? ""),
            pincode: String(read(addressObject, "pincode", "postalCode", "zipCode") ?? ""),
            country: String(read(addressObject, "country") ?? ""),
          });
        } else {
          setAddress(EMPTY_ADDRESS);
        }

        if (latestShipment) {
          const eta = read(latestShipment, "estimatedDeliveryAt");
          setTracking({
            courier: String(read(latestShipment, "courierName") ?? ""),
            awb: String(read(latestShipment, "trackingNumber") ?? ""),
            eta: eta ? new Date(eta).toISOString().slice(0, 10) : "",
          });
        } else {
          setTracking({ courier: "", awb: "", eta: "" });
        }
      } catch (error) {
        console.error("Failed to load order details:", error);
        if (active) setPageError("Unable to load this order. Please check the order ID and try again.");
      } finally {
        if (active) setPageLoading(false);
      }
    };
    loadOrder();
    return () => { active = false; };
  }, [orderId]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  /* ---- derived values ---- */
  const { subtotal, tax, total, itemCount } = useMemo(() => ({
    subtotal: Number(order?.subtotal ?? items.reduce((sum, item) => sum + item.price * item.quantity, 0)),
    tax: Number(order?.taxAmount ?? 0),
    total: Number(order?.totalAmount ?? (
      Number(order?.subtotal ?? items.reduce((sum, item) => sum + item.price * item.quantity, 0)) -
      Number(order?.discountAmount ?? 0) +
      Number(order?.shippingAmount ?? 0) +
      Number(order?.taxAmount ?? 0)
    )),
    itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
  }), [order, items]);

  const refundable = Math.max(total - refunded, 0);
  const itemsEditable = ["Pending", "Confirmed", "Processing"].includes(
    savedStatus
  );
  const isOffTrack = ["Cancelled", "Returned", "Refunded"].includes(savedStatus);
  const completedStep = isOffTrack ? -1 : statusSteps.indexOf(savedStatus);
  const hasChanged = status !== savedStatus;
  const canCancel = !["Cancelled", "Delivered", "Refunded", "Returned"].includes(
    savedStatus
  );
  const fullAddress = `${address.name}, ${address.address}, ${address.city}, ${address.state} - ${address.pincode}, ${address.country}`;

  /* ---- helpers ---- */
  const log = (title: string, note?: string) =>
    setHistory((prev) => [...prev, { title, at: nowStamp(), note }]);

  const notify = (text: string, tone: "ok" | "warn" = "ok") =>
    setToast({ text, tone });

  /* ---- status ---- */
  const applyStatus = async () => {
    if (!orderId) return;
    try {
      const backendStatus = status.toUpperCase().replaceAll(" ", "_");
      const remarks = [statusNote.trim(), status === "Cancelled" ? `Reason: ${cancelReason}` : ""].filter(Boolean).join(" · ") || `Order status updated to ${backendStatus}`;
      await updateOrderStatus(orderId, { status: backendStatus as any, remarks } as any);
      setSavedStatus(status);
      setOrder((previous: any) => previous ? { ...previous, status: backendStatus } : previous);
      log(status, remarks);
      setStatusNote("");
      setConfirmCancel(false);
      notify(`Order status changed to ${status}.`);
    } catch (error) {
      console.error("Failed to update order status:", error);
      notify("Unable to update order status.", "warn");
    }
  };

  const handleSaveStatus = () => {
    if (!hasChanged) return;
    if (status === "Cancelled") {
      setConfirmCancel(true);
      return;
    }
    applyStatus();
  };

  const startCancel = () => {
    setStatus("Cancelled");
    setConfirmCancel(true);
    document
      .getElementById("order-progress")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  /* ---- items ---- */
  const changeQty = (id: string | number, delta: number) => {
    setItems((prev) =>
      prev.map((i) =>
        i.id === id ? { ...i, quantity: Math.max(1, i.quantity + delta) } : i
      )
    );
  };

  const removeItem = (item: OrderItem) => {
    if (items.length === 1) return;
    setItems((prev) => prev.filter((i) => i.id !== item.id));
    log("Item removed", `${item.name} (${item.sku}) removed by admin`);
    notify(`${item.name} removed from the order.`, "warn");
  };

  const saveItemEdits = () => {
    log(
      "Items updated",
      items.map((i) => `${i.name} × ${i.quantity}`).join(", ")
    );
    notify("Item quantities saved.");
  };

  /* ---- charges ---- */
  const saveCharges = () => {
    const d = Math.max(0, Number(discountDraft) || 0);
    const s = Math.max(0, Number(shippingDraft) || 0);
    setDiscount(d);
    setShipping(s);
    setEditingCharges(false);
    log("Charges adjusted", `Discount ${formatPrice(d)} · Shipping ${formatPrice(s)}`);
    notify("Discount and shipping updated.");
  };

  /* ---- address ---- */
  const saveAddress = () => {
    if (!addressDraft.address.trim() || !addressDraft.pincode.trim()) {
      notify("Address line and pincode are required.", "warn");
      return;
    }
    setAddress(addressDraft);
    setEditingAddress(false);
    log("Address updated", "Shipping address edited by admin");
    notify("Shipping address updated.");
  };

  /* ---- tracking ---- */
  const saveTracking = () => {
    setTracking(trackingDraft);
    setEditingTracking(false);
    log(
      "Tracking updated",
      `${trackingDraft.courier} · ${trackingDraft.awb || "No AWB"}`
    );
    notify("Shipment details saved.");
  };

  /* ---- payment ---- */
  const markPaid = () => {
    setPaymentStatus("Paid");
    log("Payment marked as paid", "Updated manually by admin");
    notify("Payment marked as paid.");
  };

  const openRefund = () => {
    setRefundAmount(String(refundable));
    setRefundReason(refundReasons[0]);
    setRefundOpen(true);
  };

  const submitRefund = () => {
    const amount = Number(refundAmount);
    if (!amount || amount <= 0 || amount > refundable) {
      notify(`Enter an amount between ₹1 and ${formatPrice(refundable)}.`, "warn");
      return;
    }
    const newRefunded = refunded + amount;
    const full = newRefunded >= total;
    setRefunded(newRefunded);
    setPaymentStatus(full ? "Refunded" : "Partially refunded");
    log(
      full ? "Refund completed" : "Partial refund issued",
      `${formatPrice(amount)} to original payment method · ${refundReason}`
    );
    if (full) {
      setSavedStatus("Refunded");
      setStatus("Refunded");
    }
    setRefundOpen(false);
    notify(`Refund of ${formatPrice(amount)} initiated.`);
  };

  /* ---- notes & misc ---- */
  const addNote = () => {
    if (!noteDraft.trim()) return;
    setNotes((prev) => [
      { id: Date.now(), text: noteDraft.trim(), at: nowStamp() },
      ...prev,
    ]);
    setNoteDraft("");
    notify("Internal note added.");
  };

  const deleteNote = (id: number) =>
    setNotes((prev) => prev.filter((n) => n.id !== id));

  const sendInvoice = () => {
    notify("Invoice email API is not connected yet.", "warn");
  };

  if (pageLoading) {
    return <div className="p-8 text-center text-sm text-gray-500">Loading order details...</div>;
  }

  if (pageError || !order) {
    return (
      <div className="mx-auto max-w-xl p-8 text-center">
        <p className="text-sm font-semibold text-red-500">{pageError || "Order not found."}</p>
        <Link to="/admin/orders" className="mt-4 inline-flex items-center gap-2 text-sm text-orange-500"><ArrowLeft size={16} /> Back to Orders</Link>
      </div>
    );
  }

  return (
    <div className="w-full min-w-0 max-w-full bg-stone-50  text-gray-900 dark:bg-[#08090b] dark:text-white ">
      <div className="mx-auto w-full min-w-0 max-w-[1500px]">
        {/* ============================ HEADER ============================ */}

        <nav
          aria-label="Breadcrumb"
          className="mb-2 flex items-center gap-1.5 text-xs text-gray-500 print:hidden"
        >
          <Link to="/admin/orders" className="hover:text-orange-500">
            Orders
          </Link>
          <ChevronRight size={12} />
          <span className="font-medium text-gray-700 dark:text-gray-300">
            {order?.orderNumber ?? order?.id ?? orderId ?? "Order"}
          </span>
        </nav>

        <div className="mb-3 flex flex-col justify-between gap-3 lg:flex-row lg:items-start">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-base font-semibold tracking-tight sm:text-lg">
                Order {order?.orderNumber ?? order?.id ?? orderId ?? "Order"}
              </h1>
              <CopyButton value={order?.orderNumber ?? order?.id ?? orderId ?? "Order"} label="order ID" />
              <StatusBadge status={savedStatus} />
            </div>
            <p className="mt-2 text-xs text-gray-500">
              Placed on {formatDateTime(order?.createdAt)} by {order?.customerName || "Customer"}
            </p>
          </div>

          <div className="flex flex-wrap gap-2 print:hidden">
            <Link
              to="/admin/orders"
              className="inline-flex h-9 items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 text-xs font-semibold text-gray-700 transition hover:border-orange-300 hover:text-orange-500 dark:border-white/10 dark:bg-[#0d1017] dark:text-gray-300"
            >
              <ArrowLeft size={15} />
              All orders
            </Link>
            <button
              type="button"
              onClick={sendInvoice}
              className="inline-flex h-9 items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 text-xs font-semibold text-gray-700 transition hover:border-orange-300 hover:text-orange-500 dark:border-white/10 dark:bg-[#0d1017] dark:text-gray-300"
            >
              <Send size={15} />
              Email invoice
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex h-9 items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 text-xs font-semibold text-gray-700 transition hover:border-orange-300 hover:text-orange-500 dark:border-white/10 dark:bg-[#0d1017] dark:text-gray-300"
            >
              <Printer size={15} />
              Print invoice
            </button>
            <button
              type="button"
              onClick={startCancel}
              disabled={!canCancel}
              className="inline-flex h-9 items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/5 px-4 text-xs font-semibold text-red-600 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-40 dark:text-red-400"
            >
              <Ban size={15} />
              Cancel order
            </button>
          </div>
        </div>

        {/* ============================ TOAST ============================= */}

        {toast && (
          <div
            role="status"
            className={`mb-3 flex items-center justify-between rounded-xl border px-3 py-2.5 text-xs print:hidden ${
              toast.tone === "ok"
                ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                : "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400"
            }`}
          >
            <span className="flex items-center gap-2">
              {toast.tone === "ok" ? (
                <CheckCircle2 size={16} />
              ) : (
                <AlertTriangle size={16} />
              )}
              {toast.text}
            </span>
            <button
              onClick={() => setToast(null)}
              type="button"
              aria-label="Dismiss"
              className="px-1"
            >
              <X size={14} />
            </button>
          </div>
        )}

        {/* ======================== SUMMARY STRIP ========================= */}

        <div className="mb-4 grid grid-cols-2 rounded-2xl border border-gray-200 bg-white dark:border-white/10 dark:bg-[#0d1017] xl:grid-cols-4 xl:divide-x xl:divide-gray-100 dark:xl:divide-white/5">
          {[
            { label: "Order total", value: formatPrice(total), accent: true },
            {
              label: "Items",
              value: `${itemCount} ${itemCount === 1 ? "item" : "items"}`,
            },
            { label: "Payment", value: paymentStatus },
            { label: "Deliver to", value: `${address.city}, ${address.pincode}` },
          ].map((stat) => (
            <div
              key={stat.label}
              className="min-w-0 border-b border-gray-100 px-4 py-3 dark:border-white/5 xl:border-b-0"
            >
              <p className="text-xs text-gray-500">{stat.label}</p>
              <p
                className={`mt-1 truncate font-semibold ${
                  stat.accent ? "text-lg text-orange-500" : "text-sm"
                }`}
              >
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 2xl:grid-cols-[minmax(0,1fr)_380px]">
          {/* ========================= LEFT COLUMN ======================== */}

          <div className="min-w-0 space-y-4">
            {/* ---------------------- ORDER PROGRESS ---------------------- */}

            <div id="order-progress" className="scroll-mt-4">
              <Card
                title="Order progress"
                subtitle="Track and update where this order is."
                icon={<Truck size={18} />}
              >
                {isOffTrack ? (
                  <div className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/5 p-4">
                    <AlertTriangle
                      size={18}
                      className="mt-0.5 shrink-0 text-red-500"
                    />
                    <div>
                      <p className="text-sm font-semibold text-red-600 dark:text-red-400">
                        This order is {savedStatus.toLowerCase()}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        Delivery steps are paused. Change the status below to
                        reopen the order.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="overflow-x-auto pb-2">
                    <ol className="flex min-w-[640px]">
                      {statusSteps.map((step, index) => {
                        const isDone = index <= completedStep;
                        const isCurrent = index === completedStep;
                        const lineDone = index < completedStep;

                        return (
                          <li key={step} className="relative flex-1">
                            {index < statusSteps.length - 1 && (
                              <span
                                aria-hidden
                                className={`absolute left-1/2 top-[18px] h-0.5 w-full ${
                                  lineDone
                                    ? "bg-orange-500"
                                    : "bg-gray-200 dark:bg-white/10"
                                }`}
                              />
                            )}
                            <div className="relative flex flex-col items-center text-center">
                              <span
                                className={`flex h-9 w-9 items-center justify-center rounded-full transition ${
                                  isDone
                                    ? "bg-orange-500 text-white"
                                    : "bg-gray-100 text-gray-400 dark:bg-white/5"
                                } ${isCurrent ? "ring-4 ring-orange-500/20" : ""}`}
                              >
                                <StatusIcon status={step} />
                              </span>
                              <span
                                className={`mt-2 px-1 text-[11px] font-semibold ${
                                  isCurrent
                                    ? "text-orange-500"
                                    : isDone
                                    ? "text-gray-800 dark:text-gray-200"
                                    : "text-gray-400"
                                }`}
                              >
                                {step}
                              </span>
                            </div>
                          </li>
                        );
                      })}
                    </ol>
                  </div>
                )}

                {/* Admin status controls */}
                <div className="mt-4 space-y-3 rounded-xl bg-gray-50 p-3 dark:bg-white/[0.03] print:hidden">
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-[220px_minmax(0,1fr)]">
                    <Field label="Change status">
                      <select
                        value={status}
                        onChange={(e) => {
                          setStatus(e.target.value as OrderStatus);
                          setConfirmCancel(false);
                        }}
                        className={inputCls}
                      >
                        {statusOptions.map((item) => (
                          <option key={item} value={item}>
                            {item}
                          </option>
                        ))}
                      </select>
                    </Field>

                    <Field label="Note (optional)">
                      <input
                        value={statusNote}
                        onChange={(e) => setStatusNote(e.target.value)}
                        placeholder="Add a short note for the activity log"
                        className={inputCls}
                      />
                    </Field>
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <label className="flex cursor-pointer items-center gap-2 text-xs text-gray-600 dark:text-gray-300">
                      <input
                        type="checkbox"
                        checked={notifyCustomer}
                        onChange={(e) => setNotifyCustomer(e.target.checked)}
                        className="h-4 w-4 accent-orange-500"
                      />
                      Notify customer by email and SMS
                    </label>

                    <button
                      type="button"
                      onClick={handleSaveStatus}
                      disabled={!hasChanged}
                      className={primaryBtn}
                    >
                      <Save size={15} />
                      Save status
                    </button>
                  </div>
                </div>

                {confirmCancel && (
                  <div
                    role="alertdialog"
                    className="mt-3 space-y-3 rounded-xl border border-red-500/20 bg-red-500/5 p-4 print:hidden"
                  >
                    <p className="text-xs text-red-600 dark:text-red-400">
                      Cancel order {order?.orderNumber ?? order?.id ?? orderId ?? "Order"}? Stock will be released and the
                      customer will be notified.
                    </p>
                    <Field label="Cancellation reason">
                      <select
                        value={cancelReason}
                        onChange={(e) => setCancelReason(e.target.value)}
                        className={inputCls}
                      >
                        {cancelReasons.map((r) => (
                          <option key={r}>{r}</option>
                        ))}
                      </select>
                    </Field>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmCancel(false);
                          setStatus(savedStatus);
                        }}
                        className="h-9 rounded-lg border border-gray-200 px-3 text-xs font-semibold dark:border-white/10"
                      >
                        Keep order
                      </button>
                      <button
                        type="button"
                        onClick={applyStatus}
                        className="h-9 rounded-lg bg-red-500 px-3 text-xs font-semibold text-white hover:bg-red-600"
                      >
                        Confirm cancellation
                      </button>
                    </div>
                  </div>
                )}
              </Card>
            </div>

            {/* ------------------------ PRODUCTS -------------------------- */}

            <Card
              title="Ordered products"
              subtitle={
                itemsEditable
                  ? "You can change quantities until the order ships."
                  : `${items.length} products · ${itemCount} items`
              }
              icon={<ShoppingBag size={18} />}
              action={
                itemsEditable ? (
                  <button
                    type="button"
                    onClick={saveItemEdits}
                    className={ghostBtn}
                  >
                    <Save size={13} />
                    Save items
                  </button>
                ) : undefined
              }
            >
              <ul className="-my-3 divide-y divide-gray-100 dark:divide-white/5">
                {items.map((item) => (
                  <li
                    key={item.id}
                    className="flex flex-wrap items-center gap-x-4 gap-y-3 py-3"
                  >
                    {item.image ? (
                      <img src={item.image} alt={item.name} loading="lazy" className="h-14 w-14 rounded-xl object-cover" />
                    ) : (
                      <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-gray-100 text-gray-400 dark:bg-white/5"><Package size={20} /></div>
                    )}

                    <div className="min-w-[140px] flex-1">
                      <p className="text-[13px] font-semibold">{item.name}</p>
                      <p className="mt-0.5 text-[11px] text-gray-500">
                        {item.sku} · {formatPrice(item.price)} each
                      </p>
                    </div>

                    {itemsEditable ? (
                      <div className="flex items-center gap-1 rounded-xl border border-gray-200 p-1 dark:border-white/10 print:hidden">
                        <button
                          type="button"
                          aria-label={`Decrease ${item.name} quantity`}
                          onClick={() => changeQty(item.id, -1)}
                          disabled={item.quantity <= 1}
                          className="flex h-7 w-7 items-center justify-center rounded-lg text-gray-500 hover:bg-orange-500/10 hover:text-orange-500 disabled:opacity-30"
                        >
                          <Minus size={13} />
                        </button>
                        <span className="w-6 text-center text-xs font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase ${item.name} quantity`}
                          onClick={() => changeQty(item.id, 1)}
                          className="flex h-7 w-7 items-center justify-center rounded-lg text-gray-500 hover:bg-orange-500/10 hover:text-orange-500"
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs text-gray-500">
                        Qty {item.quantity}
                      </span>
                    )}

                    <p className="w-24 text-right text-[13px] font-semibold">
                      {formatPrice(item.totalPrice > 0 ? item.totalPrice : item.price * item.quantity)}
                    </p>

                    {itemsEditable && (
                      <button
                        type="button"
                        aria-label={`Remove ${item.name}`}
                        onClick={() => removeItem(item)}
                        disabled={items.length === 1}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-red-500/10 hover:text-red-500 disabled:opacity-30 print:hidden"
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </Card>

            {/* ---------------- CUSTOMER + SHIPPING ---------------------- */}

            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
              <Card
                title="Customer"
                subtitle="Contact details"
                icon={<Mail size={18} />}
              >
                <div className="space-y-4">
                  <p className="text-sm font-semibold">
                    {order?.customerName ?? "Not available"}
                  </p>
                  <a
                    href={`mailto:${(order?.customerEmail || "")}`}
                    className="flex items-center gap-2.5 text-sm text-gray-600 hover:text-orange-500 dark:text-gray-300"
                  >
                    <Mail size={15} className="text-gray-400" />
                    {(order?.customerEmail || "")}
                  </a>
                  {order?.customerPhone ? (
                    <a href={`tel:${order.customerPhone}`} className="flex items-center gap-2.5 text-sm text-gray-600 hover:text-orange-500 dark:text-gray-300">
                      <Phone size={15} className="text-gray-400" />
                      {order.customerPhone}
                    </a>
                  ) : (
                    <p className="flex items-center gap-2.5 text-sm text-gray-500">
                      <Phone size={15} className="text-gray-400" />
                      Phone number not available
                    </p>
                  )}
                </div>
              </Card>

              <Card
                title="Shipping address"
                subtitle="Delivery location"
                icon={<MapPin size={18} />}
                action={
                  editingAddress ? undefined : (
                    <div className="flex items-center gap-1">
                      <CopyButton value={fullAddress} label="address" />
                      <button
                        type="button"
                        onClick={() => {
                          setAddressDraft(address);
                          setEditingAddress(true);
                        }}
                        className={ghostBtn}
                      >
                        <Pencil size={13} />
                        Edit
                      </button>
                    </div>
                  )
                }
              >
                {editingAddress ? (
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <Field label="Full name">
                        <input
                          className={inputCls}
                          value={addressDraft.name}
                          onChange={(e) =>
                            setAddressDraft({ ...addressDraft, name: e.target.value })
                          }
                        />
                      </Field>
                      <Field label="Phone">
                        <input
                          className={inputCls}
                          value={addressDraft.phone}
                          onChange={(e) =>
                            setAddressDraft({ ...addressDraft, phone: e.target.value })
                          }
                        />
                      </Field>
                    </div>
                    <Field label="Address">
                      <input
                        className={inputCls}
                        value={addressDraft.address}
                        onChange={(e) =>
                          setAddressDraft({ ...addressDraft, address: e.target.value })
                        }
                      />
                    </Field>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <Field label="City">
                        <input
                          className={inputCls}
                          value={addressDraft.city}
                          onChange={(e) =>
                            setAddressDraft({ ...addressDraft, city: e.target.value })
                          }
                        />
                      </Field>
                      <Field label="State">
                        <input
                          className={inputCls}
                          value={addressDraft.state}
                          onChange={(e) =>
                            setAddressDraft({ ...addressDraft, state: e.target.value })
                          }
                        />
                      </Field>
                      <Field label="Pincode">
                        <input
                          className={inputCls}
                          inputMode="numeric"
                          maxLength={6}
                          value={addressDraft.pincode}
                          onChange={(e) =>
                            setAddressDraft({
                              ...addressDraft,
                              pincode: e.target.value.replace(/\D/g, ""),
                            })
                          }
                        />
                      </Field>
                      <Field label="Country">
                        <input
                          className={inputCls}
                          value={addressDraft.country}
                          onChange={(e) =>
                            setAddressDraft({ ...addressDraft, country: e.target.value })
                          }
                        />
                      </Field>
                    </div>
                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setEditingAddress(false)}
                        className={ghostBtn}
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={saveAddress}
                        className={primaryBtn}
                      >
                        Save address
                      </button>
                    </div>
                  </div>
                ) : (
                  <address className="space-y-1 text-sm not-italic text-gray-600 dark:text-gray-300">
                    {!address.name && !address.address && !address.city && (
                      <p>Shipping address is not included in the current order details API.</p>
                    )}
                    <p className="font-semibold text-gray-900 dark:text-white">
                      {address.name}
                    </p>
                    <p>{address.address}</p>
                    <p>
                      {address.city}, {address.state} - {address.pincode}
                    </p>
                    <p>{address.country}</p>
                    <p className="flex items-center gap-2 pt-2 text-gray-500">
                      <Phone size={14} />
                      {address.phone}
                    </p>
                  </address>
                )}
              </Card>
            </div>

            {/* ------------------------ ADMIN NOTES ----------------------- */}

            <Card
              title="Internal notes"
              subtitle="Only admins can see these"
              icon={<StickyNote size={18} />}
            >
              <div className="flex flex-col gap-2 sm:flex-row print:hidden">
                <input
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && addNote()}
                  placeholder="Write a note about this order"
                  className={inputCls}
                />
                <button
                  type="button"
                  onClick={addNote}
                  disabled={!noteDraft.trim()}
                  className={`${primaryBtn} shrink-0`}
                >
                  <Plus size={15} />
                  Add note
                </button>
              </div>

              {notes.length === 0 ? (
                <p className="mt-3 text-xs text-gray-500">
                  No notes yet. Add one to leave context for your team.
                </p>
              ) : (
                <ul className="mt-4 space-y-2.5">
                  {notes.map((n) => (
                    <li
                      key={n.id}
                      className="flex items-start justify-between gap-3 rounded-xl bg-amber-500/5 px-4 py-3 ring-1 ring-inset ring-amber-500/15"
                    >
                      <div>
                        <p className="text-xs">{n.text}</p>
                        <p className="mt-1 text-[11px] text-gray-500">
                          Admin · {n.at}
                        </p>
                      </div>
                      <button
                        type="button"
                        aria-label="Delete note"
                        onClick={() => deleteNote(n.id)}
                        className="text-gray-400 hover:text-red-500 print:hidden"
                      >
                        <Trash2 size={14} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>

          {/* ========================= RIGHT COLUMN ======================= */}

          <div className="grid min-w-0 grid-cols-1 content-start gap-4 md:grid-cols-2 2xl:grid-cols-1">
            {/* ------------------------ SUMMARY --------------------------- */}

            <Card
              title="Order summary"
              subtitle="Price breakdown"
              icon={<Receipt size={18} />}
              action={
                !editingCharges ? (
                  <button
                    type="button"
                    onClick={() => {
                      setDiscountDraft(String(discount));
                      setShippingDraft(String(shipping));
                      setEditingCharges(true);
                    }}
                    className={ghostBtn}
                  >
                    <Pencil size={13} />
                    Adjust
                  </button>
                ) : undefined
              }
            >
              {editingCharges ? (
                <div className="space-y-3">
                  <Field label="Discount (₹)">
                    <input
                      className={inputCls}
                      inputMode="numeric"
                      value={discountDraft}
                      onChange={(e) =>
                        setDiscountDraft(e.target.value.replace(/\D/g, ""))
                      }
                    />
                  </Field>
                  <Field label="Shipping charge (₹)">
                    <input
                      className={inputCls}
                      inputMode="numeric"
                      value={shippingDraft}
                      onChange={(e) =>
                        setShippingDraft(e.target.value.replace(/\D/g, ""))
                      }
                    />
                  </Field>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingCharges(false)}
                      className={ghostBtn}
                    >
                      Cancel
                    </button>
                    <button type="button" onClick={saveCharges} className={primaryBtn}>
                      Save
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <dl className="space-y-3.5 text-xs">
                    <div className="flex justify-between">
                      <dt className="text-gray-500">Subtotal</dt>
                      <dd className="font-medium">{formatPrice(subtotal)}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-gray-500">Discount</dt>
                      <dd className="font-medium text-emerald-600 dark:text-emerald-400">
                        −{formatPrice(discount)}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-gray-500">Shipping</dt>
                      <dd className="font-medium">{formatPrice(shipping)}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-gray-500">Tax / GST</dt>
                      <dd className="font-medium">{formatPrice(tax)}</dd>
                    </div>
                  </dl>

                  <div className="mt-4 flex items-end justify-between border-t border-dashed border-gray-300 pt-5 dark:border-white/15">
                    <span className="text-[13px] font-semibold">Total</span>
                    <span className="text-lg font-semibold text-orange-500">
                      {formatPrice(total)}
                    </span>
                  </div>

                  {refunded > 0 && (
                    <div className="mt-3 flex justify-between text-xs">
                      <span className="text-gray-500">Refunded so far</span>
                      <span className="font-semibold text-blue-600 dark:text-blue-400">
                        −{formatPrice(refunded)}
                      </span>
                    </div>
                  )}
                </>
              )}
            </Card>

            {/* ------------------------ PAYMENT --------------------------- */}

            <Card
              title="Payment"
              subtitle="Transaction information"
              icon={<CreditCard size={18} />}
            >
              <dl className="space-y-4 text-xs">
                <div className="flex items-center justify-between gap-3">
                  <dt className="flex items-center gap-2 text-gray-500">
                    <Wallet size={14} />
                    Method
                  </dt>
                  <dd className="font-semibold">{order?.paymentMethod || "Not available"}</dd>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <dt className="text-gray-500">Status</dt>
                  <dd
                    className={`rounded-full px-3 py-1 text-[11px] font-semibold ${paymentStyles[paymentStatus]}`}
                  >
                    {paymentStatus}
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-3 rounded-xl bg-gray-50 px-3 py-2.5 dark:bg-white/[0.03]">
                  <div className="min-w-0">
                    <dt className="text-[11px] text-gray-500">Transaction ID</dt>
                    <dd className="mt-0.5 break-all font-mono text-xs font-medium">
                      {order?.transactionId || order?.paymentNumber || "Not available"}
                    </dd>
                  </div>
                  {order?.transactionId ? <CopyButton value={String(order.transactionId)} label="transaction ID" /> : null}
                </div>
              </dl>

              <div className="mt-3 space-y-2 border-t border-gray-100 pt-3 text-xs dark:border-white/5">
                <div className="flex justify-between gap-3">
                  <span className="text-gray-500">Payment amount</span>
                  <span className="font-semibold">{order?.paymentAmount != null ? formatPrice(Number(order.paymentAmount)) : "Not available"}</span>
                </div>
                {order?.gatewayName ? <div className="flex justify-between gap-3"><span className="text-gray-500">Gateway</span><span className="font-semibold">{order.gatewayName}</span></div> : null}
                {Array.isArray(order?.transactions) && order.transactions.length > 0 ? (
                  <div className="space-y-2 pt-2">
                    <p className="font-semibold">Transaction history</p>
                    {order.transactions.map((transaction: any, index: number) => (
                      <div key={transaction.id ?? transaction.gatewayTransactionId ?? index} className="rounded-xl bg-gray-50 p-3 dark:bg-white/[0.03]">
                        <div className="flex flex-wrap justify-between gap-2">
                          <span className="font-medium">{String(transaction.transactionType ?? "Transaction").replaceAll("_", " ")}</span>
                          <span className="font-semibold">{transaction.transactionStatus ?? "Status unavailable"}</span>
                        </div>
                        <p className="mt-1 break-all font-mono text-[11px] text-gray-500">{transaction.gatewayTransactionId ?? transaction.id ?? "Transaction ID unavailable"}</p>
                        <p className="mt-1 text-[11px] text-gray-500">{formatDateTime(transaction.createdAt)}{transaction.gatewayResponseMessage ? ` · ${transaction.gatewayResponseMessage}` : ""}</p>
                      </div>
                    ))}
                  </div>
                ) : <p className="text-[11px] text-gray-500">No payment transactions recorded yet.</p>}
              </div>

              <div className="mt-4 flex flex-wrap gap-2 print:hidden">
                {paymentStatus === "Pending" && (
                  <button type="button" onClick={markPaid} className={primaryBtn}>
                    <BadgeIndianRupee size={15} />
                    Mark as paid
                  </button>
                )}
                {(paymentStatus === "Paid" ||
                  paymentStatus === "Partially refunded") &&
                  refundable > 0 && (
                    <button
                      type="button"
                      onClick={openRefund}
                      className="inline-flex h-9 items-center gap-2 rounded-xl border border-orange-500/40 px-4 text-xs font-semibold text-orange-600 transition hover:bg-orange-500/10 dark:text-orange-400"
                    >
                      <RefreshCcw size={15} />
                      Issue refund
                    </button>
                  )}
              </div>
            </Card>

            {/* ------------------------ SHIPMENT -------------------------- */}

            <Card
              title="Shipment"
              subtitle="Courier and tracking"
              icon={<Truck size={18} />}
              action={
                !editingTracking ? (
                  <button
                    type="button"
                    onClick={() => {
                      setTrackingDraft(tracking);
                      setEditingTracking(true);
                    }}
                    className={ghostBtn}
                  >
                    <Pencil size={13} />
                    Edit
                  </button>
                ) : undefined
              }
            >
              {editingTracking ? (
                <div className="space-y-3">
                  <Field label="Courier partner">
                    <select
                      className={inputCls}
                      value={trackingDraft.courier}
                      onChange={(e) =>
                        setTrackingDraft({ ...trackingDraft, courier: e.target.value })
                      }
                    >
                      {couriers.map((c) => (
                        <option key={c}>{c}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Tracking number (AWB)">
                    <input
                      className={inputCls}
                      value={trackingDraft.awb}
                      onChange={(e) =>
                        setTrackingDraft({ ...trackingDraft, awb: e.target.value })
                      }
                    />
                  </Field>
                  <Field label="Expected delivery">
                    <input
                      type="date"
                      className={inputCls}
                      value={trackingDraft.eta}
                      onChange={(e) =>
                        setTrackingDraft({ ...trackingDraft, eta: e.target.value })
                      }
                    />
                  </Field>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingTracking(false)}
                      className={ghostBtn}
                    >
                      Cancel
                    </button>
                    <button type="button" onClick={saveTracking} className={primaryBtn}>
                      Save
                    </button>
                  </div>
                </div>
              ) : (
                <dl className="space-y-4 text-xs">
                  <div className="flex justify-between gap-3">
                    <dt className="text-gray-500">Courier</dt>
                    <dd className="font-semibold">{tracking.courier || "Not assigned"}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-gray-500">Tracking no.</dt>
                    <dd className="flex items-center gap-1 font-mono font-medium">
                      {tracking.awb || "Not added"}
                      {tracking.awb && (
                        <CopyButton value={tracking.awb} label="tracking number" />
                      )}
                    </dd>
                  </div>
                  {order?.latestShipment?.shipmentStatus ? (
                    <div className="flex justify-between gap-3"><dt className="text-gray-500">Shipment status</dt><dd className="font-semibold">{String(order.latestShipment.shipmentStatus).replaceAll("_", " ")}</dd></div>
                  ) : null}
                  {order?.latestShipment?.trackingUrl ? (
                    <div className="flex justify-between gap-3"><dt className="text-gray-500">Tracking link</dt><dd><a href={order.latestShipment.trackingUrl} target="_blank" rel="noreferrer" className="font-semibold text-orange-500 hover:underline">Track package</a></dd></div>
                  ) : null}
                  <div className="flex justify-between gap-3">
                    <dt className="text-gray-500">Expected delivery</dt>
                    <dd className="font-semibold">
                      {tracking.eta
                        ? new Date(tracking.eta).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })
                        : "Not set"}
                    </dd>
                  </div>
                </dl>
              )}
            </Card>

            {/* ------------------------ ACTIVITY -------------------------- */}

            <Card
              title="Activity"
              subtitle="Everything done on this order"
              icon={<Clock size={18} />}
            >
              <ol className="relative max-h-[420px] space-y-5 overflow-y-auto border-l border-gray-200 pl-5 dark:border-white/10">
                {[...history].reverse().map((entry, i) => (
                  <li key={`${entry.title}-${entry.at}-${i}`} className="relative">
                    <span
                      className={`absolute -left-[27px] top-0.5 h-3.5 w-3.5 rounded-full ring-4 ring-white dark:ring-[#0d1017] ${
                        i === history.length - 1 ? "bg-orange-500" : "bg-gray-300 dark:bg-white/20"
                      }`}
                    />
                    <p className="text-xs font-semibold">{entry.title}</p>
                    <p className="mt-0.5 text-[11px] text-gray-500">
                      {entry.at}
                      {entry.note ? ` · ${entry.note}` : ""}
                    </p>
                  </li>
                ))}
              </ol>
            </Card>

            {/* ------------------------ QUICK LINKS ----------------------- */}

            <section className="space-y-2.5 md:col-span-2 2xl:col-span-1 print:hidden">
              {[
                {
                  to: "/admin/shipments",
                  title: "Shipment details",
                  desc: "Manage delivery and tracking",
                  icon: <Truck size={19} />,
                  iconTone: "bg-purple-500/10 text-purple-500",
                  hover: "hover:border-purple-500/50",
                },
                {
                  to: "/admin/returns",
                  title: "Return order",
                  desc: "Handle customer return requests",
                  icon: <RotateCcw size={19} />,
                  iconTone: "bg-orange-500/10 text-orange-500",
                  hover: "hover:border-orange-500/50",
                },
                {
                  to: "/admin/refunds",
                  title: "Refund order",
                  desc: "Process payment refunds",
                  icon: <RefreshCcw size={19} />,
                  iconTone: "bg-emerald-500/10 text-emerald-500",
                  hover: "hover:border-emerald-500/50",
                },
              ].map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`group flex items-center justify-between rounded-2xl border border-gray-200 bg-white p-3 transition dark:border-white/10 dark:bg-[#0d1017] ${link.hover}`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-xl ${link.iconTone}`}
                    >
                      {link.icon}
                    </div>
                    <div>
                      <p className="text-xs font-semibold">{link.title}</p>
                      <p className="mt-0.5 text-[11px] text-gray-500">
                        {link.desc}
                      </p>
                    </div>
                  </div>
                  <ChevronRight
                    size={17}
                    className="text-gray-400 transition group-hover:translate-x-0.5"
                  />
                </Link>
              ))}
            </section>
          </div>
        </div>
      </div>

      {/* ============================ REFUND MODAL ======================= */}

      {refundOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 print:hidden"
          onClick={() => setRefundOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Issue refund"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-4 shadow-xl dark:border-white/10 dark:bg-[#0d1017]"
          >
            <div className="mb-5 flex items-start justify-between">
              <div>
                <h3 className="text-sm font-semibold">Issue refund</h3>
                <p className="mt-1 text-xs text-gray-500">
                  Up to {formatPrice(refundable)} can be refunded to the
                  original payment method.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setRefundOpen(false)}
                className="text-gray-400 hover:text-gray-700 dark:hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3">
              <Field label="Refund amount (₹)">
                <input
                  autoFocus
                  inputMode="numeric"
                  className={inputCls}
                  value={refundAmount}
                  onChange={(e) =>
                    setRefundAmount(e.target.value.replace(/\D/g, ""))
                  }
                />
              </Field>
              <Field label="Reason">
                <select
                  className={inputCls}
                  value={refundReason}
                  onChange={(e) => setRefundReason(e.target.value)}
                >
                  {refundReasons.map((r) => (
                    <option key={r}>{r}</option>
                  ))}
                </select>
              </Field>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRefundOpen(false)}
                className={ghostBtn}
              >
                Cancel
              </button>
              <button type="button" onClick={submitRefund} className={primaryBtn}>
                Refund {refundAmount ? formatPrice(Number(refundAmount)) : ""}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}