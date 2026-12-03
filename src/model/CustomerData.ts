
export interface CustomerAddress {
  id?: string | null;
  fullName?: string | null;
  name?: string | null;
  recipientName?: string | null;

  phone?: string | null;
  mobileNumber?: string | null;

  addressLine1?: string | null;
  addressLine2?: string | null;
  address?: string | null;
  street?: string | null;
  landmark?: string | null;

  city?: string | null;
  state?: string | null;
  postalCode?: string | null;
  zipCode?: string | null;
  pincode?: string | null;
  country?: string | null;

  addressType?: string | null;
  type?: string | null;
}

export default interface CustomerData {
  id: string;
  userId?: string | null;

  name: string;
  fullName?: string | null;

  email: string;
  userEmail?: string | null;

  phone: string;
  phoneNumber?: string | null;
  mobileNumber?: string | null;

  enable?: boolean | null;
  enabled?: boolean | null;
  active?: boolean | null;

  status?: string | number | null;
  accountStatus?: string | null;

  createdAt?: string | null;
  createdDate?: string | null;
  joinedDate?: string | null;
  registrationDate?: string | null;

  orders?: number | null;
  totalOrders?: number | null;
  orderCount?: number | null;

  totalSpent?: number | null;
  totalAmountSpent?: number | null;

  lastOrder?: string | null;
  lastOrderDate?: string | null;

  addresses?: CustomerAddress[] | null;
  addressList?: CustomerAddress[] | null;
  userAddresses?: CustomerAddress[] | null;

  [key: string]: unknown;
}
