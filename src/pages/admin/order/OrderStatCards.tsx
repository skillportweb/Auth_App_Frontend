import { useMemo } from "react";
import type { ElementType } from "react";

import {
  ShoppingBag,
  Package,
  Truck,
  Clock3,
  CheckCircle2,
  XCircle,
  IndianRupee,
  RotateCcw,
} from "lucide-react";

import type { DashboardCardsData } from "@/model/OrderData";

/* =========================================================
   HELPERS
========================================================= */

export const formatCurrency = (amount: number, currency = "INR") => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: currency || "INR",
    maximumFractionDigits: 2,
  }).format(Number(amount || 0));
};

/* =========================================================
   STAT CARD
========================================================= */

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
  icon: ElementType;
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

/* =========================================================
   ORDER STAT CARDS (dashboard cards grid)
========================================================= */

interface OrderStatCardsProps {
  dashboard: DashboardCardsData | null;
}

export default function OrderStatCards({ dashboard }: OrderStatCardsProps) {
  const stats = useMemo(
    () => ({
      total: dashboard?.totalOrders ?? 0,
      pending: dashboard?.pendingOrders ?? 0,
      processing: dashboard?.processingOrders ?? 0,
      shipped: dashboard?.shippedOrders ?? 0,
      delivered: dashboard?.deliveredOrders ?? 0,
      cancelled: dashboard?.cancelledOrders ?? 0,
      refunded: dashboard?.refundedOrders ?? 0,
      revenue: dashboard?.paidOrderRevenue ?? 0,
    }),
    [dashboard]
  );

  return (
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
        value={formatCurrency(Number(stats.revenue))}
        subtitle="Revenue from paid orders"
        icon={IndianRupee}
        color="bg-emerald-500/10 text-emerald-500"
      />
    </div>
  );
}