export type StockTransactionType =
  | 'STOCK_IN'
  | 'STOCK_OUT'
  | 'ADJUSTMENT'
  | 'RETURN';

export interface InventoryData {
  id: string;
  productId: string;

  productName: string;
  sku: string;
  categoryName?: string | null;

  stockQuantity: number;
  reservedQuantity: number;
  availableQuantity: number;
  lowStockAlert: number;

  price: number;
  stockValue: number;

  lowStock: boolean;
  status: string;

  createdAt?: string | null;
  updatedAt?: string | null;
}

export interface InventoryDashboardData {
  totalProducts: number;
  totalStock: number;
  lowStockProducts: number;
  outOfStockProducts: number;
  totalReservedStock: number;
  totalAvailableStock: number;
}

export interface InventoryTransactionData {
  id: string;
  inventoryId: string;
  productId: string;

  productName: string;
  sku: string;

  transactionType: StockTransactionType;
  quantity: number;
  previousStock: number;
  updatedStock: number;

  reason?: string | null;
  referenceNumber: string;

  createdAt?: string | null;
}

export interface StockUpdateRequest {
  productId: string;
  transactionType: StockTransactionType;
  quantity: number;
  reason?: string | null;
}

export interface LowStockAlertRequest {
  productId: string;
  lowStockAlert: number;
}

export interface StockReservationRequest {
  productId: string;
  quantity: number;
}