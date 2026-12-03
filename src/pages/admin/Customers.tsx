
import { useCallback, useEffect, useMemo, useState } from "react";
import FullUserDetails from "./popupModal/FullUserDetails";
import type  CustomerAddress from "@/model/CustomerData";
import type CustomerData from "@/model/CustomerData";

import {
  getAllCustomers,
  getCustomerById,
} from "@/services/Admin/CustomerService";

import {
  Search,
  Filter,
  Eye,
  Users,
  UserCheck,
  UserX,
  ShoppingBag,
  IndianRupee,
  Mail,
  Phone,
  CalendarDays,
  ChevronDown,
  UserPlus,
  MapPin,
  X,
  MapPinned,
  Home,
} from "lucide-react";

type StatusFilter = "All" | "Active" | "Inactive";

type ApiRecord = Record<string, unknown>;

const statusOptions: StatusFilter[] = [
  "All",
  "Active",
  "Inactive",
];

const getValue = (...values: unknown[]): unknown => {
  return values.find(
    (value) => value !== undefined && value !== null
  );
};

const getText = (...values: unknown[]): string => {
  const value = getValue(...values);

  if (value === undefined || value === null || value === "") {
    return "null";
  }

  return String(value);
};

const getNullableNumber = (...values: unknown[]): number | null => {
  const value = getValue(...values);

  if (value === undefined || value === null || value === "") {
    return null;
  }

  const number = Number(value);

  return Number.isFinite(number) ? number : null;
};

const formatDate = (value: unknown): string => {
  if (!value) return "null";

  const date = new Date(String(value));

  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getStatus = (user: ApiRecord): "Active" | "Inactive" | "" => {
  const rawStatus = getValue(
    user.status,
    user.accountStatus
  );

  if (typeof rawStatus === "string") {
    const status = rawStatus.toLowerCase();

    if (status === "active") return "Active";
    if (status === "inactive") return "Inactive";
  }

  if (typeof rawStatus === "number") {
    if (rawStatus === 0) return "Active";
    if (rawStatus === 1) return "Inactive";
  }

  const enabled = getValue(
    user.enable,
    user.enabled,
    user.active
  );

  if (typeof enabled === "boolean") {
    return enabled ? "Active" : "Inactive";
  }

  return "";
};

const mapAddress = (address: ApiRecord): CustomerAddress => ({
  id: getText(address.id),
  fullName: getText(
    address.fullName,
    address.name,
    address.recipientName
  ),
  phone: getText(
    address.phone,
    address.mobileNumber
  ),
  addressLine1: getText(
    address.addressLine1,
    address.address,
    address.street
  ),
  addressLine2: getText(address.addressLine2),
  landmark: getText(address.landmark),
  city: getText(address.city),
  state: getText(address.state),
  postalCode: getText(
    address.postalCode,
    address.zipCode,
    address.pincode
  ),
  country: getText(address.country),
  addressType: getText(
    address.addressType,
    address.type
  ),
});

const mapCustomer = (user: ApiRecord): CustomerData => {
  const rawAddresses = getValue(
    user.addresses,
    user.addressList,
    user.userAddresses
  );

  const addresses = Array.isArray(rawAddresses)
    ? rawAddresses.map((address) =>
        mapAddress(address as ApiRecord)
      )
    : [];

  const createdAt = getValue(
    user.createdAt,
    user.createdDate,
    user.joinedDate,
    user.registrationDate
  );

  const lastOrder = getValue(
    user.lastOrder,
    user.lastOrderDate
  );

  return {
    ...user,

    id: getText(user.id, user.userId),
    userId: getText(user.userId, user.id),

    name: getText(user.name, user.fullName),
    email: getText(user.email, user.userEmail),

    phone: getText(
      user.phone,
      user.phoneNumber,
      user.mobileNumber
    ),

    enable: typeof user.enable === "boolean"
      ? user.enable
      : null,

    status: getValue(
      user.status,
      user.accountStatus
    ) as string | number | null,

    accountStatus: getValue(
      user.accountStatus
    ) as string | null,

    createdAt: createdAt ? String(createdAt) : null,

    joinedDate: createdAt
      ? formatDate(createdAt)
      : "null",

    orders: getNullableNumber(
      user.orders,
      user.totalOrders,
      user.orderCount
    ),

    totalSpent: getNullableNumber(
      user.totalSpent,
      user.totalAmountSpent
    ),

    lastOrder: lastOrder
      ? formatDate(lastOrder)
      : "null",

    addresses,
  } as CustomerData;
};

const extractCustomers = (response: unknown): ApiRecord[] => {
  let result: unknown = response;

  // Handle common API response formats
  if (result && typeof result === "object") {
    const data = result as ApiRecord;

    if (data.data !== undefined) {
      result = data.data;
    } else if (data.users !== undefined) {
      result = data.users;
    } else if (data.content !== undefined) {
      result = data.content;
    }
  }

  // Handle nested data response
  if (result && typeof result === "object" && !Array.isArray(result)) {
    const data = result as ApiRecord;

    if (data.users !== undefined) result = data.users;
    else if (data.content !== undefined) result = data.content;
  }

  if (Array.isArray(result)) {
    return result as ApiRecord[];
  }

  if (result && typeof result === "object") {
    return [result as ApiRecord];
  }

  return [];
};

export default function Customers() {
  const [customers, setCustomers] = useState<CustomerData[]>([]);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("All");

  const [showFilter, setShowFilter] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [addressCustomer, setAddressCustomer] =
    useState<CustomerData | null>(null);

  const [detailsCustomer, setDetailsCustomer] =
    useState<CustomerData | null>(null);

  const [detailLoading, setDetailLoading] = useState(false);

  // GET ALL CUSTOMERS
  const fetchCustomers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAllCustomers();

      const customerList = extractCustomers(response);

      setCustomers(customerList.map(mapCustomer));
    } catch (err: unknown) {
      console.error("Failed to fetch customers:", err);

      const errorMessage =
        (err as {
          response?: {
            data?: {
              message?: string;
            };
          };
        })?.response?.data?.message;

      setError(
        errorMessage || "Unable to load customers. Please try again."
      );

      setCustomers([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  // GET CUSTOMER BY ID
  const fetchCustomerDetails = async (
    userId: string
  ): Promise<CustomerData | null> => {
    try {
      setDetailLoading(true);

      const response = await getCustomerById(userId);

      const customerList = extractCustomers(response);

      if (customerList.length > 0) {
        return mapCustomer(customerList[0]);
      }

      return null;
    } catch (err) {
      console.error("Failed to fetch customer details:", err);
      return null;
    } finally {
      setDetailLoading(false);
    }
  };

  // VIEW CUSTOMER DETAILS
  const handleViewDetails = async (customer: CustomerData) => {
    setDetailsCustomer(customer);

    const userId = customer.userId || customer.id;

    if (!userId || userId === "null") return;

    const latestCustomer = await fetchCustomerDetails(userId);

    if (latestCustomer) {
      setDetailsCustomer(latestCustomer);
    }
  };

  // VIEW CUSTOMER ADDRESS
  const handleViewAddress = async (customer: CustomerData) => {
    setAddressCustomer(customer);

    const userId = customer.userId || customer.id;

    if (!userId || userId === "null") return;

    const latestCustomer = await fetchCustomerDetails(userId);

    if (latestCustomer) {
      setAddressCustomer(latestCustomer);
    }
  };

  // SEARCH AND FILTER
  const filteredCustomers = useMemo(() => {
    const searchValue = search.toLowerCase().trim();

    return customers.filter((customer) => {
      const matchesSearch = [
        customer.id,
        customer.name,
        customer.email,
        customer.phone,
      ].some((value) =>
        String(value ?? "").toLowerCase().includes(searchValue)
      );

      const matchesStatus =
        statusFilter === "All" ||
        getStatus(customer as ApiRecord) === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [customers, search, statusFilter]);

  // STATS
  const activeCustomers = customers.filter(
    (customer) =>
      getStatus(customer as ApiRecord) === "Active"
  ).length;

  const newCustomers = customers.filter((customer) => {
    if (!customer.createdAt) return false;

    const joinedDate = new Date(customer.createdAt);
    const difference =
      Date.now() - joinedDate.getTime();

    return (
      !Number.isNaN(joinedDate.getTime()) &&
      difference >= 0 &&
      difference <= 30 * 24 * 60 * 60 * 1000
    );
  }).length;

  const availableOrders = customers
    .map((customer) => customer.orders)
    .filter((value): value is number => value != null);

  const availableRevenue = customers
    .map((customer) => customer.totalSpent)
    .filter((value): value is number => value != null);

  const totalOrders =
    availableOrders.length > 0
      ? availableOrders.reduce((total, value) => total + value, 0)
      : null;

  const totalRevenue =
    availableRevenue.length > 0
      ? availableRevenue.reduce((total, value) => total + value, 0)
      : null;

  const stats = [
    {
      title: "Total Customers",
      value: customers.length,
      subtitle: "Registered customers",
      icon: Users,
      color: "text-orange-500 bg-orange-500/10",
    },
    {
      title: "Active Customers",
      value: activeCustomers,
      subtitle: "Currently active",
      icon: UserCheck,
      color: "text-emerald-500 bg-emerald-500/10",
    },
    {
      title: "New Customers",
      value: newCustomers,
      subtitle: "Joined recently",
      icon: UserPlus,
      color: "text-blue-500 bg-blue-500/10",
    },
    {
      title: "Total Revenue",
      value:
        totalRevenue !== null
          ? `₹${totalRevenue.toLocaleString("en-IN")}`
          : "null",
      subtitle:
        totalOrders !== null
          ? `${totalOrders} total orders`
          : "null",
      icon: IndianRupee,
      color: "text-purple-500 bg-purple-500/10",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 dark:bg-[#08090b] dark:text-white">
      <div className="mx-auto max-w-[1600px]">

        {/* HEADER */}
        <div className="mb-7">
          <div className="mb-2 flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-500/10 text-orange-500">
              <Users size={19} />
            </div>

            <span className="text-[12px] font-semibold text-orange-500">
              Store Management
            </span>
          </div>

          <h1 className="text-[28px] font-bold tracking-tight sm:text-[34px]">
            Customers
          </h1>

          <p className="mt-2 text-[12px] text-gray-500 dark:text-gray-400">
            Manage and monitor your store customers.
          </p>
        </div>

        {/* STATS */}
        <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-white/10 dark:bg-[#0d1017]"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[12px] text-gray-500 dark:text-gray-400">
                      {item.title}
                    </p>

                    <h2 className="mt-2 text-[22px] font-bold">
                      {item.value}
                    </h2>

                    <p className="mt-1 text-[10px] text-gray-500">
                      {item.subtitle}
                    </p>
                  </div>

                  <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${item.color}`}>
                    <Icon size={22} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* SEARCH AND FILTER */}
        <div className="mb-7 rounded-2xl border border-gray-200 bg-white p-4 dark:border-white/10 dark:bg-[#0d1017]">
          <div className="flex flex-col gap-3 xl:flex-row">
            <div className="relative flex-1">
              <Search
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by customer, email, phone or ID..."
                className="h-12 w-full rounded-xl border border-gray-200 bg-gray-50 pl-11 pr-4 text-[12px] text-gray-900 outline-none placeholder:text-gray-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10 dark:border-white/10 dark:bg-white/[0.03] dark:text-white"
              />
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => setShowFilter((prev) => !prev)}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-5 text-[12px] font-medium text-gray-700 hover:border-orange-300 hover:text-orange-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-gray-300 xl:w-auto"
              >
                <Filter size={17} />
                Filter
                <ChevronDown size={15} />
              </button>

              {showFilter && (
                <div className="absolute right-0 top-14 z-50 w-56 rounded-xl border border-gray-200 bg-white p-3 shadow-xl dark:border-white/10 dark:bg-[#11151d]">
                  <p className="mb-2 px-2 text-[10px] font-semibold uppercase tracking-wide text-gray-400">
                    Customer Status
                  </p>

                  <div className="space-y-1">
                    {statusOptions.map((status) => (
                      <button
                        key={status}
                        type="button"
                        onClick={() => {
                          setStatusFilter(status);
                          setShowFilter(false);
                        }}
                        className={`w-full rounded-lg px-3 py-2.5 text-left text-[12px] transition-colors ${
                          statusFilter === status
                            ? "bg-orange-500/10 text-orange-500"
                            : "text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-white/5"
                        }`}
                      >
                        {status}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setStatusFilter("All");
                      setSearch("");
                      setShowFilter(false);
                    }}
                    className="mt-3 w-full rounded-lg border border-gray-200 px-3 py-2 text-[12px] font-medium text-gray-600 hover:border-orange-300 hover:text-orange-500 dark:border-white/10 dark:text-gray-300"
                  >
                    Clear Filters
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2 text-[10px] text-gray-500 dark:text-gray-400">
            <span>Status:</span>

            <span className="rounded-full bg-orange-500/10 px-3 py-1 font-medium text-orange-500">
              {statusFilter}
            </span>

            <span>• {filteredCustomers.length} customers</span>

            <button
              type="button"
              onClick={fetchCustomers}
              className="ml-auto text-orange-500 hover:text-orange-600"
            >
              Refresh
            </button>
          </div>
        </div>

        {/* CUSTOMER TABLE */}
        <div className="rounded-2xl border border-gray-200 bg-white dark:border-white/10 dark:bg-[#0d1017]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1350px] border-collapse">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50 dark:border-white/10 dark:bg-white/[0.025]">
                  {[
                    "Customer",
                    "Contact",
                    "Orders",
                    "Total Spent",
                    "Last Order",
                    "Status",
                    "Joined",
                    "Address",
                    "Action",
                  ].map((heading) => (
                    <th
                      key={heading}
                      className={`px-5 py-4 text-[10px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 ${
                        heading === "Action" ? "text-right" : "text-left"
                      }`}
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={9} className="px-5 py-16 text-center text-[13px]  text-gray-500">
                      Loading customers...
                    </td>
                  </tr>
                ) : error ? (
                  <tr>
                    <td colSpan={9} className="px-5 py-16 text-center">
                      <p className="text-[13px] font-semibold text-red-500">
                        {error}
                      </p>

                      <button
                        type="button"
                        onClick={fetchCustomers}
                        className="mt-3 rounded-lg bg-orange-500 px-4 py-2 text-[11px] font-semibold text-white"
                      >
                        Retry
                      </button>
                    </td>
                  </tr>
                ) : filteredCustomers.length > 0 ? (
                  filteredCustomers.map((customer) => {
                    const status = getStatus(customer as ApiRecord);

                    return (
                      <tr
                        key={customer.id}
                        className="border-b border-gray-100 transition-colors last:border-b-0 hover:bg-orange-50/50 dark:border-white/5 dark:hover:bg-orange-500/[0.03]"
                      >
                        {/* CUSTOMER */}
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-orange-500/10 text-[12px] font-bold text-orange-500">
                              {customer.name !== "null"
                                ? customer.name
                                    .split(" ")
                                    .map((name) => name[0])
                                    .join("")
                                    .slice(0, 2)
                                : "null"}
                            </div>

                            <div>
                              <h3 className="text-[12px] font-semibold">
                                {customer.name}
                              </h3>

                              <span className="text-[10px] text-gray-500">
                                {customer.id}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* CONTACT */}
                        <td className="px-5 py-4">
                          <div className="space-y-1">
                            <div className="flex items-center gap-1.5">
                              <Mail size={12} className="text-gray-400" />
                              <span className="text-[11px] text-gray-600 dark:text-gray-300">
                                {customer.email}
                              </span>
                            </div>

                            <div className="flex items-center gap-1.5">
                              <Phone size={12} className="text-gray-400" />
                              <span className="text-[10px] text-gray-500">
                                {customer.phone}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* ORDERS */}
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-500/10 text-purple-500">
                              <ShoppingBag size={15} />
                            </div>

                            <div>
                              <p className="text-[12px] font-semibold">
                                {customer.orders ?? "null"}
                              </p>

                              <p className="text-[10px] text-gray-500">
                                {customer.orders != null ? "orders" : "null"}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* TOTAL SPENT */}
                        <td className="px-5 py-4">
                          {customer.totalSpent != null ? (
                            <>
                              <div className="flex items-center gap-1">
                                <IndianRupee size={13} className="text-emerald-500" />

                                <p className="text-[12px] font-semibold">
                                  {customer.totalSpent.toLocaleString("en-IN")}
                                </p>
                              </div>

                              <p className="mt-1 text-[10px] text-gray-500">
                                total spent
                              </p>
                            </>
                          ) : (
                            <span className="text-[12px]">null</span>
                          )}
                        </td>

                        {/* LAST ORDER */}
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-1.5">
                            <CalendarDays size={13} className="text-gray-400" />

                            <p className="text-[12px] text-gray-500 dark:text-gray-400">
                              {customer.lastOrder
                                ? formatDate(customer.lastOrder)
                                : "null"}
                            </p>
                          </div>
                        </td>

                        {/* STATUS */}
                        <td className="px-5 py-4">
                          {status ? (
                            <span
                              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[9px] font-semibold ${
                                status === "Active"
                                  ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                                  : "border-gray-300 bg-gray-100 text-gray-500 dark:border-white/10 dark:bg-white/5 dark:text-gray-400"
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
                            <span className="text-[12px]">null</span>
                          )}
                        </td>

                        {/* JOINED */}
                        <td className="px-5 py-4">
                          <p className="text-[12px] text-gray-500 dark:text-gray-400">
                            {customer.joinedDate || "null"}
                          </p>
                        </td>

                        {/* ADDRESS */}
                        <td className="px-5 py-4">
                          <button
                            type="button"
                            onClick={() => handleViewAddress(customer)}
                            title="View customer address"
                            className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-gray-200 px-3 text-[11px] font-medium text-gray-600 transition-colors hover:border-orange-300 hover:bg-orange-500/5 hover:text-orange-500 dark:border-white/10 dark:text-gray-400 dark:hover:text-orange-400"
                          >
                            <MapPin size={15} />
                            Address

                            <span className="rounded-full bg-orange-500/10 px-1.5 py-0.5 text-[9px] text-orange-500">
                              {customer.addresses?.length ?? "null"}
                            </span>
                          </button>
                        </td>

                        {/* VIEW DETAILS */}
                        <td className="px-5 py-4">
                          <div className="flex justify-end">
                            <button
                              type="button"
                              onClick={() => handleViewDetails(customer)}
                              title="View full customer details"
                              className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition-colors hover:border-orange-300 hover:text-orange-500 dark:border-white/10 dark:text-gray-400"
                            >
                              <Eye size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={9} className="px-5 py-16 text-center">
                      <Users size={30} className="mx-auto text-orange-500" />

                      <h3 className="mt-5 text-[16px] font-bold">
                        No customers found
                      </h3>

                      <p className="mt-2 text-[12px] text-gray-500">
                        Try changing your search or filter.
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* FOOTER */}
          <div className="border-t border-gray-200 px-5 py-4 text-[12px] text-gray-500 dark:border-white/10">
            Showing {filteredCustomers.length} of {customers.length} customers
          </div>
        </div>
      </div>

      {/* ADDRESS MODAL */}
      {addressCustomer && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
          onClick={() => setAddressCustomer(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="customer-address-title"
            className="w-full max-w-[550px] rounded-2xl border border-gray-200 bg-white shadow-2xl dark:border-white/10 dark:bg-[#11151d]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* MODAL HEADER */}
            <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4 dark:border-white/10">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500/10 text-orange-500">
                  <MapPinned size={20} />
                </div>

                <div>
                  <h2 id="customer-address-title" className="text-[15px] font-bold">
                    Customer Address
                  </h2>

                  <p className="mt-0.5 text-[10px] text-gray-500">
                    {addressCustomer.name} · {addressCustomer.id}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setAddressCustomer(null)}
                aria-label="Close address modal"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 transition hover:bg-gray-100 hover:text-red-500 dark:hover:bg-white/5"
              >
                <X size={19} />
              </button>
            </div>

            {/* CUSTOMER CONTACT */}
            <div className="border-b border-gray-200 bg-gray-50 px-5 py-4 dark:border-white/10 dark:bg-white/[0.02]">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-orange-500/10 text-[13px] font-bold text-orange-500">
                  {addressCustomer.name !== "null"
                    ? addressCustomer.name
                        .split(" ")
                        .map((name) => name[0])
                        .join("")
                        .slice(0, 2)
                    : "null"}
                </div>

                <div className="min-w-0">
                  <p className="text-[13px] font-semibold">
                    {addressCustomer.name}
                  </p>

                  <p className="mt-1 break-all text-[11px] text-gray-500">
                    {addressCustomer.email}
                  </p>

                  <p className="mt-1 text-[11px] text-gray-500">
                    {addressCustomer.phone}
                  </p>
                </div>
              </div>
            </div>

            {/* ADDRESS LIST */}
            <div className="max-h-[55vh] space-y-4 overflow-y-auto p-5">
              {detailLoading ? (
                <p className="py-5 text-center text-[12px] text-gray-500">
                  Loading address...
                </p>
              ) : addressCustomer.addresses?.length ? (
                addressCustomer.addresses.map((address, index) => (
                  <div
                    key={`${addressCustomer.id}-${index}`}
                    className="rounded-xl border border-gray-200 p-4 dark:border-white/10"
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-500/10 text-orange-500">
                          <Home size={15} />
                        </div>

                        <span className="text-[12px] font-semibold">
                          Address {index + 1}
                        </span>
                      </div>

                      <span className="rounded-full bg-orange-500/10 px-3 py-1 text-[9px] font-semibold text-orange-500">
                        {address.addressType || "null"}
                      </span>
                    </div>

                    <div className="space-y-2 text-[11px] text-gray-600 dark:text-gray-300">
                      <p className="font-semibold text-gray-900 dark:text-white">
                        {address.fullName || "null"}
                      </p>

                      <p className="flex items-start gap-2">
                        <MapPin size={14} className="mt-0.5 shrink-0 text-orange-500" />

                        <span>
                          {address.addressLine1 || "null"}
                          {address.addressLine2 &&
                            address.addressLine2 !== "null" &&
                            `, ${address.addressLine2}`}
                          {address.landmark &&
                            address.landmark !== "null" &&
                            `, Near ${address.landmark}`}
                        </span>
                      </p>

                      <p className="pl-5">
                        {[
                          address.city,
                          address.state,
                          address.postalCode,
                        ]
                          .filter((value) => value && value !== "null")
                          .join(", ") || "null"}
                      </p>

                      <p className="pl-5">
                        {address.country || "null"}
                      </p>

                      <p className="flex items-center gap-2 pt-1">
                        <Phone size={13} className="text-gray-400" />
                        {address.phone || "null"}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-8 text-center">
                  <MapPin size={30} className="mx-auto text-gray-400" />

                  <p className="mt-3 text-[13px] font-semibold">
                    No address available
                  </p>

                  <p className="mt-1 text-[11px] text-gray-500">
                    This customer has not added an address.
                  </p>
                </div>
              )}
            </div>

            {/* FOOTER */}
            <div className="flex justify-end border-t border-gray-200 px-5 py-4 dark:border-white/10">
              <button
                type="button"
                onClick={() => setAddressCustomer(null)}
                className="rounded-xl bg-orange-500 px-5 py-2.5 text-[12px] font-semibold text-white transition hover:bg-orange-600"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FULL USER DETAILS MODAL */}
      {detailLoading && detailsCustomer && (
        <div className="fixed bottom-5 right-5 z-[110] rounded-lg bg-[#11151d] px-4 py-2 text-[11px] text-white shadow-lg">
          Loading customer details...
        </div>
      )}

      <FullUserDetails
        customer={detailsCustomer}
        open={detailsCustomer !== null}
        onClose={() => setDetailsCustomer(null)}
      />
    </div>
  );
}
