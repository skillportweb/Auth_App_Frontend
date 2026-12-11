import apiClient from "@/config/ApiClient";

import type {
  OrderFilterRequest,
  UpdateOrderStatusRequest,
  PageResponse,
  AdminOrderResponse,
  AdminOrderDetailsResponse,
} from "@/model/OrderData";

interface OrderPaginationParams extends OrderFilterRequest {
  page?: number;
  size?: number;
  sort?: string | string[];
}

export const getAllOrders = async (
  params?: OrderPaginationParams
): Promise<PageResponse<AdminOrderResponse>> => {
  const response = await apiClient.get<PageResponse<AdminOrderResponse>>(
    "/admin/orders",
    {
      params,
    }
  );

  return response.data;
};

export const getOrderById = async (
  orderId: string
): Promise<AdminOrderDetailsResponse> => {
  const response = await apiClient.get<AdminOrderDetailsResponse>(
    `/admin/orders/${orderId}`
  );

  return response.data;
};

export const updateOrderStatus = async (
  orderId: string,
  request: UpdateOrderStatusRequest
): Promise<void> => {
  await apiClient.patch(
    `/admin/orders/${orderId}/status`,
    request
  );
};