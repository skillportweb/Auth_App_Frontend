
export type CouponStatus = "Active" | "Inactive";

export type CouponDiscountType = "Percentage" | "Fixed Amount";

export interface CouponRequest {
  code: string;
  name: string;
  description: string;
  discountType: CouponDiscountType;
  discountValue: number;
  minOrder: number;
  maxDiscount: number;
  usageLimit: number;
  perCustomerLimit: number;
  startDate: string;
  endDate: string;
  status: CouponStatus;
}

export default interface CouponData extends CouponRequest {
  id: string;
  usedCount: number;
  createdAt?: string;
  updatedAt?: string;
}
