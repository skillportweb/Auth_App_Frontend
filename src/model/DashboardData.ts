
export interface DashboardCardsData {
  totalOrders: number;
  pendingOrders: number;
  processingOrders: number;
  shippedOrders: number;
  deliveredOrders: number;
  cancelledOrders: number;
  refundedOrders: number;
  paidOrderRevenue: number;
}

export interface MonthlySalesData {
  month: string;
  revenue: number;
}

export interface TopProductData {
  categoryName: string;
  productName: string;
  quantitySold: number;
  revenue: number;
}

export interface RecentOrderData {
  customerName: string;
  orderNumber: string;
  orderStatus: string;
  productName: string;
  totalAmount: number;
}

export interface OrderDashboardData {
  monthlySales: MonthlySalesData[];
  recentOrders: RecentOrderData[];
  topProducts: TopProductData[];
  totalCustomers: number;
  totalOrders: number;
  totalProducts: number;
  totalRevenue: number;
}
