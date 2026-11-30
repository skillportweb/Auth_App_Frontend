
export type CustomerStatus = "Active" | "Inactive";

export interface CustomerAddress {
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  landmark?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  addressType: "Home" | "Work" | "Other";
}

export default interface CustomerData {
  id: string;
  name: string;
  email: string;
  phone: string;
  orders: number;
  totalSpent: number;
  lastOrder: string;
  joinedDate: string;
  status: CustomerStatus;
  addresses: CustomerAddress[];
}
