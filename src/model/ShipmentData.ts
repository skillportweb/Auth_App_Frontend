
export type ShipmentStatus =
  | "CONFIRMED"
  | "PROCESSING"
  | "PACKED"
  | "SHIPPED"
  | "IN_TRANSIT"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "FAILED"
  | "CANCELLED"
  | "RETURN_REQUESTED"
  | "RETURNED"
  | "REFUNDED";

export interface ShipmentData {
  id: string;
  orderId: string;
  orderNumber: string;

  shipmentNumber: string;
  courierName: string | null;
  trackingNumber: string | null;
  trackingUrl: string | null;

  shipmentStatus: ShipmentStatus;
  shippingMethod: string | null;

  customerName: string | null;
  customerEmail: string | null;

  itemsCount: number | null;
  origin: string | null;
  destination: string | null;

  shippedAt: string | null;
  estimatedDeliveryAt: string | null;
  deliveredAt: string | null;

  createdAt: string;
  updatedAt: string;
}

export interface CreateShipmentRequest {
  orderId: string;
  shipmentNumber: string;
  courierName?: string;
  trackingNumber?: string;
  trackingUrl?: string;
  shippingMethod?: string;
  estimatedDeliveryAt?: string;
}

export interface ConfirmOrderRequest {
  status: "CONFIRMED";
  remarks?: string;
  courierName: string;
  estimatedDeliveryAt: string;
}

export interface UpdateShipmentStatusRequest {
  shipmentStatus: ShipmentStatus;
  remarks?: string;
}

export interface ShipmentTrackingEvent {
  id: string;
  shipmentId: string;
  shipmentStatus: ShipmentStatus;
  location: string | null;
  description: string | null;
  updatedBy: string | null;
  eventTime: string;
}

export interface ShipmentFilterParams {
  page?: number;
  size?: number;
  status?: ShipmentStatus;
  shipmentNumber?: string;
  orderNumber?: string;
}

export interface ShipmentPageResponse {
  content: ShipmentData[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
  empty: boolean;
}
