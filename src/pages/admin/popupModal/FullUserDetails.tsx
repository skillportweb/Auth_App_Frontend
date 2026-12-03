
import {
  X,
  User,
  Mail,
  Phone,
  MapPin,
  CalendarDays,
  ShoppingBag,
  IndianRupee,
  UserCheck,
  UserX,
  Home,
  MapPinned,
} from "lucide-react";

import type { ReactNode } from "react";
import type  CustomerAddress from "@/model/CustomerData";
import type CustomerData from "@/model/CustomerData";

interface FullUserDetailsProps {
  customer: CustomerData | null;
  open: boolean;
  onClose: () => void;
}

// Return null when value is missing
const getDisplayValue = (value: unknown): string => {
  if (value === undefined || value === null || value === "") {
    return "null";
  }

  return String(value);
};

// Format currency safely
const formatCurrency = (
  amount: number | null | undefined
): string => {
  if (amount === null || amount === undefined) {
    return "null";
  }

  return `₹${amount.toLocaleString("en-IN")}`;
};

// Format date safely
const formatDate = (
  value: string | null | undefined
): string => {
  if (!value) return "null";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

// Get customer status
const getCustomerStatus = (
  customer: CustomerData
): "Active" | "Inactive" | null => {
  const status = customer.status ?? customer.accountStatus;

  if (typeof status === "string") {
    const normalizedStatus = status.toLowerCase();

    if (normalizedStatus === "active") return "Active";
    if (normalizedStatus === "inactive") return "Inactive";
  }

  if (typeof status === "number") {
    if (status === 0) return "Active";
    if (status === 1) return "Inactive";
  }

  const enabled =
    customer.enable ??
    customer.enabled ??
    customer.active;

  if (typeof enabled === "boolean") {
    return enabled ? "Active" : "Inactive";
  }

  return null;
};

// Generate initials
const getInitials = (name: string): string => {
  if (!name || name === "null") return "null";

  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
};

export default function FullUserDetails({
  customer,
  open,
  onClose,
}: FullUserDetailsProps) {
  if (!open || !customer) return null;

  const status = getCustomerStatus(customer);

  const customerName = getDisplayValue(customer.name);
  const customerEmail = getDisplayValue(customer.email);
  const customerPhone = getDisplayValue(
    customer.phone ??
    customer.phoneNumber ??
    customer.mobileNumber
  );

  const customerId = getDisplayValue(
    customer.userId ?? customer.id
  );

  const joinedDate = formatDate(
    customer.createdAt ??
    customer.createdDate ??
    customer.joinedDate ??
    customer.registrationDate ??
    null
  );

  const orders =
    customer.orders ??
    customer.totalOrders ??
    customer.orderCount ??
    null;

  const totalSpent =
    customer.totalSpent ??
    customer.totalAmountSpent ??
    null;

  const lastOrder =
    customer.lastOrder ??
    customer.lastOrderDate ??
    null;

  // Safely get customer addresses
  const addresses: CustomerAddress[] = Array.isArray(
    customer.addresses
  )
    ? customer.addresses
    : Array.isArray(customer.addressList)
      ? customer.addressList
      : Array.isArray(customer.userAddresses)
        ? customer.userAddresses
        : [];

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="full-user-details-title"
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-gray-200 bg-white shadow-2xl dark:border-white/10 dark:bg-[#11151d]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* HEADER */}

        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-white px-6 py-5 dark:border-white/10 dark:bg-[#11151d]">
          <div>
            <h2
              id="full-user-details-title"
              className="text-lg font-bold"
            >
              Full User Details
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              Complete information about this customer
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 hover:text-red-500 dark:hover:bg-white/5"
          >
            <X size={19} />
          </button>
        </div>

        <div className="space-y-6 p-6">
          {/* PROFILE */}

          <div className="flex flex-col gap-4 rounded-2xl border border-gray-200 bg-gray-50 p-5 sm:flex-row sm:items-center dark:border-white/10 dark:bg-white/[0.03]">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-orange-500/10 text-xl font-bold text-orange-500">
              {getInitials(customerName)}
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="text-lg font-bold">
                {customerName}
              </h3>

              <p className="mt-1 text-xs text-gray-500">
                Customer ID: {customerId}
              </p>

              {status ? (
                <span
                  className={`mt-2 inline-flex items-center gap-1 rounded-full px-3 py-1 text-[10px] font-semibold ${
                    status === "Active"
                      ? "bg-emerald-500/10 text-emerald-500"
                      : "bg-gray-200 text-gray-500 dark:bg-white/10"
                  }`}
                >
                  {status === "Active" ? (
                    <UserCheck size={12} />
                  ) : (
                    <UserX size={12} />
                  )}

                  {status}
                </span>
              ) : (
                <span className="mt-2 inline-flex rounded-full bg-gray-200 px-3 py-1 text-[10px] font-semibold text-gray-500 dark:bg-white/10">
                  null
                </span>
              )}
            </div>
          </div>

          {/* CUSTOMER INFORMATION */}

          <section>
            <div className="mb-4 flex items-center gap-2">
              <User size={18} className="text-orange-500" />

              <h3 className="text-sm font-bold">
                Personal Information
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <InfoItem
                icon={<User size={15} />}
                label="Full Name"
                value={customerName}
              />

              <InfoItem
                icon={<Mail size={15} />}
                label="Email Address"
                value={customerEmail}
              />

              <InfoItem
                icon={<Phone size={15} />}
                label="Phone Number"
                value={customerPhone}
              />

              <InfoItem
                icon={<CalendarDays size={15} />}
                label="Joined Date"
                value={joinedDate}
              />
            </div>
          </section>

          <Divider />

          {/* ORDER INFORMATION */}

          <section>
            <div className="mb-4 flex items-center gap-2">
              <ShoppingBag
                size={18}
                className="text-orange-500"
              />

              <h3 className="text-sm font-bold">
                Order Information
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <StatItem
                label="Total Orders"
                value={
                  orders !== null
                    ? String(orders)
                    : "null"
                }
                icon={<ShoppingBag size={17} />}
              />

              <StatItem
                label="Total Spent"
                value={formatCurrency(totalSpent)}
                icon={<IndianRupee size={17} />}
              />

              <StatItem
                label="Last Order"
                value={
                  lastOrder
                    ? formatDate(lastOrder)
                    : "null"
                }
                icon={<CalendarDays size={17} />}
              />
            </div>
          </section>

          <Divider />

          {/* ADDRESS INFORMATION */}

          <section>
            <div className="mb-4 flex items-center gap-2">
              <MapPinned
                size={18}
                className="text-orange-500"
              />

              <h3 className="text-sm font-bold">
                Saved Addresses
              </h3>

              <span className="rounded-full bg-orange-500/10 px-2 py-0.5 text-[10px] font-semibold text-orange-500">
                {addresses.length}
              </span>
            </div>

            {addresses.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {addresses.map((address, index) => (
                  <AddressCard
                    key={`${customerId}-address-${index}`}
                    address={address}
                    index={index}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-gray-300 py-8 text-center dark:border-white/10">
                <MapPin
                  size={25}
                  className="mx-auto text-gray-400"
                />

                <p className="mt-2 text-xs font-semibold">
                  No address available
                </p>

                <p className="mt-1 text-[10px] text-gray-500">
                  This customer has not added any address.
                </p>
              </div>
            )}
          </section>
        </div>

        {/* FOOTER */}

        <div className="flex justify-end border-t border-gray-200 px-6 py-4 dark:border-white/10">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-orange-500 px-6 py-2.5 text-xs font-semibold text-white transition hover:bg-orange-600"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

/* ADDRESS CARD */

function AddressCard({
  address,
  index,
}: {
  address: CustomerAddress;
  index: number;
}) {
  const fullName = getDisplayValue(
    address.fullName ??
    address.name ??
    address.recipientName
  );

  const addressType = getDisplayValue(
    address.addressType ?? address.type
  );

  const addressLine1 = getDisplayValue(
    address.addressLine1 ??
    address.address ??
    address.street
  );

  const addressLine2 = getDisplayValue(
    address.addressLine2
  );

  const landmark = getDisplayValue(
    address.landmark
  );

  const city = address.city;
  const state = address.state;

  const postalCode = getDisplayValue(
    address.postalCode ??
    address.zipCode ??
    address.pincode
  );

  const country = getDisplayValue(address.country);

  const phone = getDisplayValue(
    address.phone ?? address.mobileNumber
  );

  const locationParts = [
    city,
    state,
    postalCode,
  ].filter(
    (value): value is string =>
      value !== undefined &&
      value !== null &&
      value !== ""
  );

  const location =
    locationParts.length > 0
      ? locationParts.join(", ")
      : "null";

  return (
    <div className="rounded-xl border border-gray-200 p-4 dark:border-white/10">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Home
            size={16}
            className="text-orange-500"
          />

          <span className="text-xs font-semibold">
            Address {index + 1}
          </span>
        </div>

        <span className="rounded-full bg-orange-500/10 px-2.5 py-1 text-[9px] font-semibold text-orange-500">
          {addressType}
        </span>
      </div>

      <p className="text-xs font-semibold">
        {fullName}
      </p>

      <div className="mt-3 flex items-start gap-2 text-xs leading-5 text-gray-500 dark:text-gray-400">
        <MapPin
          size={15}
          className="mt-0.5 shrink-0 text-orange-500"
        />

        <div className="min-w-0 break-words">
          <p>{addressLine1}</p>
          <p>{addressLine2}</p>
          <p>
            {landmark !== "null"
              ? `Near ${landmark}`
              : "null"}
          </p>
          <p>{location}</p>
          <p>{country}</p>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-2 border-t border-gray-100 pt-3 text-xs text-gray-500 dark:border-white/10 dark:text-gray-400">
        <Phone size={13} />
        {phone}
      </div>
    </div>
  );
}

/* REUSABLE INFO ITEM */

function InfoItem({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-gray-200 p-4 dark:border-white/10">
      <div className="mt-0.5 text-orange-500">
        {icon}
      </div>

      <div className="min-w-0">
        <p className="text-[10px] text-gray-500">
          {label}
        </p>

        <p className="mt-1 break-words text-xs font-semibold">
          {value}
        </p>
      </div>
    </div>
  );
}

/* REUSABLE STAT ITEM */

function StatItem({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-gray-200 p-4 dark:border-white/10">
      <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-orange-500/10 text-orange-500">
        {icon}
      </div>

      <p className="text-[10px] text-gray-500">
        {label}
      </p>

      <p className="mt-1 break-words text-sm font-bold">
        {value}
      </p>
    </div>
  );
}

/* DIVIDER */

function Divider() {
  return (
    <div className="border-t border-gray-200 dark:border-white/10" />
  );
}
