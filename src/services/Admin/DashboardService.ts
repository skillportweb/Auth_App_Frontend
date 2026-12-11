import apiClient from "@/config/ApiClient";

import type {
  DashboardCardsData,
} from "@/model/OrderData";

export const getDashboardCards = async (): Promise<DashboardCardsData> => {
  const response = await apiClient.get<DashboardCardsData>(
    "/admin/dashboard-cart"
  );

  return response.data;
};