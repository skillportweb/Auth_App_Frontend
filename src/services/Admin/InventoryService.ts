
import apiClient from "@/config/ApiClient";

import type {
  InventoryData,
  InventoryDashboardData,
  InventoryTransactionData,
  StockUpdateRequest,
  LowStockAlertRequest,
  StockReservationRequest,
} from "@/model/inventoryData";

// Get All Inventory
export const getAllInventory = async () => {
  const response = await apiClient.get<InventoryData[]>(
    "/inventory"
  );
  return response.data;
};

// Get Inventory By ID
export const getInventoryById = async (inventoryId: string) => {
  const response = await apiClient.get<InventoryData>(
    `/inventory/${inventoryId}`
  );
  return response.data;
};

// Get Inventory By Product ID
export const getInventoryByProductId = async (productId: string) => {
  const response = await apiClient.get<InventoryData>(
    `/inventory/product/${productId}`
  );
  return response.data;
};

// Update Stock
export const updateStock = async (request: StockUpdateRequest) => {
  const response = await apiClient.put<InventoryData>(
    "/inventory/stock",
    request
  );
  return response.data;
};

// Update Low Stock Alert
export const updateLowStockAlert = async (
  request: LowStockAlertRequest
) => {
  const response = await apiClient.put<InventoryData>(
    "/inventory/low-stock-alert",
    request
  );
  return response.data;
};

// Reserve Stock
export const reserveStock = async (
  request: StockReservationRequest
) => {
  const response = await apiClient.put<string>(
    "/inventory/reserve",
    request
  );
  return response.data;
};

// Release Reserved Stock
export const releaseReservedStock = async (
  request: StockReservationRequest
) => {
  const response = await apiClient.put<string>(
    "/inventory/release",
    request
  );
  return response.data;
};

// Get Low Stock Inventory
export const getLowStockInventory = async () => {
  const response = await apiClient.get<InventoryData[]>(
    "/inventory/low-stock"
  );
  return response.data;
};

// Get Out Of Stock Inventory
export const getOutOfStockInventory = async () => {
  const response = await apiClient.get<InventoryData[]>(
    "/inventory/out-of-stock"
  );
  return response.data;
};

// Get Inventory Dashboard
export const getInventoryDashboard = async () => {
  const response = await apiClient.get<InventoryDashboardData>(
    "/inventory/dashboard"
  );
  return response.data;
};

// Get All Inventory Transactions
export const getAllInventoryTransactions = async () => {
  const response = await apiClient.get<InventoryTransactionData[]>(
    "/inventory/transactions"
  );
  return response.data;
};

// Get Transactions By Product ID
export const getTransactionsByProductId = async (productId: string) => {
  const response = await apiClient.get<InventoryTransactionData[]>(
    `/inventory/transactions/product/${productId}`
  );
  return response.data;
};

// Get Transactions By Inventory ID
export const getTransactionsByInventoryId = async (
  inventoryId: string
) => {
  const response = await apiClient.get<InventoryTransactionData[]>(
    `/inventory/transactions/inventory/${inventoryId}`
  );
  return response.data;
};
