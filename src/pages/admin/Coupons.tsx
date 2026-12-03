
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import {
  Search,
  Plus,
  Filter,
  Eye,
  Edit,
  Trash2,
  TicketPercent,
  CheckCircle2,
  XCircle,
  Clock3,
  IndianRupee,
  Percent,
  ChevronDown,
  Ban,
  Play,
} from "lucide-react";

import {
  getAllCoupons,
  getCouponById,
  updateCoupon,
  deleteCoupon,
} from "@/services/Admin/CouponService";

import type CouponData from "@/model/CouponData";
import type { CouponRequest } from "@/model/CouponData";

/* =========================================================
   TYPES
========================================================= */

type CouponStatus = "Active" | "Inactive" | "Expired";
type DiscountType = "Percentage" | "Fixed Amount";

type Coupon = CouponData & {
  usedCount?: number;
};

type ConfirmAction =
  | {
      type: "delete";
      coupon: Coupon;
    }
  | {
      type: "status";
      coupon: Coupon;
      nextStatus: "Active" | "Inactive";
    };

/* =========================================================
   FILTER OPTIONS
========================================================= */

const statusOptions: (CouponStatus | "All")[] = [
  "All",
  "Active",
  "Inactive",
  "Expired",
];

const discountOptions: (DiscountType | "All")[] = [
  "All",
  "Percentage",
  "Fixed Amount",
];

/* =========================================================
   STATUS STYLE
========================================================= */

function getStatusStyle(status: CouponStatus) {
  switch (status) {
    case "Active":
      return "border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400";

    case "Inactive":
      return "border-gray-300 bg-gray-100 text-gray-500 dark:border-white/10 dark:bg-white/5 dark:text-gray-400";

    case "Expired":
      return "border-red-500/20 bg-red-500/10 text-red-600 dark:text-red-400";

    default:
      return "";
  }
}

/* =========================================================
   COUPON STATUS
========================================================= */

function getEffectiveStatus(coupon: Coupon): CouponStatus {
  if (coupon.status === "Inactive") {
    return "Inactive";
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const endDate = new Date(`${coupon.endDate}T00:00:00`);

  if (!Number.isNaN(endDate.getTime()) && endDate < today) {
    return "Expired";
  }

  return coupon.status;
}

/* =========================================================
   COUPONS
========================================================= */

export default function Coupons() {
  const navigate = useNavigate();

  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [search, setSearch] = useState("");

  const [statusFilter, setStatusFilter] = useState<
    CouponStatus | "All"
  >("All");

  const [discountFilter, setDiscountFilter] = useState<
    DiscountType | "All"
  >("All");

  const [showFilter, setShowFilter] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedCoupon, setSelectedCoupon] =
    useState<Coupon | null>(null);

  const [actionLoading, setActionLoading] = useState<string | null>(
    null
  );

  // Confirmation popup state
  const [confirmAction, setConfirmAction] =
    useState<ConfirmAction | null>(null);

  /* =========================================================
     GET ALL COUPONS
  ========================================================= */

  const loadCoupons = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAllCoupons();

      setCoupons(
        (response ?? []).map((item: CouponData) => ({
          ...item,
          usedCount: item.usedCount ?? 0,
        }))
      );
    } catch (err: any) {
      const message =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to load coupons.";

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCoupons();
  }, [loadCoupons]);

  /* =========================================================
     GET COUPON BY ID
  ========================================================= */

  const handleViewCoupon = async (id: string) => {
    try {
      setActionLoading(id);

      const response = await getCouponById(id);

      setSelectedCoupon({
        ...response,
        usedCount: response.usedCount ?? 0,
      });
    } catch (err: any) {
      toast.error(
        err?.response?.data?.message ||
          "Unable to load coupon details."
      );
    } finally {
      setActionLoading(null);
    }
  };

  /* =========================================================
     OPEN STATUS CONFIRMATION
  ========================================================= */

  const handleToggleStatus = (coupon: Coupon) => {
    const currentStatus = getEffectiveStatus(coupon);

    if (currentStatus === "Expired") {
      return;
    }

    const nextStatus =
      currentStatus === "Active" ? "Inactive" : "Active";

    setConfirmAction({
      type: "status",
      coupon,
      nextStatus,
    });
  };

  /* =========================================================
     OPEN DELETE CONFIRMATION
  ========================================================= */

  const handleDeleteCoupon = (coupon: Coupon) => {
    setConfirmAction({
      type: "delete",
      coupon,
    });
  };

  /* =========================================================
     CONFIRM DELETE / STATUS UPDATE
  ========================================================= */

  const handleConfirmAction = async () => {
    if (!confirmAction) return;

    const action = confirmAction;
    const coupon = action.coupon;

    try {
      setActionLoading(coupon.id);

      if (action.type === "delete") {
        await deleteCoupon(coupon.id);

        setCoupons((current) =>
          current.filter((item) => item.id !== coupon.id)
        );

        if (selectedCoupon?.id === coupon.id) {
          setSelectedCoupon(null);
        }

        setConfirmAction(null);

        toast.success("Coupon deleted successfully.");
      } else {
        const payload: CouponRequest = {
          code: coupon.code,
          name: coupon.name,
          description: coupon.description,
          discountType: coupon.discountType,
          discountValue: coupon.discountValue,
          minOrder: coupon.minOrder,
          maxDiscount: coupon.maxDiscount,
          usageLimit: coupon.usageLimit,
          perCustomerLimit: coupon.perCustomerLimit,
          startDate: coupon.startDate,
          endDate: coupon.endDate,
          status: action.nextStatus,
        };

        await updateCoupon(coupon.id, payload);

        // Update local list without an additional GET request
        setCoupons((current) =>
          current.map((item) =>
            item.id === coupon.id
              ? { ...item, status: action.nextStatus }
              : item
          )
        );

        setSelectedCoupon((current) =>
          current?.id === coupon.id
            ? { ...current, status: action.nextStatus }
            : current
        );

        setConfirmAction(null);

        toast.success(
          action.nextStatus === "Active"
            ? "Coupon activated successfully."
            : "Coupon deactivated successfully."
        );
      }
    } catch (err: any) {
      toast.error(
        err?.response?.data?.message ||
          (action.type === "delete"
            ? "Unable to delete coupon."
            : "Unable to update coupon status.")
      );
    } finally {
      setActionLoading(null);
    }
  };

  /* =========================================================
     EDIT COUPON
  ========================================================= */

  const handleEditCoupon = (coupon: Coupon) => {
    navigate("/admin/add-coupons", {
      state: {
        coupon,
        isEdit: true,
      },
    });
  };

  /* =========================================================
     FILTER COUPONS
  ========================================================= */

  const filteredCoupons = useMemo(() => {
    return coupons.filter((coupon) => {
      const searchValue = search.toLowerCase().trim();

      const matchesSearch =
        coupon.code.toLowerCase().includes(searchValue) ||
        coupon.name.toLowerCase().includes(searchValue) ||
        coupon.description.toLowerCase().includes(searchValue);

      const matchesStatus =
        statusFilter === "All" ||
        getEffectiveStatus(coupon) === statusFilter;

      const matchesDiscount =
        discountFilter === "All" ||
        coupon.discountType === discountFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesDiscount
      );
    });
  }, [coupons, search, statusFilter, discountFilter]);

  /* =========================================================
     STATS
  ========================================================= */

  const activeCoupons = coupons.filter(
    (coupon) => getEffectiveStatus(coupon) === "Active"
  ).length;

  const expiredCoupons = coupons.filter(
    (coupon) => getEffectiveStatus(coupon) === "Expired"
  ).length;

  const totalUsage = coupons.reduce(
    (total, coupon) => total + (coupon.usedCount ?? 0),
    0
  );

  const totalDiscount = coupons.reduce(
    (total, coupon) => {
      if (coupon.discountType === "Fixed Amount") {
        return (
          total +
          coupon.discountValue * (coupon.usedCount ?? 0)
        );
      }

      return total;
    },
    0
  );

  const stats = [
    {
      title: "Total Coupons",
      value: coupons.length,
      subtitle: "All created coupons",
      icon: TicketPercent,
      color: "text-orange-500 bg-orange-500/10",
    },
    {
      title: "Active Coupons",
      value: activeCoupons,
      subtitle: "Currently active",
      icon: CheckCircle2,
      color: "text-emerald-500 bg-emerald-500/10",
    },
    {
      title: "Expired Coupons",
      value: expiredCoupons,
      subtitle: "No longer valid",
      icon: Clock3,
      color: "text-red-500 bg-red-500/10",
    },
    {
      title: "Total Usage",
      value: totalUsage,
      subtitle: "Coupons redeemed",
      icon: Percent,
      color: "text-purple-500 bg-purple-500/10",
    },
    {
      title: "Total Discount",
      value: `₹${totalDiscount.toLocaleString("en-IN")}`,
      subtitle: "Estimated fixed discount value",
      icon: IndianRupee,
      color: "text-blue-500 bg-blue-500/10",
    },
  ];

  /* =========================================================
     RETURN
  ========================================================= */

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 dark:bg-[#08090b] dark:text-white">
      <div className="mx-auto max-w-[1600px]">

        {/* HEADER */}

        <div className="mb-7 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-500/10 text-orange-500">
                <TicketPercent size={19} />
              </div>

              <span className="text-[12px] font-semibold text-orange-500">
                Store Management
              </span>
            </div>

            <h1 className="text-[28px] font-bold tracking-tight sm:text-[34px]">
              Coupons
            </h1>

            <p className="mt-2 text-[12px] text-gray-500 dark:text-gray-400">
              Create and manage discount coupons for your store.
            </p>
          </div>

          <Link
            to="/admin/add-coupons"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-red-500 px-5 py-3 text-[12px] font-semibold text-white shadow-lg shadow-orange-500/20 transition-all hover:-translate-y-0.5"
          >
            <Plus size={19} />
            Add Coupon
          </Link>
        </div>

        {/* STATS */}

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

                    <h2 className="mt-2 text-[22px] font-bold leading-tight">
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

        {/* SEARCH AND FILTER */}

        <div className="mb-7 rounded-2xl border border-gray-200 bg-white p-4 dark:border-white/10 dark:bg-[#0d1017]">
          <div className="flex flex-col gap-3 xl:flex-row">
            <div className="relative flex-1">
              <Search
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search coupon code, name or description..."
                className="h-12 w-full rounded-xl border border-gray-200 bg-gray-50 pl-11 pr-4 text-[12px] text-gray-900 outline-none placeholder:text-gray-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10 dark:border-white/10 dark:bg-white/[0.03] dark:text-white"
              />
            </div>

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
                    Coupon Status
                  </p>

                  <div className="space-y-1">
                    {statusOptions.map((status) => (
                      <button
                        key={status}
                        type="button"
                        onClick={() => setStatusFilter(status)}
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

                  <div className="mt-3 border-t border-gray-200 pt-3 dark:border-white/10">
                    <p className="mb-2 px-2 text-[10px] font-semibold uppercase tracking-wide text-gray-400">
                      Discount Type
                    </p>

                    <div className="space-y-1">
                      {discountOptions.map((type) => (
                        <button
                          key={type}
                          type="button"
                          onClick={() => setDiscountFilter(type)}
                          className={`w-full rounded-lg px-3 py-2 text-left text-[12px] transition-colors ${
                            discountFilter === type
                              ? "bg-orange-500/10 text-orange-500"
                              : "text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-white/5"
                          }`}
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setSearch("");
                      setStatusFilter("All");
                      setDiscountFilter("All");
                      setShowFilter(false);
                    }}
                    className="mt-3 w-full rounded-lg border border-gray-200 px-3 py-2 text-[12px] font-medium text-gray-600 hover:border-orange-300 hover:text-orange-500 dark:border-white/10 dark:text-gray-300"
                  >
                    Clear Filters
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2 text-[10px] text-gray-500 dark:text-gray-400">
            <span>Status:</span>

            <span className="rounded-full bg-orange-500/10 px-3 py-1 font-medium text-orange-500">
              {statusFilter}
            </span>

            <span className="rounded-full bg-purple-500/10 px-3 py-1 font-medium text-purple-500">
              Type: {discountFilter}
            </span>

            <span>• {filteredCoupons.length} coupons</span>
          </div>
        </div>

        {/* ERROR */}

        {error && (
          <div className="mb-4 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-[12px] text-red-600 dark:text-red-400">
            {error}

            <button
              type="button"
              onClick={() => void loadCoupons()}
              className="ml-3 font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* VIEW COUPON MODAL */}

        {selectedCoupon && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4">
            <div className="w-full max-w-lg rounded-2xl border border-gray-200 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-[#11151d]">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-lg font-bold">
                  Coupon Details
                </h2>

                <button
                  type="button"
                  onClick={() => setSelectedCoupon(null)}
                  className="text-gray-500 hover:text-orange-500"
                >
                  ✕
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4 text-[12px]">
                <div>
                  <p className="text-gray-500">Code</p>
                  <p className="mt-1 font-semibold">
                    {selectedCoupon.code}
                  </p>
                </div>

                <div>
                  <p className="text-gray-500">Name</p>
                  <p className="mt-1 font-semibold">
                    {selectedCoupon.name}
                  </p>
                </div>

                <div>
                  <p className="text-gray-500">Discount</p>
                  <p className="mt-1 font-semibold">
                    {selectedCoupon.discountType === "Percentage"
                      ? `${selectedCoupon.discountValue}%`
                      : `₹${selectedCoupon.discountValue}`}
                  </p>
                </div>

                <div>
                  <p className="text-gray-500">Minimum Order</p>
                  <p className="mt-1 font-semibold">
                    ₹{selectedCoupon.minOrder.toLocaleString("en-IN")}
                  </p>
                </div>

                <div>
                  <p className="text-gray-500">Maximum Discount</p>
                  <p className="mt-1 font-semibold">
                    ₹{selectedCoupon.maxDiscount.toLocaleString("en-IN")}
                  </p>
                </div>

                <div>
                  <p className="text-gray-500">Usage</p>
                  <p className="mt-1 font-semibold">
                    {selectedCoupon.usedCount ?? 0} / {selectedCoupon.usageLimit}
                  </p>
                </div>

                <div>
                  <p className="text-gray-500">Per Customer Limit</p>
                  <p className="mt-1 font-semibold">
                    {selectedCoupon.perCustomerLimit}
                  </p>
                </div>

                <div>
                  <p className="text-gray-500">Status</p>
                  <p className="mt-1 font-semibold">
                    {getEffectiveStatus(selectedCoupon)}
                  </p>
                </div>

                <div>
                  <p className="text-gray-500">Start Date</p>
                  <p className="mt-1 font-semibold">
                    {selectedCoupon.startDate}
                  </p>
                </div>

                <div>
                  <p className="text-gray-500">End Date</p>
                  <p className="mt-1 font-semibold">
                    {selectedCoupon.endDate}
                  </p>
                </div>

                <div className="col-span-2">
                  <p className="text-gray-500">Description</p>
                  <p className="mt-1 font-semibold">
                    {selectedCoupon.description}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedCoupon(null)}
                className="mt-6 w-full rounded-xl bg-orange-500 px-4 py-3 text-[12px] font-semibold text-white"
              >
                Close
              </button>
            </div>
          </div>
        )}

        {/* DELETE / STATUS CONFIRMATION MODAL */}

        {confirmAction && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 p-4">
            <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-[#11151d]">

              <div className="mb-4 flex items-center gap-3">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl ${
                    confirmAction.type === "delete"
                      ? "bg-red-500/10 text-red-500"
                      : confirmAction.nextStatus === "Active"
                        ? "bg-emerald-500/10 text-emerald-500"
                        : "bg-yellow-500/10 text-yellow-500"
                  }`}
                >
                  {confirmAction.type === "delete" ? (
                    <Trash2 size={22} />
                  ) : confirmAction.nextStatus === "Active" ? (
                    <Play size={22} />
                  ) : (
                    <Ban size={22} />
                  )}
                </div>

                <div>
                  <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                    {confirmAction.type === "delete"
                      ? "Delete Coupon?"
                      : confirmAction.nextStatus === "Active"
                        ? "Activate Coupon?"
                        : "Deactivate Coupon?"}
                  </h2>

                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Please confirm this action.
                  </p>
                </div>
              </div>

              <p className="mb-6 text-sm leading-6 text-gray-600 dark:text-gray-300">
                {confirmAction.type === "delete"
                  ? `Are you sure you want to permanently delete coupon "${confirmAction.coupon.code}"? This action cannot be undone.`
                  : `Are you sure you want to ${
                      confirmAction.nextStatus === "Active"
                        ? "activate"
                        : "deactivate"
                    } coupon "${confirmAction.coupon.code}"?`}
              </p>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  disabled={actionLoading === confirmAction.coupon.id}
                  onClick={() => setConfirmAction(null)}
                  className="rounded-xl border border-gray-200 px-5 py-2.5 text-xs font-semibold text-gray-600 hover:bg-gray-100 disabled:opacity-50 dark:border-white/10 dark:text-gray-300 dark:hover:bg-white/5"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  disabled={actionLoading === confirmAction.coupon.id}
                  onClick={() => void handleConfirmAction()}
                  className={`rounded-xl px-5 py-2.5 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50 ${
                    confirmAction.type === "delete"
                      ? "bg-red-500 hover:bg-red-600"
                      : confirmAction.nextStatus === "Active"
                        ? "bg-emerald-500 hover:bg-emerald-600"
                        : "bg-yellow-500 hover:bg-yellow-600"
                  }`}
                >
                  {actionLoading === confirmAction.coupon.id
                    ? "Processing..."
                    : confirmAction.type === "delete"
                      ? "Yes, Delete"
                      : confirmAction.nextStatus === "Active"
                        ? "Yes, Activate"
                        : "Yes, Deactivate"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* COUPONS TABLE */}

        <div className="rounded-2xl border border-gray-200 bg-white dark:border-white/10 dark:bg-[#0d1017]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1250px] border-collapse">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50 dark:border-white/10 dark:bg-white/[0.025]">
                  {[
                    "Coupon",
                    "Discount",
                    "Min Order",
                    "Max Discount",
                    "Validity",
                    "Usage",
                    "Status",
                    "Actions",
                  ].map((heading) => (
                    <th
                      key={heading}
                      className={`px-5 py-4 text-[10px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 ${
                        heading === "Actions"
                          ? "text-right"
                          : "text-left"
                      }`}
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-5 py-16 text-center text-[12px] text-gray-500"
                    >
                      Loading coupons...
                    </td>
                  </tr>
                ) : filteredCoupons.length > 0 ? (
                  filteredCoupons.map((coupon) => {
                    const effectiveStatus =
                      getEffectiveStatus(coupon);

                    const usagePercentage =
                      coupon.usageLimit > 0
                        ? Math.min(
                            ((coupon.usedCount ?? 0) /
                              coupon.usageLimit) *
                              100,
                            100
                          )
                        : 0;

                    return (
                      <tr
                        key={coupon.id}
                        className="border-b border-gray-100 transition-colors last:border-b-0 hover:bg-orange-50/50 dark:border-white/5 dark:hover:bg-orange-500/[0.03]"
                      >
                        {/* COUPON */}

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-500/10 text-orange-500">
                              <TicketPercent size={18} />
                            </div>

                            <div>
                              <h3 className="text-[12px] font-bold">
                                {coupon.code}
                              </h3>

                              <p className="mt-0.5 text-[11px] font-medium text-gray-600 dark:text-gray-300">
                                {coupon.name}
                              </p>

                              <p className="mt-0.5 max-w-[220px] truncate text-[10px] text-gray-500">
                                {coupon.description}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* DISCOUNT */}

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-500/10 text-purple-500">
                              {coupon.discountType === "Percentage" ? (
                                <Percent size={15} />
                              ) : (
                                <IndianRupee size={15} />
                              )}
                            </div>

                            <div>
                              <p className="text-[12px] font-semibold">
                                {coupon.discountType === "Percentage"
                                  ? `${coupon.discountValue}%`
                                  : `₹${coupon.discountValue}`}
                              </p>

                              <p className="text-[10px] text-gray-500">
                                {coupon.discountType === "Percentage"
                                  ? "Percentage"
                                  : "Fixed amount"}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* MIN ORDER */}

                        <td className="px-5 py-4">
                          <p className="text-[12px] font-semibold">
                            ₹{coupon.minOrder.toLocaleString("en-IN")}
                          </p>

                          <p className="text-[10px] text-gray-500">
                            minimum order
                          </p>
                        </td>

                        {/* MAX DISCOUNT */}

                        <td className="px-5 py-4">
                          <p className="text-[12px] font-semibold">
                            ₹{coupon.maxDiscount.toLocaleString("en-IN")}
                          </p>

                          <p className="text-[10px] text-gray-500">
                            maximum discount
                          </p>
                        </td>

                        {/* VALIDITY */}

                        <td className="px-5 py-4">
                          <p className="text-[11px] text-gray-600 dark:text-gray-300">
                            {coupon.startDate}
                          </p>

                          <p className="mt-1 text-[10px] text-gray-500">
                            to {coupon.endDate}
                          </p>
                        </td>

                        {/* USAGE */}

                        <td className="px-5 py-4">
                          <div className="min-w-[120px]">
                            <div className="mb-1 flex items-center justify-between">
                              <span className="text-[11px] font-semibold">
                                {coupon.usedCount ?? 0}
                              </span>

                              <span className="text-[10px] text-gray-500">
                                / {coupon.usageLimit}
                              </span>
                            </div>

                            <div className="h-1.5 w-full rounded-full bg-gray-200 dark:bg-white/10">
                              <div
                                className="h-1.5 rounded-full bg-orange-500"
                                style={{
                                  width: `${usagePercentage}%`,
                                }}
                              />
                            </div>
                          </div>
                        </td>

                        {/* STATUS */}

                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[9px] font-semibold ${getStatusStyle(
                              effectiveStatus
                            )}`}
                          >
                            {effectiveStatus === "Active" && (
                              <CheckCircle2 size={12} />
                            )}

                            {effectiveStatus === "Inactive" && (
                              <XCircle size={12} />
                            )}

                            {effectiveStatus === "Expired" && (
                              <Clock3 size={12} />
                            )}

                            {effectiveStatus}
                          </span>
                        </td>

                        {/* ACTIONS */}

                        <td className="px-5 py-4">
                          <div className="flex items-center justify-end gap-2">

                            {/* VIEW */}

                            <button
                              type="button"
                              title="View Coupon"
                              onClick={() =>
                                void handleViewCoupon(coupon.id)
                              }
                              disabled={actionLoading === coupon.id}
                              className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition-colors hover:border-orange-300 hover:text-orange-500 disabled:opacity-50 dark:border-white/10 dark:text-gray-400"
                            >
                              <Eye size={16} />
                            </button>

                            {/* EDIT */}

                            {effectiveStatus !== "Expired" && (
                              <button
                                type="button"
                                title="Edit Coupon"
                                onClick={() =>
                                  handleEditCoupon(coupon)
                                }
                                className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-500/10 text-orange-500 transition-colors hover:bg-orange-500 hover:text-white"
                              >
                                <Edit size={16} />
                              </button>
                            )}

                            {/* DEACTIVATE */}

                            {effectiveStatus === "Active" && (
                              <button
                                type="button"
                                title="Deactivate Coupon"
                                onClick={() =>
                                  handleToggleStatus(coupon)
                                }
                                disabled={actionLoading === coupon.id}
                                className="flex h-9 w-9 items-center justify-center rounded-lg bg-yellow-500/10 text-yellow-500 transition-colors hover:bg-yellow-500 hover:text-white disabled:opacity-50"
                              >
                                <Ban size={16} />
                              </button>
                            )}

                            {/* ACTIVATE */}

                            {effectiveStatus === "Inactive" && (
                              <button
                                type="button"
                                title="Activate Coupon"
                                onClick={() =>
                                  handleToggleStatus(coupon)
                                }
                                disabled={actionLoading === coupon.id}
                                className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-500 transition-colors hover:bg-emerald-500 hover:text-white disabled:opacity-50"
                              >
                                <Play size={16} />
                              </button>
                            )}

                            {/* DELETE */}

                            <button
                              type="button"
                              title="Delete Coupon"
                              onClick={() =>
                                handleDeleteCoupon(coupon)
                              }
                              disabled={actionLoading === coupon.id}
                              className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-500/10 text-red-500 transition-colors hover:bg-red-500 hover:text-white disabled:opacity-50"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-5 py-16 text-center"
                    >
                      <TicketPercent
                        size={30}
                        className="mx-auto text-orange-500"
                      />

                      <h3 className="mt-5 text-[16px] font-bold">
                        No coupons found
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
            Showing {filteredCoupons.length} of {coupons.length} coupons
          </div>
        </div>
      </div>
    </div>
  );
}
