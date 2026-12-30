export type CourierName =
  | "BLUE_DART"
  | "DELHIVERY"
  | "DTDC"
  | "EKART"
  | "ECOM_EXPRESS"
  | "INDIA_POST"
  | "XPRESSBEES";

export interface CourierOption {
  label: string;
  value: CourierName;
}

export const courierNames: CourierOption[] = [
  { label: "Blue Dart", value: "BLUE_DART" },
  { label: "Delhivery", value: "DELHIVERY" },
  { label: "DTDC", value: "DTDC" },
  { label: "Ekart", value: "EKART" },
  { label: "Ecom Express", value: "ECOM_EXPRESS" },
  { label: "India Post", value: "INDIA_POST" },
  { label: "Xpressbees", value: "XPRESSBEES" },
];