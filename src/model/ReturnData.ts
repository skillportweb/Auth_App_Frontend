
export type ReturnStatus =
  | "REQUESTED"
  | "APPROVED"
  | "REJECTED"
  | "PICKUP_SCHEDULED"
  | "PICKED_UP"
  | "IN_TRANSIT"
  | "RECEIVED"
  | "INSPECTION_PENDING"
  | "INSPECTION_PASSED"
  | "INSPECTION_FAILED"
  | "REFUND_ELIGIBLE"
  | "CLOSED";

export interface ReturnTimeline {
  id: string;
  status: ReturnStatus;
  description: string;
  createdAt: string;
  createdBy: string;
}

export interface ReturnRequest {
  id: string;
  orderId: string;

  customerId: string;
  customer: string;
  email: string;
  phone: string;

  productId: string;
  product: string;
  sku: string;
  productImage?: string;
  quantity: number;

  orderAmount: number;
  refundAmount: number;

  reason: string;
  description: string;
  evidenceImages: string[];

  requestDate: string;
  status: ReturnStatus;

  rejectionReason?: string;

  courierName?: string;
  trackingNumber?: string;
  pickupDate?: string;
  pickedUpAt?: string;
  receivedAt?: string;

  inspectionCondition?: string;
  inspectionRemarks?: string;
  inspectedAt?: string;
  inspectedBy?: string;

  refundId?: string;

  timeline: ReturnTimeline[];
}

export const returnStatuses: ReturnStatus[] = [
  "REQUESTED",
  "APPROVED",
  "REJECTED",
  "PICKUP_SCHEDULED",
  "PICKED_UP",
  "IN_TRANSIT",
  "RECEIVED",
  "INSPECTION_PENDING",
  "INSPECTION_PASSED",
  "INSPECTION_FAILED",
  "REFUND_ELIGIBLE",
  "CLOSED",
];

export const initialReturns: ReturnRequest[] = [
  {
    id: "RET-1001",
    orderId: "ORD-1001",

    customerId: "CUS-1001",
    customer: "Rahul Sharma",
    email: "rahul@example.com",
    phone: "+91 98765 43210",

    productId: "PRD-1001",
    product: "Premium Almonds",
    sku: "ALMOND-001",
    quantity: 1,

    orderAmount: 800,
    refundAmount: 800,

    reason: "Damaged Product",
    description:
      "Product packaging was damaged when the customer received the order.",

    evidenceImages: [],

    requestDate: "2026-12-20",
    status: "REQUESTED",

    timeline: [
      {
        id: "TL-1001",
        status: "REQUESTED",
        description: "Customer submitted a return request.",
        createdAt: "2026-12-20T10:30:00",
        createdBy: "Customer",
      },
    ],
  },
  {
    id: "RET-1002",
    orderId: "ORD-1002",

    customerId: "CUS-1002",
    customer: "Amit Verma",
    email: "amit@example.com",
    phone: "+91 98765 12345",

    productId: "PRD-1002",
    product: "Pure Cow Ghee",
    sku: "GHEE-001",
    quantity: 1,

    orderAmount: 1200,
    refundAmount: 1200,

    reason: "Wrong Product",
    description:
      "Customer received a different product than the one ordered.",

    evidenceImages: [],

    requestDate: "2026-12-21",
    status: "APPROVED",

    timeline: [
      {
        id: "TL-1002",
        status: "REQUESTED",
        description: "Customer submitted a return request.",
        createdAt: "2026-12-21T09:00:00",
        createdBy: "Customer",
      },
      {
        id: "TL-1003",
        status: "APPROVED",
        description: "Return request approved by admin.",
        createdAt: "2026-12-21T11:00:00",
        createdBy: "Admin",
      },
    ],
  },
  {
    id: "RET-1003",
    orderId: "ORD-1003",

    customerId: "CUS-1003",
    customer: "Priya Singh",
    email: "priya@example.com",
    phone: "+91 91234 56789",

    productId: "PRD-1003",
    product: "Pure Mustard Oil",
    sku: "MUSTARD-001",
    quantity: 2,

    orderAmount: 1000,
    refundAmount: 1000,

    reason: "Quality Issue",
    description:
      "Customer reported a quality issue with the received product.",

    evidenceImages: [],

    requestDate: "2026-12-22",
    status: "PICKUP_SCHEDULED",

    courierName: "Delhivery",
    trackingNumber: "DLV-RET-1003",
    pickupDate: "2026-12-30",

    timeline: [
      {
        id: "TL-1004",
        status: "REQUESTED",
        description: "Customer submitted a return request.",
        createdAt: "2026-12-22T08:30:00",
        createdBy: "Customer",
      },
      {
        id: "TL-1005",
        status: "APPROVED",
        description: "Return request approved.",
        createdAt: "2026-12-22T10:00:00",
        createdBy: "Admin",
      },
      {
        id: "TL-1006",
        status: "PICKUP_SCHEDULED",
        description: "Return pickup scheduled with Delhivery.",
        createdAt: "2026-12-22T12:00:00",
        createdBy: "Admin",
      },
    ],
  },
  {
    id: "RET-1004",
    orderId: "ORD-1004",

    customerId: "CUS-1004",
    customer: "Neha Gupta",
    email: "neha@example.com",
    phone: "+91 99887 76655",

    productId: "PRD-1004",
    product: "Premium Almonds",
    sku: "ALMOND-001",
    quantity: 1,

    orderAmount: 800,
    refundAmount: 800,

    reason: "Changed Mind",
    description:
      "Customer no longer requires the purchased product.",

    evidenceImages: [],

    requestDate: "2026-12-18",
    status: "PICKED_UP",

    courierName: "Blue Dart",
    trackingNumber: "BD-RET-1004",
    pickupDate: "2026-12-24",
    pickedUpAt: "2026-12-24T14:30:00",
    refundId: "REF-1001",

    timeline: [
      {
        id: "TL-1007",
        status: "REQUESTED",
        description: "Customer submitted a return request.",
        createdAt: "2026-12-18T09:00:00",
        createdBy: "Customer",
      },
      {
        id: "TL-1008",
        status: "APPROVED",
        description: "Return request approved.",
        createdAt: "2026-12-18T11:00:00",
        createdBy: "Admin",
      },
      {
        id: "TL-1009",
        status: "PICKUP_SCHEDULED",
        description: "Pickup scheduled with Blue Dart.",
        createdAt: "2026-12-19T10:00:00",
        createdBy: "Admin",
      },
      {
        id: "TL-1010",
        status: "PICKED_UP",
        description: "Courier pickup confirmed. Refund request created.",
        createdAt: "2026-12-24T14:30:00",
        createdBy: "Admin",
      },
    ],
  },
  {
    id: "RET-1005",
    orderId: "ORD-1005",

    customerId: "CUS-1005",
    customer: "Vikas Kumar",
    email: "vikas@example.com",
    phone: "+91 98760 12345",

    productId: "PRD-1005",
    product: "Pure Cow Ghee",
    sku: "GHEE-001",
    quantity: 1,

    orderAmount: 1200,
    refundAmount: 1200,

    reason: "Damaged Product",
    description:
      "The product container was damaged during transportation.",

    evidenceImages: [],

    requestDate: "2026-12-19",
    status: "REJECTED",

    rejectionReason:
      "The return request does not meet the return policy requirements.",

    timeline: [
      {
        id: "TL-1011",
        status: "REQUESTED",
        description: "Customer submitted a return request.",
        createdAt: "2026-12-19T09:00:00",
        createdBy: "Customer",
      },
      {
        id: "TL-1012",
        status: "REJECTED",
        description:
          "Return rejected because it does not meet the return policy.",
        createdAt: "2026-12-19T12:00:00",
        createdBy: "Admin",
      },
    ],
  },
];

export const formatReturnCurrency = (amount: number): string =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);

export const formatReturnDate = (date?: string): string => {
  if (!date) return "N/A";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return date;

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export const getReturnStatusLabel = (
  status: ReturnStatus
): string => {
  return status
    .split("_")
    .map(
      (word) =>
        word.charAt(0) + word.slice(1).toLowerCase()
    )
    .join(" ");
};
