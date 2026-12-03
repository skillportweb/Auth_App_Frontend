import apiClient from "@/config/ApiClient";
import type CustomerData from "@/model/CustomerData";

// Admin: Get All Customers
export const getAllCustomers = async () => {
  const response = await apiClient.get<CustomerData[]>(
    "/users"
  );

  return response.data;
};

// Admin: Get Customer By ID
export const getCustomerById = async (userId: string) => {
  const response = await apiClient.get<CustomerData>(
    `/users/${userId}`
  );

  return response.data;
};