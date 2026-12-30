import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
  CheckCircle2,
  IndianRupee,
  CalendarDays,
  CheckSquare,
  Square,
  SlidersHorizontal,
  RotateCcw,
  AlertCircle,
  X,
} from "lucide-react";


import {
  getAllOrders,
  getOrderById,
  updateOrderStatus,
} from "@/services/Admin/OrderService";

import { getDashboardCards } from "@/services/Admin/DashboardService";

import type {
  OrderStatus,
  DashboardCardsData,
  OrderFilterRequest,
} from "@/model/OrderData";

import OrderStatCards, { formatCurrency } from "./OrderStatCards";
import ConfirmOrderModal from "./ConfirmOrderModal";
import type { CourierName } from "@/model/CourierNameData";

/* =========================================================
   TYPES
========================================================= */

type SortField =
  | "orderNumber"
  | "createdAt"
  | "customerName"
  | "totalAmount"
  | "status";

type SortDirection = "asc" | "desc";

interface OrderFilters {
  search: string;
  status: string;
  fromDate: string;
  toDate: string;
  minAmount: string;
  maxAmount: string;
}

interface NormalizedOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  itemsCount: number;
  paymentMethod: string | null;
  paymentStatus: string | null;
  status: OrderStatus;
  totalAmount: number;
  currency: string;
  createdAt: string;
}

interface NormalizedItem {
  id: string;
  productName: string;
  productSku: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

interface NormalizedDetails extends NormalizedOrder {
  customerId: string;
  updatedAt: string;
  subtotal: number;
  discountAmount: number;
  shippingAmount: number;
  taxAmount: number;
  items: NormalizedItem[];
}

type NotificationType = "success" | "error";

const defaultFilters: OrderFilters = {
  search: "",
  status: "All",
  fromDate: "",
  toDate: "",
  minAmount: "",
  maxAmount: "",
};

const orderStatuses: OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "PACKED",
  "SHIPPED",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED",
  "RETURN_REQUESTED",
  "RETURNED",
  "REFUNDED",
];

const destructiveStatuses: OrderStatus[] = [
  "CANCELLED",
  "RETURNED",
  "REFUNDED",
];

/**
 * UI sort field -> backend sort property.
 * Agar backend me property name alag hai (e.g. "user.firstName"),
 * yahan change karo.
 */
const sortFieldMap: Record<SortField, string> = {
  orderNumber: "orderNumber",
  createdAt: "createdAt",
  customerName: "customerName",
  totalAmount: "totalAmount",
  status: "status",
};

const MAX_EXPORT_ROWS = 5000;

/* =========================================================
   RESPONSE NORMALIZERS
   (API response ke alag-alag shapes ko safely handle karta hai)
========================================================= */

const getByPath = (obj: unknown, path: string): unknown => {
  return path.split(".").reduce<unknown>((acc, key) => {
    if (acc === null || acc === undefined) return undefined;
    return (acc as Record<string, unknown>)[key];
  }, obj);
};

const pick = (obj: unknown, paths: string[]): unknown => {
  for (const path of paths) {
    const value = getByPath(obj, path);
    if (value !== undefined && value !== null && value !== "") {
      return value;
    }
  }
  return undefined;
};

const toStr = (value: unknown, fallback = ""): string =>
  value === undefined || value === null ? fallback : String(value);

const toNum = (value: unknown, fallback = 0): number => {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
};

const normalizeOrder = (raw: unknown): NormalizedOrder => {
  const items = pick(raw, ["items", "orderItems"]);

  return {
    id: toStr(pick(raw, ["id", "orderId"])),
    orderNumber: toStr(pick(raw, ["orderNumber", "orderNo"]), "-"),
    customerName: toStr(
      pick(raw, [
        "customerName",
        "customer.name",
        "user.name",
        "userName",
      ]),
      "-"
    ),
    customerEmail: toStr(
      pick(raw, [
        "customerEmail",
        "customer.email",
        "user.email",
        "email",
      ])
    ),
    itemsCount: toNum(
      pick(raw, ["itemsCount", "itemCount", "totalItems"]),
      Array.isArray(items) ? items.length : 0
    ),
    paymentMethod:
      (pick(raw, ["paymentMethod", "payment.method"]) as string) ?? null,
    paymentStatus:
      (pick(raw, ["paymentStatus", "payment.status"]) as string) ?? null,
    status: toStr(pick(raw, ["status", "orderStatus"]), "PENDING") as OrderStatus,
    totalAmount: toNum(
      pick(raw, ["totalAmount", "grandTotal", "total"])
    ),
    currency: toStr(pick(raw, ["currency"]), "INR"),
    createdAt: toStr(pick(raw, ["createdAt", "orderDate"])),
  };
};

const normalizeDetails = (rawInput: unknown): NormalizedDetails => {
  // kuch APIs { data: {...} } return karti hain
  const raw = getByPath(rawInput, "data.id") ? getByPath(rawInput, "data") : rawInput;
  const base = normalizeOrder(raw);

  const rawItems = pick(raw, ["items", "orderItems"]);
  const items: NormalizedItem[] = Array.isArray(rawItems)
    ? rawItems.map((item, index) => {
        const quantity = toNum(pick(item, ["quantity", "qty"]), 1);
        const unitPrice = toNum(pick(item, ["unitPrice", "price"]));

        return {
          id: toStr(
            pick(item, ["orderItemId", "id"]),
            `${base.id}-${index}`
          ),
          productName: toStr(
            pick(item, ["productName", "product.name", "name"]),
            "-"
          ),
          productSku: toStr(pick(item, ["productSku", "product.sku", "sku"])),
          quantity,
          unitPrice,
          totalPrice: toNum(
            pick(item, ["totalPrice", "lineTotal"]),
            unitPrice * quantity
          ),
        };
      })
    : [];

  return {
    ...base,
    itemsCount: base.itemsCount || items.length,
    customerId: toStr(
      pick(raw, ["customerId", "customer.id", "user.id", "userId"]),
      "-"
    ),
    updatedAt: toStr(pick(raw, ["updatedAt"])),
    subtotal: toNum(pick(raw, ["subtotal", "subTotal"])),
    discountAmount: toNum(pick(raw, ["discountAmount", "discount"])),
    shippingAmount: toNum(pick(raw, ["shippingAmount", "shippingCharge", "shipping"])),
    taxAmount: toNum(pick(raw, ["taxAmount", "tax"])),
    items,
  };
};

const unwrapPage = (response: unknown) => {
  const dataLevel = getByPath(response, "data");
  const root =
    dataLevel &&
    typeof dataLevel === "object" &&
    (Array.isArray(dataLevel) || getByPath(dataLevel, "content"))
      ? dataLevel
      : response;

  const rawContent = Array.isArray(root)
    ? root
    : pick(root, ["content", "orders", "items"]);

  const content = Array.isArray(rawContent) ? rawContent : [];

  const totalElements = toNum(
    pick(root, ["totalElements", "page.totalElements", "total"]),
    content.length
  );

  const totalPages = toNum(
    pick(root, ["totalPages", "page.totalPages"]),
    1
  );

  return {
    orders: content.map(normalizeOrder),
    totalElements,
    totalPages: Math.max(totalPages, 1),
  };
};

const normalizeDashboard = (response: unknown): DashboardCardsData => {
  const data = getByPath(response, "data.totalOrders") !== undefined
    ? getByPath(response, "data")
    : response;

  return data as DashboardCardsData;
};

/* =========================================================
   HELPERS
========================================================= */

const formatDate = (date?: string) => {
  if (!date) return "-";

  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "-";

  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatStatus = (status: string) => {
  return status
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

const formatPaymentMethod = (method?: string | null) => {
  if (!method) return "-";

  const methods: Record<string, string> = {
    COD: "Cash on Delivery",
    UPI: "UPI",
    CARD: "Card",
    CREDIT_CARD: "Credit Card",
    DEBIT_CARD: "Debit Card",
    NET_BANKING: "Net Banking",
    WALLET: "Wallet",
    RAZORPAY: "Razorpay",
  };

  return methods[method.toUpperCase()] || formatStatus(method);
};

const statusStyles: Record<OrderStatus, string> = {
  PENDING: "bg-amber-500/10 text-amber-600 border-amber-500/20",
  CONFIRMED: "bg-cyan-500/10 text-cyan-600 border-cyan-500/20",
  PROCESSING: "bg-blue-500/10 text-blue-500 border-blue-500/20",
  PACKED: "bg-indigo-500/10 text-indigo-500 border-indigo-500/20",
  SHIPPED: "bg-purple-500/10 text-purple-500 border-purple-500/20",
  OUT_FOR_DELIVERY: "bg-orange-500/10 text-orange-600 border-orange-500/20",
  DELIVERED: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
  CANCELLED: "bg-red-500/10 text-red-500 border-red-500/20",
  RETURN_REQUESTED: "bg-yellow-500/10 text-yellow-600 border-yellow-500/20",
  RETURNED: "bg-gray-500/10 text-gray-500 border-gray-500/20",
  REFUNDED: "bg-gray-500/10 text-gray-500 border-gray-500/20",
};

const paymentStatusStyles = (status?: string | null) => {
  switch ((status || "").toUpperCase()) {
    case "PAID":
    case "SUCCESS":
    case "COMPLETED":
      return "text-emerald-500";
    case "FAILED":
      return "text-red-500";
    case "PENDING":
      return "text-amber-500";
    case "REFUNDED":
      return "text-gray-500";
    default:
      return "text-gray-500";
  }
};

function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full border px-2.5 py-1 text-[10px] font-semibold ${
        statusStyles[status] ??
        "bg-gray-500/10 text-gray-500 border-gray-500/20"
      }`}
    >
      {formatStatus(status)}
    </span>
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
            {option === "All" ? "All" : formatStatus(option)}
          </option>
        ))}
      </select>
    </label>
  );
}

function InfoItem({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div>
      <p className="text-[10px] font-medium uppercase tracking-wide text-gray-500">
        {label}
      </p>

      <div className="mt-1 break-all text-xs font-medium text-gray-800 dark:text-gray-200">
        {value}
      </div>
    </div>
  );
}

function SortableHeader({
  label,
  field,
  onSort,
}: {
  label: string;
  field: SortField;
  onSort: (field: SortField) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onSort(field)}
      className="flex items-center gap-1 uppercase"
    >
      {label}
      <ArrowUpDown size={12} />
    </button>
  );
}

/* =========================================================
   MAIN COMPONENT
========================================================= */

export default function Orders() {
  const [orders, setOrders] = useState<NormalizedOrder[]>([]);

  const [dashboard, setDashboard] = useState<DashboardCardsData | null>(null);

  const [selectedOrder, setSelectedOrder] =
    useState<NormalizedDetails | null>(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmingOrder, setConfirmingOrder] = useState(false);

  const [filters, setFilters] = useState<OrderFilters>(defaultFilters);
  const [searchInput, setSearchInput] = useState("");

  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [sortField, setSortField] = useState<SortField>("createdAt");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");

  const [bulkStatus, setBulkStatus] = useState<OrderStatus | "">("");

  const [showFilters, setShowFilters] = useState(true);

  const [notification, setNotification] = useState<{
    message: string;
    type: NotificationType;
  } | null>(null);

  const [loading, setLoading] = useState(false);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [exporting, setExporting] = useState(false);

  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [error, setError] = useState("");

  const requestIdRef = useRef(0);
  const notificationTimerRef = useRef<number | null>(null);

  /* =====================================================
     NOTIFICATION
  ===================================================== */

  const showNotification = useCallback(
    (message: string, type: NotificationType = "success") => {
      setNotification({ message, type });

      if (notificationTimerRef.current) {
        window.clearTimeout(notificationTimerRef.current);
      }

      notificationTimerRef.current = window.setTimeout(() => {
        setNotification(null);
      }, 3000);
    },
    []
  );

  useEffect(() => {
    return () => {
      if (notificationTimerRef.current) {
        window.clearTimeout(notificationTimerRef.current);
      }
    };
  }, []);

  /* =====================================================
     SEARCH DEBOUNCE
  ===================================================== */

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setFilters((previous) =>
        previous.search === searchInput.trim()
          ? previous
          : { ...previous, search: searchInput.trim() }
      );
      setPage(1);
    }, 500);

    return () => window.clearTimeout(timer);
  }, [searchInput]);

  /* =====================================================
     FILTER VALIDATION
  ===================================================== */

  const amountRangeInvalid =
    filters.minAmount !== "" &&
    filters.maxAmount !== "" &&
    Number(filters.minAmount) > Number(filters.maxAmount);

  /* =====================================================
     BUILD QUERY PARAMS
  ===================================================== */

  const buildParams = useCallback(
    (pageIndex: number, size: number) => {
      const params: OrderFilterRequest & {
        page: number;
        size: number;
        sort: string;
      } = {
        page: pageIndex,
        size,
        sort: `${sortFieldMap[sortField]},${sortDirection}`,
      };

      if (filters.status !== "All") {
        params.status = filters.status as OrderStatus;
      }

      if (filters.search) {
        params.orderNumber = filters.search;
      }

      if (filters.fromDate) {
        params.fromDate = new Date(
          `${filters.fromDate}T00:00:00`
        ).toISOString();
      }

      if (filters.toDate) {
        params.toDate = new Date(
          `${filters.toDate}T23:59:59.999`
        ).toISOString();
      }

      if (filters.minAmount !== "") {
        params.minAmount = Number(filters.minAmount);
      }

      if (filters.maxAmount !== "") {
        params.maxAmount = Number(filters.maxAmount);
      }

      return params;
    },
    [filters, sortField, sortDirection]
  );

  /* =====================================================
     LOAD ORDERS
  ===================================================== */

  const loadOrders = useCallback(async () => {
    if (amountRangeInvalid) {
      setOrders([]);
      setTotalElements(0);
      setTotalPages(1);
      setError("Minimum amount maximum amount se bada nahi ho sakta.");
      return;
    }

    const requestId = ++requestIdRef.current;

    try {
      setLoading(true);
      setError("");

      const response = await getAllOrders(buildParams(page - 1, pageSize));

      // purana response aaye to ignore karo
      if (requestId !== requestIdRef.current) return;

      const result = unwrapPage(response);

      setOrders(result.orders);
      setTotalElements(result.totalElements);
      setTotalPages(result.totalPages);
      setSelectedIds([]);

      // agar current page ab exist nahi karta (e.g. last page ke orders hat gaye)
      if (page > result.totalPages) {
        setPage(result.totalPages);
      }
    } catch (err) {
      if (requestId !== requestIdRef.current) return;

      console.error("Error loading orders:", err);
      setError("Unable to load orders. Please try again.");
      setOrders([]);
      setTotalElements(0);
      setTotalPages(1);
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [amountRangeInvalid, buildParams, page, pageSize]);

  /* =====================================================
     LOAD DASHBOARD
  ===================================================== */

  const loadDashboard = useCallback(async () => {
    try {
      const response = await getDashboardCards();
      setDashboard(normalizeDashboard(response));
    } catch (err) {
      console.error("Error loading dashboard cards:", err);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  /* =====================================================
     FILTER HANDLERS
  ===================================================== */

  const handleFilterChange = (key: keyof OrderFilters, value: string) => {
    setFilters((previous) => ({
      ...previous,
      [key]: value,
    }));

    setPage(1);
  };

  const handleResetFilters = () => {
    setFilters(defaultFilters);
    setSearchInput("");
    setPage(1);
    setSelectedIds([]);
  };

  const hasActiveFilters = useMemo(
    () =>
      Object.entries(filters).some(
        ([key, value]) =>
          value !== defaultFilters[key as keyof OrderFilters]
      ),
    [filters]
  );

  /* =====================================================
     SORT
  ===================================================== */

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection((previous) => (previous === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDirection(field === "createdAt" ? "desc" : "asc");
    }

    setPage(1);
  };

  /* =====================================================
     SELECTION
  ===================================================== */

  const visibleIds = orders.map((order) => order.id);

  const allVisibleSelected =
    visibleIds.length > 0 &&
    visibleIds.every((id) => selectedIds.includes(id));

  const handleSelect = (id: string) => {
    setSelectedIds((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  };

  const handleSelectAll = () => {
    setSelectedIds((previous) =>
      allVisibleSelected
        ? previous.filter((id) => !visibleIds.includes(id))
        : [...new Set([...previous, ...visibleIds])]
    );
  };

  /* =====================================================
     ORDER DETAILS
  ===================================================== */

  const handleViewOrder = async (orderId: string) => {
    try {
      setDetailsLoading(true);
      setSelectedOrder(null);

      const response = await getOrderById(orderId);

      setSelectedOrder(normalizeDetails(response));
    } catch (err) {
      console.error("Error loading order details:", err);
      showNotification("Unable to load order details", "error");
    } finally {
      setDetailsLoading(false);
    }
  };

  /* =====================================================
     CONFIRM ORDER + CREATE SHIPMENT
  ===================================================== */

  const handleConfirmOrder = async (details: {
    courierName: CourierName;
    estimatedDeliveryAt: string;
  }): Promise<boolean> => {
    if (!selectedOrder || confirmingOrder) return false;

    if (selectedOrder.status !== "PENDING") {
      showNotification("Only pending orders can be confirmed.", "error");
      return false;
    }

    const orderId = selectedOrder.id;
    if (!orderId) {
      showNotification("Order ID not found.", "error");
      return false;
    }

    try {
      setConfirmingOrder(true);

      const request = {
        status: "CONFIRMED" as OrderStatus,
        remarks: "Order confirmed by admin",
        courierName: details.courierName,
        estimatedDeliveryAt: `${details.estimatedDeliveryAt}T00:00:00Z`,
      } as Parameters<typeof updateOrderStatus>[1];

      await updateOrderStatus(orderId, request);

      // Refresh the order list and dashboard after successful confirmation.
      await Promise.all([loadOrders(), loadDashboard()]);

      // Reload the selected order so its status is updated in the details modal.
      const response = await getOrderById(orderId);
      setSelectedOrder(normalizeDetails(response));

      setShowConfirmModal(false);
      showNotification("Order confirmed successfully!", "success");
      return true;
    } catch (error) {
      console.error("Order confirmation API error:", error);

      const apiError = error as {
        response?: { data?: { message?: string; error?: string } };
        message?: string;
      };

      showNotification(
        apiError.response?.data?.message ||
          apiError.response?.data?.error ||
          apiError.message ||
          "Unable to confirm order. Please try again.",
        "error"
      );
      return false;
    } finally {
      setConfirmingOrder(false);
    }
  };

  /* =====================================================
     BULK STATUS UPDATE
  ===================================================== */

  const handleBulkStatusUpdate = async () => {
    if (!bulkStatus || selectedIds.length === 0) return;

    if (bulkStatus === "CONFIRMED") {
      showNotification(
        "Confirm pending orders individually with courier details.",
        "error"
      );
      return;
    }

    if (
      destructiveStatuses.includes(bulkStatus) &&
      !window.confirm(
        `Mark ${selectedIds.length} order(s) as ${formatStatus(bulkStatus)}?`
      )
    ) {
      return;
    }

    try {
      setUpdating(true);

      const results = await Promise.allSettled(
        selectedIds.map((id) =>
          updateOrderStatus(id, {
            status: bulkStatus,
            remarks: `Bulk status update to ${formatStatus(bulkStatus)}`,
          })
        )
      );

      const successCount = results.filter(
        (result) => result.status === "fulfilled"
      ).length;

      const failedCount = results.length - successCount;

      showNotification(
        `${successCount} order(s) updated${
          failedCount ? `, ${failedCount} failed` : ""
        }`,
        failedCount ? "error" : "success"
      );

      setSelectedIds([]);
      setBulkStatus("");

      await Promise.all([loadOrders(), loadDashboard()]);
    } catch (err) {
      console.error("Bulk status update error:", err);
      showNotification("Bulk update failed", "error");
    } finally {
      setUpdating(false);
    }
  };

  /* =====================================================
     CSV EXPORT (saare filtered orders)
  ===================================================== */

  const handleExport = async () => {
    if (totalElements === 0) {
      showNotification("No orders available to export", "error");
      return;
    }

    try {
      setExporting(true);

      const exportSize = Math.min(totalElements, MAX_EXPORT_ROWS);
      const response = await getAllOrders(buildParams(0, exportSize));
      const exportOrders = unwrapPage(response).orders;

      if (exportOrders.length === 0) {
        showNotification("No orders available to export", "error");
        return;
      }

      const headers = [
        "Order Number",
        "Customer",
        "Email",
        "Items",
        "Payment Method",
        "Payment Status",
        "Status",
        "Total Amount",
        "Currency",
        "Order Date",
      ];

      const escapeCSV = (value: string | number) =>
        `"${String(value ?? "").replace(/"/g, '""')}"`;

      const rows = exportOrders.map((order) => [
        order.orderNumber,
        order.customerName,
        order.customerEmail,
        order.itemsCount,
        formatPaymentMethod(order.paymentMethod),
        order.paymentStatus ? formatStatus(order.paymentStatus) : "-",
        order.status,
        order.totalAmount,
        order.currency,
        order.createdAt,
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
      anchor.download = `orders-${new Date().toISOString().slice(0, 10)}.csv`;

      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);

      URL.revokeObjectURL(url);

      showNotification(
        totalElements > MAX_EXPORT_ROWS
          ? `Exported first ${MAX_EXPORT_ROWS} orders`
          : "Orders CSV exported successfully"
      );
    } catch (err) {
      console.error("Export error:", err);
      showNotification("Unable to export orders", "error");
    } finally {
      setExporting(false);
    }
  };

  const showingFrom = totalElements === 0 ? 0 : (page - 1) * pageSize + 1;
  const showingTo = Math.min(page * pageSize, totalElements);

  /* =====================================================
     UI
  ===================================================== */

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 dark:bg-[#08090b] dark:text-white">
      <div className="mx-auto max-w-[1600px] space-y-6">
        {/* NOTIFICATION */}

        {notification && (
          <div
            className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-medium ${
              notification.type === "success"
                ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                : "border-red-500/20 bg-red-500/10 text-red-600 dark:text-red-400"
            }`}
          >
            {notification.type === "success" ? (
              <CheckCircle2 size={16} />
            ) : (
              <AlertCircle size={16} />
            )}
            {notification.message}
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
              onClick={() => {
                loadOrders();
                loadDashboard();
              }}
              disabled={loading}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 text-xs font-semibold text-gray-600 transition hover:border-orange-500 hover:text-orange-500 disabled:opacity-50 dark:border-white/10 dark:bg-[#0d1017] dark:text-gray-300"
            >
              <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>

            <button
              type="button"
              onClick={handleResetFilters}
              disabled={!hasActiveFilters}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 text-xs font-semibold text-gray-600 transition hover:border-orange-500 hover:text-orange-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/10 dark:bg-[#0d1017] dark:text-gray-300"
            >
              <RotateCcw size={15} />
              Reset Filters
            </button>

            <button
              type="button"
              onClick={handleExport}
              disabled={totalElements === 0 || exporting}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-red-500 px-5 text-xs font-semibold text-white shadow-lg shadow-orange-500/20 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Download size={16} />
              {exporting ? "Exporting..." : "Export CSV"}
            </button>
          </div>
        </div>

        {/* DASHBOARD CARDS */}

        <OrderStatCards dashboard={dashboard} />

        {/* ORDER STATUS OVERVIEW */}

        <div className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-white/10 dark:bg-[#0d1017]">
          <div className="mb-3 flex items-center gap-2">
            <SlidersHorizontal size={16} className="text-orange-500" />
            <h2 className="text-xs font-bold">Order Status Overview</h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {orderStatuses.map((status) => (
              <button
                key={status}
                type="button"
                onClick={() =>
                  handleFilterChange(
                    "status",
                    filters.status === status ? "All" : status
                  )
                }
                className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-[10px] font-semibold transition ${
                  filters.status === status
                    ? "border-orange-500 bg-orange-500/10 text-orange-500"
                    : "border-gray-200 text-gray-600 hover:border-orange-500 dark:border-white/10 dark:text-gray-300"
                }`}
              >
                {formatStatus(status)}
              </button>
            ))}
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
              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search by order number..."
                  className="h-11 w-full rounded-xl border border-gray-200 bg-gray-50 pl-10 pr-10 text-xs text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-orange-500 dark:border-white/10 dark:bg-[#08090b] dark:text-white"
                />

                {searchInput && (
                  <button
                    type="button"
                    onClick={() => setSearchInput("")}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-500"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <FilterSelect
                  label="Order Status"
                  value={filters.status}
                  onChange={(value) => handleFilterChange("status", value)}
                  options={["All", ...orderStatuses]}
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
                      handleFilterChange("fromDate", e.target.value)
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
                      handleFilterChange("toDate", e.target.value)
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
                      handleFilterChange("minAmount", e.target.value)
                    }
                    placeholder="Min amount"
                    className={`h-10 w-full rounded-lg border bg-gray-50 px-3 text-xs text-gray-700 outline-none focus:border-orange-500 dark:bg-[#08090b] dark:text-gray-200 ${
                      amountRangeInvalid
                        ? "border-red-500"
                        : "border-gray-200 dark:border-white/10"
                    }`}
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
                      handleFilterChange("maxAmount", e.target.value)
                    }
                    placeholder="Max amount"
                    className={`h-10 w-full rounded-lg border bg-gray-50 px-3 text-xs text-gray-700 outline-none focus:border-orange-500 dark:bg-[#08090b] dark:text-gray-200 ${
                      amountRangeInvalid
                        ? "border-red-500"
                        : "border-gray-200 dark:border-white/10"
                    }`}
                  />
                </div>

                <div className="flex items-end">
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-gray-200 text-xs font-semibold text-gray-600 transition hover:border-orange-500 hover:text-orange-500 dark:border-white/10 dark:text-gray-300"
                  >
                    <RotateCcw size={14} />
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
                    {formatStatus(status)}
                  </option>
                ))}
              </select>

              <button
                type="button"
                disabled={!bulkStatus || updating}
                onClick={handleBulkStatusUpdate}
                className="h-9 rounded-lg bg-gradient-to-r from-orange-500 to-red-500 px-4 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                {updating ? "Updating..." : "Apply to Selected"}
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
                {totalElements} orders matching your filters
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-orange-500/10 px-3 py-1.5 text-[10px] font-semibold text-orange-500">
                {selectedIds.length} selected
              </span>

              <span className="rounded-full bg-gray-100 px-3 py-1.5 text-[10px] font-semibold text-gray-600 dark:bg-white/10 dark:text-gray-300">
                {totalElements} results
              </span>
            </div>
          </div>

          {error && (
            <div className="m-5 flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-xs text-red-500">
              <AlertCircle size={15} />
              {error}
            </div>
          )}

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
                    <SortableHeader
                      label="Order Number"
                      field="orderNumber"
                      onSort={handleSort}
                    />
                  </th>

                  <th className="px-4 py-4 font-semibold">
                    <SortableHeader
                      label="Customer"
                      field="customerName"
                      onSort={handleSort}
                    />
                  </th>

                  <th className="px-4 py-4 text-center font-semibold">
                    Items
                  </th>

                  <th className="px-4 py-4 font-semibold">Payment</th>

                  <th className="px-4 py-4 font-semibold">
                    <SortableHeader
                      label="Total Amount"
                      field="totalAmount"
                      onSort={handleSort}
                    />
                  </th>

                  <th className="px-4 py-4 font-semibold">
                    <SortableHeader
                      label="Order Status"
                      field="status"
                      onSort={handleSort}
                    />
                  </th>

                  <th className="px-4 py-4 font-semibold">
                    <SortableHeader
                      label="Order Date"
                      field="createdAt"
                      onSort={handleSort}
                    />
                  </th>

                  <th className="px-4 py-4 text-right font-semibold">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100 dark:divide-white/10">
                {loading ? (
                  <tr>
                    <td colSpan={9} className="px-5 py-16 text-center">
                      <RefreshCw
                        size={24}
                        className="mx-auto animate-spin text-orange-500"
                      />

                      <p className="mt-3 text-xs text-gray-500">
                        Loading orders...
                      </p>
                    </td>
                  </tr>
                ) : (
                  orders.map((order) => {
                    const isSelected = selectedIds.includes(order.id);

                    return (
                      <tr
                        key={order.id}
                        className={`transition hover:bg-gray-50 dark:hover:bg-white/[0.02] ${
                          isSelected ? "bg-orange-500/5" : ""
                        }`}
                      >
                        <td className="px-5 py-4">
                          <button
                            type="button"
                            onClick={() => handleSelect(order.id)}
                            aria-label={`Select ${order.orderNumber}`}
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
                            {order.orderNumber}
                          </p>
                        </td>

                        <td className="px-4 py-4">
                          <p className="text-xs font-semibold text-gray-900 dark:text-white">
                            {order.customerName}
                          </p>

                          <p className="mt-1 text-[10px] text-gray-500">
                            {order.customerEmail || "-"}
                          </p>
                        </td>

                        <td className="px-4 py-4 text-center">
                          <span className="inline-flex rounded-lg bg-orange-500/10 px-3 py-1.5 text-xs font-semibold text-orange-500">
                            {order.itemsCount}
                          </span>
                        </td>

                        <td className="px-4 py-4">
                          <div className="space-y-1">
                            <p className="text-xs font-semibold text-gray-800 dark:text-gray-200">
                              {formatPaymentMethod(order.paymentMethod)}
                            </p>

                            <span
                              className={`text-[10px] font-medium ${paymentStatusStyles(
                                order.paymentStatus
                              )}`}
                            >
                              {order.paymentStatus
                                ? formatStatus(order.paymentStatus)
                                : "Not Available"}
                            </span>
                          </div>
                        </td>

                        <td className="px-4 py-4">
                          <p className="text-xs font-bold text-gray-900 dark:text-white">
                            {formatCurrency(order.totalAmount, order.currency)}
                          </p>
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

                            {formatDate(order.createdAt)}
                          </p>
                        </td>

                        <td className="px-4 py-4 text-right">
                          <button
                            type="button"
                            onClick={() => handleViewOrder(order.id)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2 text-[10px] font-semibold text-gray-600 transition hover:border-orange-500 hover:text-orange-500 dark:border-white/10 dark:text-gray-300"
                          >
                            <Eye size={14} />
                            Details
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}

                {!loading && orders.length === 0 && (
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
                        <RotateCcw size={14} />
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
                {showingFrom}-{showingTo}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-gray-800 dark:text-gray-200">
                {totalElements}
              </span>{" "}
              orders
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-2 text-[10px] text-gray-500">
                Rows:
                <select
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setPage(1);
                  }}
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
                  disabled={page <= 1 || loading}
                  onClick={() => setPage((previous) => previous - 1)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 text-gray-600 transition hover:border-orange-500 hover:text-orange-500 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/10 dark:text-gray-300"
                  aria-label="Previous page"
                >
                  <ChevronLeft size={16} />
                </button>

                <span className="px-3 text-xs text-gray-600 dark:text-gray-300">
                  Page {page} of {totalPages}
                </span>

                <button
                  type="button"
                  disabled={page >= totalPages || loading}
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

        {/* ORDER DETAILS LOADING */}

        {detailsLoading && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
            <div className="rounded-xl bg-white p-6 text-center dark:bg-[#0d1017]">
              <RefreshCw
                size={25}
                className="mx-auto animate-spin text-orange-500"
              />

              <p className="mt-3 text-xs text-gray-500">
                Loading order details...
              </p>
            </div>
          </div>
        )}

        <ConfirmOrderModal
          isOpen={showConfirmModal}
          isSubmitting={confirmingOrder}
          onClose={() => {
            if (!confirmingOrder) setShowConfirmModal(false);
          }}
          onConfirm={handleConfirmOrder}
        />

        {/* ORDER DETAILS MODAL */}

        {selectedOrder && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
            onClick={() => setSelectedOrder(null)}
          >
            <div
              className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-gray-200 bg-white shadow-2xl dark:border-white/10 dark:bg-[#0d1017]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-white px-5 py-4 dark:border-white/10 dark:bg-[#0d1017]">
                <div>
                  <h2 className="text-base font-bold">Order Details</h2>

                  <p className="mt-1 text-[10px] text-gray-500">
                    {selectedOrder.orderNumber}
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
                {/* TOTAL */}

                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-orange-500/20 bg-orange-500/5 p-4">
                  <div>
                    <p className="text-[10px] text-gray-500">Order Total</p>

                    <h3 className="mt-1 text-2xl font-bold">
                      {formatCurrency(
                        selectedOrder.totalAmount,
                        selectedOrder.currency
                      )}
                    </h3>
                  </div>

                  <StatusBadge status={selectedOrder.status} />
                </div>

                {/* ORDER INFORMATION */}

                <div className="rounded-xl border border-gray-200 p-4 dark:border-white/10">
                  <h3 className="mb-4 flex items-center gap-2 text-xs font-bold">
                    <ShoppingBag size={15} className="text-orange-500" />
                    Order Information
                  </h3>

                  <div className="grid grid-cols-2 gap-4">
                    <InfoItem
                      label="Order Number"
                      value={selectedOrder.orderNumber}
                    />

                    <InfoItem
                      label="Order Date"
                      value={formatDate(selectedOrder.createdAt)}
                    />

                    <InfoItem
                      label="Last Updated"
                      value={formatDate(selectedOrder.updatedAt)}
                    />

                    <InfoItem
                      label="Order Status"
                      value={formatStatus(selectedOrder.status)}
                    />

                    <InfoItem
                      label="Payment Method"
                      value={formatPaymentMethod(selectedOrder.paymentMethod)}
                    />

                    <InfoItem
                      label="Payment Status"
                      value={
                        selectedOrder.paymentStatus
                          ? formatStatus(selectedOrder.paymentStatus)
                          : "-"
                      }
                    />
                  </div>
                </div>

                {/* CUSTOMER INFORMATION */}

                <div className="rounded-xl border border-gray-200 p-4 dark:border-white/10">
                  <h3 className="mb-4 flex items-center gap-2 text-xs font-bold">
                    <ShoppingBag size={15} className="text-orange-500" />
                    Customer Information
                  </h3>

                  <div className="grid grid-cols-2 gap-4">
                    <InfoItem
                      label="Customer"
                      value={selectedOrder.customerName}
                    />

                    <InfoItem
                      label="Email"
                      value={selectedOrder.customerEmail || "-"}
                    />

                    <InfoItem
                      label="Customer ID"
                      value={selectedOrder.customerId}
                    />
                  </div>
                </div>

                {/* PRODUCTS */}

                <div className="rounded-xl border border-gray-200 p-4 dark:border-white/10">
                  <h3 className="mb-4 text-xs font-bold">Ordered Products</h3>

                  <div className="space-y-3">
                    {selectedOrder.items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-3 border-b border-gray-100 pb-3 last:border-0 dark:border-white/10"
                      >
                        <div className="flex items-center gap-2">
                          <div className="rounded-lg bg-orange-500/10 p-2 text-orange-500">
                            <Package size={15} />
                          </div>

                          <div>
                            <p className="text-xs font-medium">
                              {item.productName}
                            </p>

                            <p className="mt-1 text-[10px] text-gray-500">
                              SKU: {item.productSku || "-"}
                            </p>

                            <p className="mt-1 text-[10px] text-gray-500">
                              Quantity: {item.quantity}
                            </p>
                          </div>
                        </div>

                        <div className="text-right">
                          <p className="text-xs font-semibold">
                            {formatCurrency(
                              item.totalPrice,
                              selectedOrder.currency
                            )}
                          </p>

                          <p className="mt-1 text-[10px] text-gray-500">
                            {formatCurrency(
                              item.unitPrice,
                              selectedOrder.currency
                            )}{" "}
                            each
                          </p>
                        </div>
                      </div>
                    ))}

                    {selectedOrder.items.length === 0 && (
                      <p className="text-xs text-gray-500">
                        No products found for this order.
                      </p>
                    )}
                  </div>
                </div>

                {/* PRICE SUMMARY */}

                <div className="rounded-xl border border-gray-200 p-4 dark:border-white/10">
                  <h3 className="mb-4 flex items-center gap-2 text-xs font-bold">
                    <IndianRupee size={15} className="text-orange-500" />
                    Price Summary
                  </h3>

                  <div className="space-y-3 text-xs">
                    <div className="flex justify-between text-gray-500">
                      <span>Subtotal</span>
                      <span>
                        {formatCurrency(
                          selectedOrder.subtotal,
                          selectedOrder.currency
                        )}
                      </span>
                    </div>

                    <div className="flex justify-between text-gray-500">
                      <span>Discount</span>
                      <span>
                        -
                        {formatCurrency(
                          selectedOrder.discountAmount,
                          selectedOrder.currency
                        )}
                      </span>
                    </div>

                    <div className="flex justify-between text-gray-500">
                      <span>Shipping</span>
                      <span>
                        {formatCurrency(
                          selectedOrder.shippingAmount,
                          selectedOrder.currency
                        )}
                      </span>
                    </div>

                    <div className="flex justify-between text-gray-500">
                      <span>Tax</span>
                      <span>
                        {formatCurrency(
                          selectedOrder.taxAmount,
                          selectedOrder.currency
                        )}
                      </span>
                    </div>

                    <div className="flex justify-between border-t border-gray-200 pt-3 font-bold text-gray-900 dark:border-white/10 dark:text-white">
                      <span>Total</span>
                      <span>
                        {formatCurrency(
                          selectedOrder.totalAmount,
                          selectedOrder.currency
                        )}
                      </span>
                    </div>
                  </div>
                </div>

                {/* ORDER CONFIRMATION */}
                <div className="rounded-xl border border-gray-200 p-4 dark:border-white/10">
                  <h3 className="mb-3 text-xs font-bold">Order Confirmation</h3>
                  {selectedOrder.status === "PENDING" ? (
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <p className="text-xs text-gray-500">Add courier and estimated delivery details to confirm this order.</p>
                      <button
                        type="button"
                        onClick={() => setShowConfirmModal(true)}
                        className="rounded-lg bg-gradient-to-r from-orange-500 to-red-500 px-4 py-2 text-[10px] font-semibold text-white transition hover:opacity-90"
                      >
                        Confirm Order
                      </button>
                    </div>
                  ) : (
                    <p className="text-xs text-gray-500">Current order status: <span className="font-semibold text-gray-800 dark:text-gray-200">{formatStatus(selectedOrder.status)}</span></p>
                  )}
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
                  to={`/admin/order-details?id=${encodeURIComponent(
                    selectedOrder.id
                  )}`}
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