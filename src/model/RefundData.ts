
export type RefundStatus =
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "PROCESSING"
  | "COMPLETED"
  | "FAILED";

export type RefundTransactionStatus =
  | "INITIATED"
  | "SUCCESS"
  | "FAILED";

export type RefundPaymentMethod =
  | "UPI"
  | "CREDIT_CARD"
  | "DEBIT_CARD"
  | "NET_BANKING"
  | "WALLET"
  | "COD";

/**
 * Original payment details from the successful payment record.
 * These details are read-only for admin refund processing.
 */
export type OriginalPaymentDetails = {
  paymentMethod: RefundPaymentMethod;
  transactionId?: string;
  paymentProvider?: string;
  maskedAccount?: string;
  bankName?: string;
  walletName?: string;
};

/**
 * COD does not have an original online payment source.
 * Customer payout details are required separately.
 */
export type CustomerRefundDestination = {
  method: "UPI" | "BANK_ACCOUNT";
  accountHolderName: string;
  upiId?: string;
  bankName?: string;
  accountNumberMasked?: string;
  ifscCode?: string;
  verified: boolean;
};

export type RefundTimeline = {
  id: string;
  status: RefundStatus;
  description: string;
  createdAt: string;
  createdBy: string;
};

export type RefundTransaction = {
  id: string;
  refundId: string;
  attemptNumber: number;
  gatewayName: string;
  transactionId: string;
  gatewayRefundId: string;
  paymentMethod: RefundPaymentMethod;
  amount: number;
  status: RefundTransactionStatus;
  responseCode?: string;
  responseMessage?: string;
  failureReason?: string;
  initiatedAt: string;
  completedAt?: string;
};

export type RefundRequest = {
  id: string;
  returnId: string;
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

  // Original order payment information
  paymentMethod: string;
  paymentStatus: string;
  originalTransactionId?: string;

  // Detailed original payment source
  originalPaymentDetails?: OriginalPaymentDetails;

  // Refund method is derived from original payment.
  // It should not be manually changed by admin.
  refundMethod?: RefundPaymentMethod;

  // Masked original payment destination.
  refundDestination?: string;

  // Only required for COD refunds.
  customerRefundDestination?: CustomerRefundDestination;

  requestDate: string;
  status: RefundStatus;

  transactionId?: string;
  gatewayRefundId?: string;
  failureReason?: string;
  rejectionReason?: string;

  approvedAt?: string;
  processedAt?: string;
  completedAt?: string;

  transactions?: RefundTransaction[];
  timeline: RefundTimeline[];
};

export const refundStatuses: RefundStatus[] = [
  "PENDING",
  "APPROVED",
  "REJECTED",
  "PROCESSING",
  "COMPLETED",
  "FAILED",
];

export const initialRefunds: RefundRequest[] = [
  // =====================================================
  // UPI REFUND
  // =====================================================
  {
    id: "REF-1001",
    returnId: "RET-1004",
    orderId: "ORD-2024",

    customerId: "CUS-1004",
    customer: "Rahul Sharma",
    email: "rahul@example.com",
    phone: "+91 9876543210",

    productId: "PRD-1004",
    product: "Wireless Headphones",
    sku: "WH-1004",
    quantity: 1,

    orderAmount: 4999,
    refundAmount: 4999,

    paymentMethod: "UPI",
    paymentStatus: "Paid",
    originalTransactionId: "TXN-ORIGINAL-1001",

    originalPaymentDetails: {
      paymentMethod: "UPI",
      transactionId: "TXN-ORIGINAL-1001",
      paymentProvider: "PhonePe",
      maskedAccount: "rahul@upi",
    },

    refundMethod: "UPI",
    refundDestination: "rahul@upi",

    requestDate: "2026-12-20T10:30:00.000Z",
    status: "PENDING",

    transactions: [],

    timeline: [
      {
        id: "RT-1001",
        status: "PENDING",
        description:
          "Refund record created after return pickup confirmation.",
        createdAt: "2026-12-20T10:30:00.000Z",
        createdBy: "System",
      },
    ],
  },

  // =====================================================
  // CREDIT CARD REFUND
  // =====================================================
  {
    id: "REF-1002",
    returnId: "RET-1006",
    orderId: "ORD-2025",

    customerId: "CUS-1005",
    customer: "Priya Verma",
    email: "priya@example.com",
    phone: "+91 9876543211",

    productId: "PRD-1005",
    product: "Smart Watch",
    sku: "SW-1005",
    quantity: 1,

    orderAmount: 6999,
    refundAmount: 6999,

    paymentMethod: "Credit Card",
    paymentStatus: "Paid",
    originalTransactionId: "TXN-ORIGINAL-1002",

    originalPaymentDetails: {
      paymentMethod: "CREDIT_CARD",
      transactionId: "TXN-ORIGINAL-1002",
      paymentProvider: "HDFC Bank",
      bankName: "HDFC Bank",
      maskedAccount: "**** **** **** 4242",
    },

    refundMethod: "CREDIT_CARD",
    refundDestination: "**** **** **** 4242",

    requestDate: "2026-12-21T09:15:00.000Z",
    status: "APPROVED",
    approvedAt: "2026-12-21T11:00:00.000Z",

    transactions: [],

    timeline: [
      {
        id: "RT-1002",
        status: "PENDING",
        description: "Refund request created.",
        createdAt: "2026-12-21T09:15:00.000Z",
        createdBy: "System",
      },
      {
        id: "RT-1003",
        status: "APPROVED",
        description: "Refund request approved by admin.",
        createdAt: "2026-12-21T11:00:00.000Z",
        createdBy: "Admin",
      },
    ],
  },

  // =====================================================
  // NET BANKING REFUND
  // =====================================================
  {
    id: "REF-1003",
    returnId: "RET-1007",
    orderId: "ORD-2026",

    customerId: "CUS-1006",
    customer: "Amit Singh",
    email: "amit@example.com",
    phone: "+91 9876543212",

    productId: "PRD-1006",
    product: "Bluetooth Speaker",
    sku: "BS-1006",
    quantity: 1,

    orderAmount: 2999,
    refundAmount: 2999,

    paymentMethod: "Net Banking",
    paymentStatus: "Paid",
    originalTransactionId: "TXN-ORIGINAL-1003",

    originalPaymentDetails: {
      paymentMethod: "NET_BANKING",
      transactionId: "TXN-ORIGINAL-1003",
      paymentProvider: "HDFC Bank",
      bankName: "HDFC Bank",
      maskedAccount: "A/C ending 6789",
    },

    refundMethod: "NET_BANKING",
    refundDestination: "A/C ending 6789",

    requestDate: "2026-12-22T08:45:00.000Z",
    status: "PROCESSING",
    approvedAt: "2026-12-22T09:30:00.000Z",
    processedAt: "2026-12-22T10:00:00.000Z",

    transactions: [
      {
        id: "RFTXN-1001",
        refundId: "REF-1003",
        attemptNumber: 1,
        gatewayName: "Mock Payment Gateway",
        transactionId: "MTXN-1003",
        gatewayRefundId: "MREF-1003",
        paymentMethod: "NET_BANKING",
        amount: 2999,
        status: "INITIATED",
        responseMessage: "Refund transaction initiated.",
        initiatedAt: "2026-12-22T10:00:00.000Z",
      },
    ],

    timeline: [
      {
        id: "RT-1004",
        status: "PENDING",
        description: "Refund request created.",
        createdAt: "2026-12-22T08:45:00.000Z",
        createdBy: "System",
      },
      {
        id: "RT-1005",
        status: "APPROVED",
        description: "Refund approved by admin.",
        createdAt: "2026-12-22T09:30:00.000Z",
        createdBy: "Admin",
      },
      {
        id: "RT-1006",
        status: "PROCESSING",
        description: "Mock gateway transaction initiated.",
        createdAt: "2026-12-22T10:00:00.000Z",
        createdBy: "Admin",
      },
    ],
  },

  // =====================================================
  // FAILED UPI REFUND
  // =====================================================
  {
    id: "REF-1004",
    returnId: "RET-1008",
    orderId: "ORD-2027",

    customerId: "CUS-1007",
    customer: "Neha Gupta",
    email: "neha@example.com",
    phone: "+91 9876543213",

    productId: "PRD-1007",
    product: "USB Keyboard",
    sku: "KB-1007",
    quantity: 1,

    orderAmount: 1499,
    refundAmount: 1499,

    paymentMethod: "UPI",
    paymentStatus: "Paid",
    originalTransactionId: "TXN-ORIGINAL-1004",

    originalPaymentDetails: {
      paymentMethod: "UPI",
      transactionId: "TXN-ORIGINAL-1004",
      paymentProvider: "Google Pay",
      maskedAccount: "neha@upi",
    },

    refundMethod: "UPI",
    refundDestination: "neha@upi",

    requestDate: "2026-12-23T07:30:00.000Z",
    status: "FAILED",
    failureReason: "Mock gateway rejected the refund request.",

    transactions: [
      {
        id: "RFTXN-1002",
        refundId: "REF-1004",
        attemptNumber: 1,
        gatewayName: "Mock Payment Gateway",
        transactionId: "MTXN-1004",
        gatewayRefundId: "MREF-1004",
        paymentMethod: "UPI",
        amount: 1499,
        status: "FAILED",
        responseCode: "MOCK_500",
        responseMessage: "Refund transaction failed.",
        failureReason: "Mock gateway rejected the refund request.",
        initiatedAt: "2026-12-23T08:00:00.000Z",
        completedAt: "2026-12-23T08:30:00.000Z",
      },
    ],

    timeline: [
      {
        id: "RT-1007",
        status: "PENDING",
        description: "Refund request created.",
        createdAt: "2026-12-23T07:30:00.000Z",
        createdBy: "System",
      },
      {
        id: "RT-1008",
        status: "FAILED",
        description: "Mock payment gateway transaction failed.",
        createdAt: "2026-12-23T08:30:00.000Z",
        createdBy: "System",
      },
    ],
  },

  // =====================================================
  // COD REFUND - CUSTOMER PAYOUT DESTINATION REQUIRED
  // =====================================================
  {
    id: "REF-1005",
    returnId: "RET-1009",
    orderId: "ORD-2028",

    customerId: "CUS-1008",
    customer: "Vikas Kumar",
    email: "vikas@example.com",
    phone: "+91 9876543214",

    productId: "PRD-1008",
    product: "Laptop Stand",
    sku: "LS-1008",
    quantity: 1,

    orderAmount: 1999,
    refundAmount: 1999,

    paymentMethod: "COD",
    paymentStatus: "Paid",

    // COD has no online original transaction ID.
    originalPaymentDetails: {
      paymentMethod: "COD",
    },

    // COD payout is a separate customer destination.
    customerRefundDestination: {
      method: "UPI",
      accountHolderName: "Vikas Kumar",
      upiId: "vikas@upi",
      verified: true,
    },

    requestDate: "2026-12-24T09:00:00.000Z",
    status: "PENDING",

    transactions: [],

    timeline: [
      {
        id: "RT-1009",
        status: "PENDING",
        description:
          "COD refund request created. Customer payout details are available for verification.",
        createdAt: "2026-12-24T09:00:00.000Z",
        createdBy: "System",
      },
    ],
  },
];

// =====================================================
// STORAGE
// =====================================================

export const REFUNDS_STORAGE_KEY = "admin_refunds_v1";

// =====================================================
// FORMAT HELPERS
// =====================================================

export const formatRefundCurrency = (amount: number): string => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);
};

export const formatRefundDate = (date?: string): string => {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "—";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export const getRefundStatusLabel = (
  status: RefundStatus
): string => {
  const labels: Record<RefundStatus, string> = {
    PENDING: "Pending",
    APPROVED: "Approved",
    REJECTED: "Rejected",
    PROCESSING: "Processing",
    COMPLETED: "Completed",
    FAILED: "Failed",
  };

  return labels[status];
};
