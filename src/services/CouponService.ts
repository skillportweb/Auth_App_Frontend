
import apiClient from "@/config/ApiClient";
import type CouponData from "@/model/CouponData";
import type { CouponRequest } from "@/model/CouponData";

// Admin: Create Coupon
export const createCoupon = async (
  couponData: CouponRequest
) => {
  const response = await apiClient.post(
    "/admin/coupons",
    couponData
  );

  return response.data;
};

// Admin: Get All Coupons
export const getAllCoupons = async () => {
  const response = await apiClient.get<CouponData[]>(
    "/admin/coupons"
  );

  return response.data;
};

// Admin: Get Coupon By ID
export const getCouponById = async (id: string) => {
  const response = await apiClient.get<CouponData>(
    `/admin/coupons/${id}`
  );

  return response.data;
};

// Admin: Update Coupon
export const updateCoupon = async (
  id: string,
  couponData: CouponRequest
) => {
  const response = await apiClient.put(
    `/admin/coupons/${id}`,
    couponData
  );

  return response.data;
};

// Admin: Delete Coupon
export const deleteCoupon = async (id: string) => {
  const response = await apiClient.delete(
    `/admin/coupons/${id}`
  );

  return response.data;
};
