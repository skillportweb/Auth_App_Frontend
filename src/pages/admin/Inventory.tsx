import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  Filter,
  Package,
  AlertTriangle,
  XCircle,
  IndianRupee,
  Eye,
  PackagePlus,
  Edit,
  ChevronDown,
  RefreshCw,
  History,
  X,
  Loader2,
  ArrowDownToLine,
  ArrowUpFromLine,
  RotateCcw,
  Settings2,
} from "lucide-react";
import toast from "react-hot-toast";

import type {
  InventoryData,
  InventoryDashboardData,
  InventoryTransactionData,
  StockUpdateRequest,
  LowStockAlertRequest,
  StockReservationRequest,
  StockTransactionType,
} from "@/model/inventoryData";

import {
  getAllInventory,
  getInventoryById,
  updateStock,
  updateLowStockAlert,
  reserveStock,
  releaseReservedStock,
  getLowStockInventory,
  getOutOfStockInventory,
  getInventoryDashboard,
  getAllInventoryTransactions,
  getTransactionsByProductId,
} from "@/services/Admin/InventoryService";

/* =========================================================
   TYPES
========================================================= */

type StockStatus = "In Stock" | "Low Stock" | "Out of Stock";

type InventoryFilter =
  | "All"
  | "Low Stock"
  | "Out of Stock";

type ModalType =
  | "view"
  | "stock"
  | "alert"
  | "transactions"
  | "reserve"
  | "release"
  | null;

/* =========================================================
   HELPERS
========================================================= */

const getStockStatus = (
  stock: number,
  lowStockAlert: number
): StockStatus => {
  if (stock <= 0) return "Out of Stock";

  if (stock <= lowStockAlert) return "Low Stock";

  return "In Stock";
};

const getStatusStyle = (status: StockStatus) => {
  switch (status) {
    case "In Stock":
      return "border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400";

    case "Low Stock":
      return "border-yellow-500/20 bg-yellow-500/10 text-yellow-600 dark:text-yellow-400";

    case "Out of Stock":
      return "border-red-500/20 bg-red-500/10 text-red-600 dark:text-red-400";

    default:
      return "";
  }
};

const formatDate = (date?: string | null) => {
  if (!date) return "-";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return date;

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatCurrency = (value?: number | null) => {
  return `₹${Number(value ?? 0).toLocaleString("en-IN")}`;
};

/* =========================================================
   COMPONENT
========================================================= */

export default function Inventory() {
  /* =========================================================
     STATES
  ========================================================= */

  const [inventory, setInventory] = useState<InventoryData[]>([]);

  const [dashboard, setDashboard] =
    useState<InventoryDashboardData | null>(null);

  const [transactions, setTransactions] = useState<
    InventoryTransactionData[]
  >([]);

  const [selectedInventory, setSelectedInventory] =
    useState<InventoryData | null>(null);

  const [selectedTransactions, setSelectedTransactions] =
    useState<InventoryTransactionData[]>([]);

  const [search, setSearch] = useState("");

  const [categoryFilter, setCategoryFilter] = useState("All");

  const [statusFilter, setStatusFilter] =
    useState<InventoryFilter>("All");

  const [showFilter, setShowFilter] = useState(false);

  const [modal, setModal] = useState<ModalType>(null);

  const [loading, setLoading] = useState(true);

  const [actionLoading, setActionLoading] = useState(false);

  const [modalLoading, setModalLoading] = useState(false);

  /* =========================================================
     STOCK FORM
  ========================================================= */

  const [stockForm, setStockForm] = useState<{
    transactionType: StockTransactionType;
    quantity: string;
    reason: string;
  }>({
    transactionType: "STOCK_IN",
    quantity: "",
    reason: "",
  });

  /* =========================================================
     ALERT FORM
  ========================================================= */

  const [alertValue, setAlertValue] = useState("");

  /* =========================================================
     RESERVED STOCK FORM
  ========================================================= */

  const [reservationQuantity, setReservationQuantity] = useState("");

  /* =========================================================
     GET ALL INVENTORY
  ========================================================= */

  const fetchInventory = useCallback(async () => {
    try {
      setLoading(true);

      const response = await getAllInventory();

      setInventory(response ?? []);
    } catch (error: any) {
      console.error("Get inventory error:", error);

      toast.error(
        error?.response?.data?.message ||
          "Failed to load inventory"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  /* =========================================================
     GET DASHBOARD
  ========================================================= */

  const fetchDashboard = useCallback(async () => {
    try {
      const response = await getInventoryDashboard();

      setDashboard(response);
    } catch (error: any) {
      console.error("Inventory dashboard error:", error);

      toast.error(
        error?.response?.data?.message ||
          "Failed to load inventory dashboard"
      );
    }
  }, []);

  /* =========================================================
     INITIAL API CALLS
  ========================================================= */

  const fetchInitialData = useCallback(async () => {
    await Promise.allSettled([
      fetchInventory(),
      fetchDashboard(),
    ]);
  }, [fetchInventory, fetchDashboard]);

  useEffect(() => {
    fetchInitialData();
  }, [fetchInitialData]);

  /* =========================================================
     REFRESH INVENTORY + DASHBOARD
  ========================================================= */

  const refreshInventory = async () => {
    await Promise.allSettled([
      fetchInventory(),
      fetchDashboard(),
    ]);
  };

  /* =========================================================
     CATEGORIES
  ========================================================= */

  const categories = useMemo(() => {
    const categoryNames = inventory
      .map((item) => item.categoryName)
      .filter(
        (category): category is string =>
          Boolean(category)
      );

    return ["All", ...new Set(categoryNames)];
  }, [inventory]);

  /* =========================================================
     FILTER INVENTORY
  ========================================================= */

  const filteredInventory = useMemo(() => {
    return inventory.filter((item) => {
      const searchValue = search.toLowerCase().trim();

      const status = getStockStatus(
        item.stockQuantity,
        item.lowStockAlert
      );

      const matchesSearch =
        (item.productName ?? "")
          .toLowerCase()
          .includes(searchValue) ||
        (item.sku ?? "")
          .toLowerCase()
          .includes(searchValue) ||
        (item.categoryName ?? "")
          .toLowerCase()
          .includes(searchValue);

      const matchesCategory =
        categoryFilter === "All" ||
        item.categoryName === categoryFilter;

      const matchesStatus =
        statusFilter === "All" ||
        status === statusFilter;

      return (
        matchesSearch &&
        matchesCategory &&
        matchesStatus
      );
    });
  }, [inventory, search, categoryFilter, statusFilter]);

  /* =========================================================
     DASHBOARD STATS
  ========================================================= */

  const totalProducts =
    dashboard?.totalProducts ?? inventory.length;

  const inStockProducts = inventory.filter(
    (item) =>
      getStockStatus(
        item.stockQuantity,
        item.lowStockAlert
      ) === "In Stock"
  ).length;

  const lowStockProducts =
    dashboard?.lowStockProducts ??
    inventory.filter(
      (item) =>
        getStockStatus(
          item.stockQuantity,
          item.lowStockAlert
        ) === "Low Stock"
    ).length;

  const outOfStockProducts =
    dashboard?.outOfStockProducts ??
    inventory.filter(
      (item) =>
        getStockStatus(
          item.stockQuantity,
          item.lowStockAlert
        ) === "Out of Stock"
    ).length;

  const totalStockValue = inventory.reduce(
    (total, item) =>
      total +
      Number(
        item.stockValue ??
          item.stockQuantity * item.price
      ),
    0
  );

  const stats = [
    {
      title: "Total Products",
      value: totalProducts,
      subtitle: "Products in inventory",
      icon: Package,
      color: "text-orange-500 bg-orange-500/10",
    },
    {
      title: "In Stock",
      value: inStockProducts,
      subtitle: "Healthy stock levels",
      icon: Package,
      color: "text-emerald-500 bg-emerald-500/10",
    },
    {
      title: "Low Stock",
      value: lowStockProducts,
      subtitle: "Needs restocking",
      icon: AlertTriangle,
      color: "text-yellow-500 bg-yellow-500/10",
    },
    {
      title: "Out of Stock",
      value: outOfStockProducts,
      subtitle: "Currently unavailable",
      icon: XCircle,
      color: "text-red-500 bg-red-500/10",
    },
    {
      title: "Stock Value",
      value: formatCurrency(totalStockValue),
      subtitle: "Current inventory value",
      icon: IndianRupee,
      color: "text-blue-500 bg-blue-500/10",
    },
  ];

  /* =========================================================
     LOW STOCK API
  ========================================================= */

  const handleLowStock = async () => {
    try {
      setLoading(true);

      const response = await getLowStockInventory();

      setInventory(response ?? []);

      setCategoryFilter("All");
      setStatusFilter("Low Stock");

      toast.success("Low stock inventory loaded");
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ||
          "Failed to fetch low stock inventory"
      );
    } finally {
      setLoading(false);
    }
  };

  /* =========================================================
     OUT OF STOCK API
  ========================================================= */

  const handleOutOfStock = async () => {
    try {
      setLoading(true);

      const response = await getOutOfStockInventory();

      setInventory(response ?? []);

      setCategoryFilter("All");
      setStatusFilter("Out of Stock");

      toast.success("Out of stock inventory loaded");
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ||
          "Failed to fetch out of stock inventory"
      );
    } finally {
      setLoading(false);
    }
  };

  /* =========================================================
     VIEW INVENTORY DETAILS API
  ========================================================= */

  const handleViewInventory = async (item: InventoryData) => {
    try {
      setModalLoading(true);
      setSelectedInventory(item);
      setModal("view");

      const response = await getInventoryById(item.id);

      setSelectedInventory(response);
    } catch (error: any) {
      console.error("Get inventory details error:", error);

      toast.error(
        error?.response?.data?.message ||
          "Failed to fetch inventory details"
      );
    } finally {
      setModalLoading(false);
    }
  };

  /* =========================================================
     OPEN STOCK MODAL
  ========================================================= */

  const openStockModal = (item: InventoryData) => {
    setSelectedInventory(item);

    setStockForm({
      transactionType: "STOCK_IN",
      quantity: "",
      reason: "",
    });

    setModal("stock");
  };

  /* =========================================================
     UPDATE STOCK API
  ========================================================= */

  const handleUpdateStock = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!selectedInventory) return;

    const quantity = Number(stockForm.quantity);

    if (!Number.isInteger(quantity) || quantity <= 0) {
      toast.error("Please enter a valid quantity");
      return;
    }

    const request: StockUpdateRequest = {
      productId: selectedInventory.productId,
      transactionType: stockForm.transactionType,
      quantity,
      reason: stockForm.reason.trim(),
    };

    try {
      setActionLoading(true);

      await updateStock(request);

      toast.success("Stock updated successfully");

      setModal(null);
      setSelectedInventory(null);

      await refreshInventory();
    } catch (error: any) {
      console.error("Update stock error:", error);

      toast.error(
        error?.response?.data?.message ||
          "Failed to update stock"
      );
    } finally {
      setActionLoading(false);
    }
  };

  /* =========================================================
     OPEN LOW STOCK ALERT MODAL
  ========================================================= */

  const openAlertModal = (item: InventoryData) => {
    setSelectedInventory(item);
    setAlertValue(String(item.lowStockAlert));
    setModal("alert");
  };

  /* =========================================================
     UPDATE LOW STOCK ALERT API
  ========================================================= */

  const handleUpdateAlert = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!selectedInventory) return;

    const lowStockAlert = Number(alertValue);

    if (
      !Number.isInteger(lowStockAlert) ||
      lowStockAlert < 0
    ) {
      toast.error("Please enter a valid alert quantity");
      return;
    }

    const request: LowStockAlertRequest = {
      productId: selectedInventory.productId,
      lowStockAlert,
    };

    try {
      setActionLoading(true);

      await updateLowStockAlert(request);

      toast.success("Low stock alert updated successfully");

      setModal(null);
      setSelectedInventory(null);

      await refreshInventory();
    } catch (error: any) {
      console.error("Update alert error:", error);

      toast.error(
        error?.response?.data?.message ||
          "Failed to update low stock alert"
      );
    } finally {
      setActionLoading(false);
    }
  };

  /* =========================================================
     RESERVE / RELEASE STOCK
  ========================================================= */

  const openReservationModal = (
    item: InventoryData,
    type: "reserve" | "release"
  ) => {
    setSelectedInventory(item);
    setReservationQuantity("");
    setModal(type);
  };

  const handleReservation = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!selectedInventory) return;

    const quantity = Number(reservationQuantity);

    const reservedQuantity = Number(
      selectedInventory.reservedQuantity ?? 0
    );

    const availableQuantity = Number(
      selectedInventory.availableQuantity ??
        selectedInventory.stockQuantity - reservedQuantity
    );

    if (!Number.isInteger(quantity) || quantity <= 0) {
      toast.error("Please enter a valid quantity");
      return;
    }

    if (modal === "reserve" && quantity > availableQuantity) {
      toast.error(
        "Reservation quantity cannot exceed available stock"
      );
      return;
    }

    if (modal === "release" && quantity > reservedQuantity) {
      toast.error(
        "Release quantity cannot exceed reserved stock"
      );
      return;
    }

    const request: StockReservationRequest = {
      productId: selectedInventory.productId,
      quantity,
    };

    try {
      setActionLoading(true);

      if (modal === "reserve") {
        await reserveStock(request);
        toast.success("Stock reserved successfully");
      } else if (modal === "release") {
        await releaseReservedStock(request);
        toast.success("Reserved stock released successfully");
      }

      setModal(null);
      setSelectedInventory(null);
      setReservationQuantity("");

      await refreshInventory();
    } catch (error: any) {
      console.error("Reserve/release stock error:", error);

      toast.error(
        error?.response?.data?.message ||
          (modal === "reserve"
            ? "Failed to reserve stock"
            : "Failed to release reserved stock")
      );
    } finally {
      setActionLoading(false);
    }
  };

  /* =========================================================
     GET ALL TRANSACTIONS API
  ========================================================= */

  const handleAllTransactions = async () => {
    try {
      setModalLoading(true);
      setModal("transactions");
      setSelectedTransactions([]);

      const response = await getAllInventoryTransactions();

      setTransactions(response ?? []);
      setSelectedTransactions(response ?? []);
    } catch (error: any) {
      console.error("Get transactions error:", error);

      toast.error(
        error?.response?.data?.message ||
          "Failed to fetch transactions"
      );
    } finally {
      setModalLoading(false);
    }
  };

  /* =========================================================
     GET PRODUCT TRANSACTIONS API
  ========================================================= */

  const handleProductTransactions = async (
    item: InventoryData
  ) => {
    try {
      setSelectedInventory(item);
      setSelectedTransactions([]);
      setModalLoading(true);
      setModal("transactions");

      const response = await getTransactionsByProductId(
        item.productId
      );

      setSelectedTransactions(response ?? []);
    } catch (error: any) {
      console.error("Product transactions error:", error);

      toast.error(
        error?.response?.data?.message ||
          "Failed to fetch product transactions"
      );
    } finally {
      setModalLoading(false);
    }
  };

  /* =========================================================
     CLOSE MODAL
  ========================================================= */

  const closeModal = () => {
    if (actionLoading) return;

    setModal(null);
    setSelectedInventory(null);
    setSelectedTransactions([]);
    setReservationQuantity("");
  };

  /* =========================================================
     CLEAR FILTERS
  ========================================================= */

  const clearFilters = () => {
    setSearch("");
    setCategoryFilter("All");
    setStatusFilter("All");
    setShowFilter(false);

    fetchInventory();
  };

  /* =========================================================
     TRANSACTION STYLE
  ========================================================= */

  const getTransactionStyle = (
    type: StockTransactionType
  ) => {
    switch (type) {
      case "STOCK_IN":
        return "bg-emerald-500/10 text-emerald-500";

      case "STOCK_OUT":
        return "bg-red-500/10 text-red-500";

      case "RETURN":
        return "bg-blue-500/10 text-blue-500";

      case "ADJUSTMENT":
        return "bg-orange-500/10 text-orange-500";

      default:
        return "bg-gray-500/10 text-gray-500";
    }
  };

  /* =========================================================
     RETURN
  ========================================================= */

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 dark:bg-[#08090b] dark:text-white">
      <div className="mx-auto max-w-[1600px]">

        {/* =================================================
            HEADER
        ================================================= */}

        <div className="mb-7 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-500/10 text-orange-500">
                <Package size={19} />
              </div>

              <span className="text-[12px] font-semibold text-orange-500">
                Store Management
              </span>
            </div>

            <h1 className="text-[28px] font-bold tracking-tight sm:text-[34px]">
              Inventory
            </h1>

            <p className="mt-2 text-[12px] text-gray-500 dark:text-gray-400">
              Manage product stock and inventory levels.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleAllTransactions}
              className="flex h-11 items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 text-[12px] font-medium text-gray-700 hover:border-orange-400 hover:text-orange-500 dark:border-white/10 dark:bg-[#0d1017] dark:text-gray-300"
            >
              <History size={16} />
              Transactions
            </button>

            <button
              type="button"
              onClick={refreshInventory}
              disabled={loading}
              className="flex h-11 items-center gap-2 rounded-xl bg-orange-500 px-4 text-[12px] font-semibold text-white transition hover:bg-orange-600 disabled:opacity-60"
            >
              <RefreshCw
                size={15}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>
        </div>

        {/* =================================================
            STATS
        ================================================= */}

        <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {stats.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="min-w-0 rounded-2xl border border-gray-200 bg-white p-5 dark:border-white/10 dark:bg-[#0d1017]"
              >
                <div className="flex min-w-0 items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-[12px] text-gray-500 dark:text-gray-400">
                      {item.title}
                    </p>

                    <h2
                      className={`mt-2 whitespace-nowrap font-bold leading-tight ${
                        item.title === "Stock Value"
                          ? "text-[18px] sm:text-[20px]"
                          : "text-[22px]"
                      }`}
                    >
                      {item.value}
                    </h2>

                    <p className="mt-1 text-[10px] text-gray-500">
                      {item.subtitle}
                    </p>
                  </div>

                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${item.color}`}
                  >
                    <Icon size={22} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* =================================================
            QUICK STOCK FILTERS
        ================================================= */}

        <div className="mb-5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={refreshInventory}
            className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-[11px] font-medium text-gray-600 hover:border-orange-400 hover:text-orange-500 dark:border-white/10 dark:bg-[#0d1017] dark:text-gray-300"
          >
            All Inventory
          </button>

          <button
            type="button"
            onClick={handleLowStock}
            className="rounded-lg border border-yellow-500/20 bg-yellow-500/10 px-4 py-2 text-[11px] font-medium text-yellow-600 dark:text-yellow-400"
          >
            <AlertTriangle size={13} className="mr-1 inline" />
            Low Stock
          </button>

          <button
            type="button"
            onClick={handleOutOfStock}
            className="rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-2 text-[11px] font-medium text-red-600 dark:text-red-400"
          >
            <XCircle size={13} className="mr-1 inline" />
            Out of Stock
          </button>
        </div>

        {/* =================================================
            SEARCH / FILTER
        ================================================= */}

        <div className="mb-7 rounded-2xl border border-gray-200 bg-white p-4 dark:border-white/10 dark:bg-[#0d1017]">
          <div className="flex flex-col gap-3 xl:flex-row">

            {/* SEARCH */}

            <div className="relative flex-1">
              <Search
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search product, SKU, category..."
                className="h-12 w-full rounded-xl border border-gray-200 bg-gray-50 pl-11 pr-4 text-[12px] text-gray-900 outline-none placeholder:text-gray-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10 dark:border-white/10 dark:bg-white/[0.03] dark:text-white"
              />
            </div>

            {/* FILTER */}

            <div className="relative">
              <button
                type="button"
                onClick={() => setShowFilter((prev) => !prev)}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-5 text-[12px] font-medium text-gray-700 hover:border-orange-300 hover:text-orange-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-gray-300 xl:w-auto"
              >
                <Filter size={17} />
                Filter
                <ChevronDown size={15} />
              </button>

              {showFilter && (
                <div className="absolute right-0 top-14 z-50 w-60 rounded-xl border border-gray-200 bg-white p-3 shadow-xl dark:border-white/10 dark:bg-[#11151d]">

                  <p className="mb-2 px-2 text-[10px] font-semibold uppercase tracking-wide text-gray-400">
                    Category
                  </p>

                  <div className="space-y-1">
                    {categories.map((category) => (
                      <button
                        key={category}
                        type="button"
                        onClick={() => setCategoryFilter(category)}
                        className={`w-full rounded-lg px-3 py-2 text-left text-[12px] transition-colors ${
                          categoryFilter === category
                            ? "bg-orange-500/10 text-orange-500"
                            : "text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-white/5"
                        }`}
                      >
                        {category}
                      </button>
                    ))}
                  </div>

                  <div className="mt-3 border-t border-gray-200 pt-3 dark:border-white/10">
                    <p className="mb-2 px-2 text-[10px] font-semibold uppercase tracking-wide text-gray-400">
                      Stock Status
                    </p>

                    <div className="space-y-1">
                      {[
                        "All",
                        "In Stock",
                        "Low Stock",
                        "Out of Stock",
                      ].map((status) => (
                        <button
                          key={status}
                          type="button"
                          onClick={() =>
                            setStatusFilter(status as InventoryFilter | "In Stock")
                          }
                          className={`w-full rounded-lg px-3 py-2 text-left text-[12px] transition-colors ${
                            statusFilter === status
                              ? "bg-orange-500/10 text-orange-500"
                              : "text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-white/5"
                          }`}
                        >
                          {status}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={clearFilters}
                    className="mt-3 w-full rounded-lg border border-gray-200 px-3 py-2 text-[12px] font-medium text-gray-600 hover:border-orange-300 hover:text-orange-500 dark:border-white/10 dark:text-gray-300"
                  >
                    Clear Filters
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2 text-[10px] text-gray-500 dark:text-gray-400">
            <span>Category:</span>

            <span className="rounded-full bg-orange-500/10 px-3 py-1 font-medium text-orange-500">
              {categoryFilter}
            </span>

            <span className="rounded-full bg-purple-500/10 px-3 py-1 font-medium text-purple-500">
              Status: {statusFilter}
            </span>

            <span>• {filteredInventory.length} products</span>
          </div>
        </div>

        {/* =================================================
            INVENTORY TABLE
        ================================================= */}

        <div className="rounded-2xl border border-gray-200 bg-white dark:border-white/10 dark:bg-[#0d1017]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1500px] border-collapse">

              <thead>
                <tr className="border-b border-gray-200 bg-gray-50 dark:border-white/10 dark:bg-white/[0.025]">
                  {[
                    "Product",
                    "SKU",
                    "Category",
                    "Stock",
                    "Reserved",
                    "Available",
                    "Alert At",
                    "Status",
                    "Price",
                    "Stock Value",
                    "Last Updated",
                    "Actions",
                  ].map((heading) => (
                    <th
                      key={heading}
                      className="whitespace-nowrap px-5 py-4 text-left text-[10px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={12} className="px-5 py-16 text-center">
                      <Loader2
                        size={28}
                        className="mx-auto animate-spin text-orange-500"
                      />
                      <p className="mt-3 text-[12px] text-gray-500">
                        Loading inventory...
                      </p>
                    </td>
                  </tr>
                ) : filteredInventory.length > 0 ? (
                  filteredInventory.map((item) => {
                    const status = getStockStatus(
                      item.stockQuantity,
                      item.lowStockAlert
                    );

                    const stockValue = Number(
                      item.stockValue ??
                        item.stockQuantity * item.price
                    );

                    return (
                      <tr
                        key={item.id}
                        className="border-b border-gray-100 transition-colors last:border-b-0 hover:bg-orange-50/50 dark:border-white/5 dark:hover:bg-orange-500/[0.03]"
                      >
                        {/* PRODUCT */}

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3 whitespace-nowrap">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-500/10 text-orange-500">
                              <Package size={18} />
                            </div>

                            <div className="min-w-0">
                              <h3 className="whitespace-nowrap text-[12px] font-semibold">
                                {item.productName}
                              </h3>

                              <p className="mt-0.5 whitespace-nowrap text-[10px] text-gray-500">
                                {item.productId}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* SKU */}

                        <td className="px-5 py-4">
                          <span className="inline-flex whitespace-nowrap rounded-lg bg-gray-100 px-2.5 py-1 text-[10px] font-medium text-gray-600 dark:bg-white/5 dark:text-gray-300">
                            {item.sku}
                          </span>
                        </td>

                        {/* CATEGORY */}

                        <td className="px-5 py-4">
                          <span className="inline-flex whitespace-nowrap rounded-full bg-orange-500/10 px-3 py-1 text-[10px] font-medium text-orange-500">
                            {item.categoryName || "-"}
                          </span>
                        </td>

                        {/* STOCK */}

                        <td className="px-5 py-4">
                          <p className="whitespace-nowrap text-[12px] font-bold">
                            {item.stockQuantity}
                          </p>

                          <p className="whitespace-nowrap text-[10px] text-gray-500">
                            units
                          </p>
                        </td>

                        {/* RESERVED */}

                        <td className="px-5 py-4">
                          <p className="whitespace-nowrap text-[12px] font-semibold">
                            {item.reservedQuantity ?? 0}
                          </p>
                        </td>

                        {/* AVAILABLE */}

                        <td className="px-5 py-4">
                          <p className="whitespace-nowrap text-[12px] font-semibold">
                            {item.availableQuantity ??
                              item.stockQuantity -
                                (item.reservedQuantity ?? 0)}
                          </p>
                        </td>

                        {/* ALERT */}

                        <td className="px-5 py-4">
                          <p className="whitespace-nowrap text-[12px] font-semibold">
                            {item.lowStockAlert}
                          </p>

                          <p className="whitespace-nowrap text-[10px] text-gray-500">
                            alert level
                          </p>
                        </td>

                        {/* STATUS */}

                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-1 text-[9px] font-semibold ${getStatusStyle(
                              status
                            )}`}
                          >
                            {status === "In Stock" && (
                              <Package size={12} />
                            )}

                            {status === "Low Stock" && (
                              <AlertTriangle size={12} />
                            )}

                            {status === "Out of Stock" && (
                              <XCircle size={12} />
                            )}

                            {status}
                          </span>
                        </td>

                        {/* PRICE */}

                        <td className="px-5 py-4">
                          <p className="whitespace-nowrap text-[12px] font-semibold">
                            {formatCurrency(item.price)}
                          </p>
                        </td>

                        {/* STOCK VALUE */}

                        <td className="px-5 py-4">
                          <p className="whitespace-nowrap text-[12px] font-semibold">
                            {formatCurrency(stockValue)}
                          </p>
                        </td>

                        {/* LAST UPDATED */}

                        <td className="px-5 py-4">
                          <p className="whitespace-nowrap text-[11px] text-gray-600 dark:text-gray-300">
                            {formatDate(item.updatedAt)}
                          </p>
                        </td>

                        {/* ACTIONS */}

                        <td className="px-5 py-4">
                          <div className="flex items-center justify-end gap-2 whitespace-nowrap">

                            <button
                              type="button"
                              title="View Inventory"
                              onClick={() =>
                                handleViewInventory(item)
                              }
                              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition-colors hover:border-orange-300 hover:text-orange-500 dark:border-white/10 dark:text-gray-400"
                            >
                              <Eye size={16} />
                            </button>

                            <button
                              type="button"
                              title="Update Stock"
                              onClick={() => openStockModal(item)}
                              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-500 transition-colors hover:bg-emerald-500 hover:text-white"
                            >
                              <PackagePlus size={16} />
                            </button>

                            {/* RESERVE STOCK */}

                            <button
                              type="button"
                              title="Reserve Stock"
                              onClick={() =>
                                openReservationModal(item, "reserve")
                              }
                              disabled={
                                Number(item.availableQuantity ??
                                  item.stockQuantity -
                                    (item.reservedQuantity ?? 0)) <= 0
                              }
                              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-500/10 text-blue-500 transition-colors hover:bg-blue-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              <ArrowDownToLine size={16} />
                            </button>

                            {/* RELEASE RESERVED STOCK */}

                            <button
                              type="button"
                              title="Release Reserved Stock"
                              onClick={() =>
                                openReservationModal(item, "release")
                              }
                              disabled={
                                Number(item.reservedQuantity ?? 0) <= 0
                              }
                              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-purple-500/10 text-purple-500 transition-colors hover:bg-purple-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              <ArrowUpFromLine size={16} />
                            </button>

                            <button
                              type="button"
                              title="Edit Low Stock Alert"
                              onClick={() => openAlertModal(item)}
                              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-orange-500/10 text-orange-500 transition-colors hover:bg-orange-500 hover:text-white"
                            >
                              <Edit size={16} />
                            </button>

                            <button
                              type="button"
                              title="Transaction History"
                              onClick={() =>
                                handleProductTransactions(item)
                              }
                              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-500/10 text-blue-500 transition-colors hover:bg-blue-500 hover:text-white"
                            >
                              <History size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td
                      colSpan={12}
                      className="px-5 py-16 text-center"
                    >
                      <Package
                        size={30}
                        className="mx-auto text-orange-500"
                      />

                      <h3 className="mt-5 text-[16px] font-bold">
                        No inventory found
                      </h3>

                      <p className="mt-2 text-[12px] text-gray-500">
                        Try changing your search or filters.
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* FOOTER */}

          <div className="border-t border-gray-200 px-5 py-4 text-[12px] text-gray-500 dark:border-white/10">
            Showing {filteredInventory.length} of{" "}
            {inventory.length} products
          </div>
        </div>
      </div>

      {/* =====================================================
          MODALS
      ===================================================== */}

      {modal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-gray-200 bg-white shadow-2xl dark:border-white/10 dark:bg-[#0d1017]">

            {/* MODAL HEADER */}

            <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4 dark:border-white/10">
              <div>
                <h2 className="text-[16px] font-bold">
                  {modal === "view" && "Inventory Details"}
                  {modal === "stock" && "Update Stock"}
                  {modal === "alert" && "Update Low Stock Alert"}
                  {modal === "reserve" && "Reserve Stock"}
                  {modal === "release" && "Release Reserved Stock"}
                  {modal === "transactions" && "Stock Transactions"}
                </h2>

                <p className="mt-1 text-[11px] text-gray-500">
                  {selectedInventory?.productName ??
                    "Manage inventory"}
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={actionLoading}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 hover:text-red-500 dark:hover:bg-white/5"
              >
                <X size={18} />
              </button>
            </div>

            {/* =================================================
                VIEW MODAL
            ================================================= */}

            {modal === "view" && (
              <div className="p-5">
                {modalLoading ? (
                  <div className="py-10 text-center">
                    <Loader2 className="mx-auto animate-spin text-orange-500" />
                    <p className="mt-3 text-[12px] text-gray-500">
                      Loading inventory details...
                    </p>
                  </div>
                ) : selectedInventory ? (
                  <>
                    <div className="mb-5 flex items-center gap-3 rounded-xl bg-orange-500/5 p-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-500/10 text-orange-500">
                        <Package size={22} />
                      </div>

                      <div>
                        <h3 className="text-[14px] font-bold">
                          {selectedInventory.productName}
                        </h3>

                        <p className="mt-1 text-[11px] text-gray-500">
                          SKU: {selectedInventory.sku}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      {[
                        {
                          label: "Stock Quantity",
                          value: selectedInventory.stockQuantity,
                        },
                        {
                          label: "Reserved Quantity",
                          value: selectedInventory.reservedQuantity ?? 0,
                        },
                        {
                          label: "Available Quantity",
                          value:
                            selectedInventory.availableQuantity ??
                            selectedInventory.stockQuantity -
                              (selectedInventory.reservedQuantity ?? 0),
                        },
                        {
                          label: "Low Stock Alert",
                          value: selectedInventory.lowStockAlert,
                        },
                        {
                          label: "Price",
                          value: formatCurrency(selectedInventory.price),
                        },
                        {
                          label: "Stock Value",
                          value: formatCurrency(
                            selectedInventory.stockValue
                          ),
                        },
                        {
                          label: "Category",
                          value: selectedInventory.categoryName || "-",
                        },
                        {
                          label: "Last Updated",
                          value: formatDate(selectedInventory.updatedAt),
                        },
                      ].map((detail) => (
                        <div
                          key={detail.label}
                          className="rounded-xl border border-gray-200 p-3 dark:border-white/10"
                        >
                          <p className="text-[10px] text-gray-500">
                            {detail.label}
                          </p>

                          <p className="mt-2 text-[13px] font-semibold">
                            {detail.value}
                          </p>
                        </div>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        handleProductTransactions(selectedInventory)
                      }
                      className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-orange-500/20 bg-orange-500/10 text-[12px] font-semibold text-orange-500 hover:bg-orange-500 hover:text-white"
                    >
                      <History size={16} />
                      View Transaction History
                    </button>
                  </>
                ) : null}
              </div>
            )}

            {/* =================================================
                STOCK UPDATE MODAL
            ================================================= */}

            {modal === "stock" && selectedInventory && (
              <form
                onSubmit={handleUpdateStock}
                className="space-y-4 p-5"
              >
                <div className="rounded-xl bg-gray-50 p-4 dark:bg-white/[0.03]">
                  <div className="flex justify-between gap-3">
                    <span className="text-[11px] text-gray-500">
                      Current Stock
                    </span>

                    <span className="text-[14px] font-bold">
                      {selectedInventory.stockQuantity} units
                    </span>
                  </div>

                  <div className="mt-2 flex justify-between gap-3">
                    <span className="text-[11px] text-gray-500">
                      Available Stock
                    </span>

                    <span className="text-[12px] font-semibold">
                      {selectedInventory.availableQuantity ??
                        selectedInventory.stockQuantity -
                          (selectedInventory.reservedQuantity ?? 0)}{" "}
                      units
                    </span>
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-[11px] font-semibold">
                    Transaction Type
                  </label>

                  <select
                    value={stockForm.transactionType}
                    onChange={(e) =>
                      setStockForm((prev) => ({
                        ...prev,
                        transactionType: e.target.value as StockTransactionType,
                      }))
                    }
                    className="h-11 w-full rounded-xl border border-gray-200 bg-white px-3 text-[12px] outline-none focus:border-orange-500 dark:border-white/10 dark:bg-[#11151d]"
                  >
                    <option value="STOCK_IN">Stock In</option>
                    <option value="STOCK_OUT">Stock Out</option>
                    <option value="RETURN">Return</option>
                    <option value="ADJUSTMENT">Adjustment</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-[11px] font-semibold">
                    Quantity
                  </label>

                  <input
                    type="number"
                    min="1"
                    step="1"
                    required
                    value={stockForm.quantity}
                    onChange={(e) =>
                      setStockForm((prev) => ({
                        ...prev,
                        quantity: e.target.value,
                      }))
                    }
                    placeholder="Enter quantity"
                    className="h-11 w-full rounded-xl border border-gray-200 bg-white px-3 text-[12px] outline-none focus:border-orange-500 dark:border-white/10 dark:bg-[#11151d]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-[11px] font-semibold">
                    Reason
                  </label>

                  <textarea
                    rows={3}
                    value={stockForm.reason}
                    onChange={(e) =>
                      setStockForm((prev) => ({
                        ...prev,
                        reason: e.target.value,
                      }))
                    }
                    placeholder="Enter reason for stock update"
                    className="w-full resize-y rounded-xl border border-gray-200 bg-white p-3 text-[12px] outline-none focus:border-orange-500 dark:border-white/10 dark:bg-[#11151d]"
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={closeModal}
                    disabled={actionLoading}
                    className="h-11 flex-1 rounded-xl border border-gray-200 text-[12px] font-semibold text-gray-600 hover:bg-gray-50 dark:border-white/10 dark:text-gray-300 dark:hover:bg-white/5"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={actionLoading}
                    className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-orange-500 text-[12px] font-semibold text-white hover:bg-orange-600 disabled:opacity-60"
                  >
                    {actionLoading && (
                      <Loader2 size={15} className="animate-spin" />
                    )}
                    Update Stock
                  </button>
                </div>
              </form>
            )}

            {/* =================================================
                LOW STOCK ALERT MODAL
            ================================================= */}

            {modal === "alert" && selectedInventory && (
              <form
                onSubmit={handleUpdateAlert}
                className="space-y-4 p-5"
              >
                <div className="rounded-xl bg-orange-500/5 p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500/10 text-orange-500">
                      <AlertTriangle size={19} />
                    </div>

                    <div>
                      <p className="text-[12px] font-semibold">
                        {selectedInventory.productName}
                      </p>

                      <p className="mt-1 text-[10px] text-gray-500">
                        Current alert: {selectedInventory.lowStockAlert} units
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-[11px] font-semibold">
                    Low Stock Alert Quantity
                  </label>

                  <input
                    type="number"
                    min="0"
                    step="1"
                    required
                    value={alertValue}
                    onChange={(e) => setAlertValue(e.target.value)}
                    placeholder="Enter alert quantity"
                    className="h-11 w-full rounded-xl border border-gray-200 bg-white px-3 text-[12px] outline-none focus:border-orange-500 dark:border-white/10 dark:bg-[#11151d]"
                  />

                  <p className="mt-2 text-[10px] text-gray-500">
                    A low-stock status is shown when stock reaches this
                    threshold.
                  </p>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={closeModal}
                    disabled={actionLoading}
                    className="h-11 flex-1 rounded-xl border border-gray-200 text-[12px] font-semibold text-gray-600 hover:bg-gray-50 dark:border-white/10 dark:text-gray-300 dark:hover:bg-white/5"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={actionLoading}
                    className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-orange-500 text-[12px] font-semibold text-white hover:bg-orange-600 disabled:opacity-60"
                  >
                    {actionLoading && (
                      <Loader2 size={15} className="animate-spin" />
                    )}
                    Save Alert
                  </button>
                </div>
              </form>
            )}

            {/* =================================================
                RESERVE / RELEASE STOCK MODAL
            ================================================= */}

            {(modal === "reserve" || modal === "release") &&
              selectedInventory && (
                <form
                  onSubmit={handleReservation}
                  className="space-y-4 p-5"
                >
                  <div className="rounded-xl bg-gray-50 p-4 dark:bg-white/[0.03]">
                    <p className="text-[12px] font-semibold">
                      {selectedInventory.productName}
                    </p>

                    <div className="mt-3 grid grid-cols-3 gap-3">
                      <div>
                        <p className="text-[10px] text-gray-500">
                          Total Stock
                        </p>
                        <p className="mt-1 text-[14px] font-bold">
                          {selectedInventory.stockQuantity}
                        </p>
                      </div>

                      <div>
                        <p className="text-[10px] text-gray-500">
                          Reserved
                        </p>
                        <p className="mt-1 text-[14px] font-bold text-purple-500">
                          {selectedInventory.reservedQuantity ?? 0}
                        </p>
                      </div>

                      <div>
                        <p className="text-[10px] text-gray-500">
                          Available
                        </p>
                        <p className="mt-1 text-[14px] font-bold text-emerald-500">
                          {selectedInventory.availableQuantity ??
                            selectedInventory.stockQuantity -
                              (selectedInventory.reservedQuantity ?? 0)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-[11px] font-semibold">
                      Quantity to {modal === "reserve" ? "Reserve" : "Release"}
                    </label>

                    <input
                      type="number"
                      min="1"
                      step="1"
                      max={
                        modal === "reserve"
                          ? Number(
                              selectedInventory.availableQuantity ??
                                selectedInventory.stockQuantity -
                                  (selectedInventory.reservedQuantity ?? 0)
                            )
                          : Number(selectedInventory.reservedQuantity ?? 0)
                      }
                      required
                      value={reservationQuantity}
                      onChange={(event) =>
                        setReservationQuantity(event.target.value)
                      }
                      placeholder="Enter quantity"
                      className="h-11 w-full rounded-xl border border-gray-200 bg-white px-3 text-[12px] outline-none focus:border-orange-500 dark:border-white/10 dark:bg-[#11151d]"
                    />

                    <p className="mt-2 text-[10px] text-gray-500">
                      {modal === "reserve"
                        ? "Reserved units will no longer be available for new orders."
                        : "Released units will become available stock again."}
                    </p>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      type="button"
                      onClick={closeModal}
                      disabled={actionLoading}
                      className="h-11 flex-1 rounded-xl border border-gray-200 text-[12px] font-semibold text-gray-600 hover:bg-gray-50 dark:border-white/10 dark:text-gray-300 dark:hover:bg-white/5"
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      disabled={actionLoading}
                      className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-orange-500 text-[12px] font-semibold text-white hover:bg-orange-600 disabled:opacity-60"
                    >
                      {actionLoading && (
                        <Loader2 size={15} className="animate-spin" />
                      )}
                      {modal === "reserve"
                        ? "Reserve Stock"
                        : "Release Stock"}
                    </button>
                  </div>
                </form>
              )}

            {/* =================================================
                TRANSACTION HISTORY MODAL
            ================================================= */}

            {modal === "transactions" && (
              <div className="p-5">
                {modalLoading ? (
                  <div className="py-10 text-center">
                    <Loader2 className="mx-auto animate-spin text-orange-500" />

                    <p className="mt-3 text-[12px] text-gray-500">
                      Loading transactions...
                    </p>
                  </div>
                ) : selectedTransactions.length > 0 ? (
                  <div className="space-y-3">
                    {selectedTransactions.map((transaction) => (
                      <div
                        key={transaction.id}
                        className="rounded-xl border border-gray-200 p-4 dark:border-white/10"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="text-[12px] font-semibold">
                              {transaction.productName}
                            </p>

                            <p className="mt-1 text-[10px] text-gray-500">
                              {transaction.referenceNumber}
                            </p>
                          </div>

                          <span
                            className={`rounded-full px-3 py-1 text-[9px] font-semibold ${getTransactionStyle(
                              transaction.transactionType
                            )}`}
                          >
                            {transaction.transactionType.replace(
                              "_",
                              " "
                            )}
                          </span>
                        </div>

                        <div className="mt-4 grid grid-cols-3 gap-2">
                          <div>
                            <p className="text-[10px] text-gray-500">
                              Previous
                            </p>

                            <p className="mt-1 text-[12px] font-semibold">
                              {transaction.previousStock}
                            </p>
                          </div>

                          <div>
                            <p className="text-[10px] text-gray-500">
                              Quantity
                            </p>

                            <p className="mt-1 text-[12px] font-semibold">
                              {transaction.quantity}
                            </p>
                          </div>

                          <div>
                            <p className="text-[10px] text-gray-500">
                              Updated
                            </p>

                            <p className="mt-1 text-[12px] font-semibold">
                              {transaction.updatedStock}
                            </p>
                          </div>
                        </div>

                        {transaction.reason && (
                          <p className="mt-3 text-[11px] text-gray-500">
                            Reason: {transaction.reason}
                          </p>
                        )}

                        <p className="mt-3 text-[10px] text-gray-400">
                          {formatDate(transaction.createdAt)}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-10 text-center">
                    <History
                      size={30}
                      className="mx-auto text-orange-500"
                    />

                    <h3 className="mt-4 text-[14px] font-bold">
                      No transactions found
                    </h3>

                    <p className="mt-2 text-[11px] text-gray-500">
                      No stock transaction history is available.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}