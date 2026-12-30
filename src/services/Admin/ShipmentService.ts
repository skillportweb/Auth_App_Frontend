
import apiClient from "@/config/ApiClient";

import type {
  ShipmentData,
  ShipmentFilterParams,
  ShipmentPageResponse,
  CreateShipmentRequest,
  ConfirmOrderRequest,
  UpdateShipmentStatusRequest,
  ShipmentTrackingEvent,
} from "@/model/ShipmentData";

// ------------------------------------
// Confirm Order
// ------------------------------------
export const confirmOrder = async (
  orderId: string,
  data: ConfirmOrderRequest
): Promise<ShipmentData> => {
  const response = await apiClient.patch(
    `/admin/orders/${orderId}/status`,
    data
  );

  return response.data;
};

// ------------------------------------
// Get All Shipments
// ------------------------------------
export const getAllShipments = async (
  params?: ShipmentFilterParams
): Promise<ShipmentPageResponse> => {
  const response = await apiClient.get("/admin/shipments", {
    params,
  });

  return response.data;
};

// ------------------------------------
// Get Shipment By ID
// ------------------------------------
export const getShipmentById = async (
  id: string
): Promise<ShipmentData> => {
  const response = await apiClient.get(
    `/admin/shipments/${id}`
  );

  return response.data;
};

// ------------------------------------
// Create Shipment
// ------------------------------------
export const createShipment = async (
  shipmentData: CreateShipmentRequest
): Promise<ShipmentData> => {
  const response = await apiClient.post(
    "/admin/shipments",
    shipmentData
  );

  return response.data;
};

// ------------------------------------
// Update Shipment Status
// ------------------------------------
export const updateShipmentStatus = async (
  shipmentId: string,
  data: UpdateShipmentStatusRequest
): Promise<ShipmentData> => {
  const response = await apiClient.patch(
    `/admin/shipments/${shipmentId}/status`,
    data
  );

  return response.data;
};

// ------------------------------------
// Get Shipment Tracking History
// ------------------------------------
export const getShipmentTrackingHistory = async (
  shipmentId: string
): Promise<ShipmentTrackingEvent[]> => {
  const response = await apiClient.get(
    `/admin/shipments/${shipmentId}/tracking-history`
  );

  return response.data;
};
