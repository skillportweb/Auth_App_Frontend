import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ShieldCheck,
  Smartphone,
  Wallet,
  QrCode,
  CheckCircle2,
  LockKeyhole,
  Package,
  Truck,
  MapPin,
  Check,
  ShoppingBag,
  RefreshCw,
  Copy,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import toast from "react-hot-toast";

import {
  products,
  ProductImage,
  type Product,
} from "@/pages/users/UserHome";

// Path apne project ke hisaab se badlo
import AddressFormModal, {
  type Address,
} from "@/pages/users/AddressFormModal.tsx";

/* ------------------------------------------------------------------ */
/* Config                                                              */
/* ------------------------------------------------------------------ */

// TODO: apni real merchant UPI ID yahan daalo
const MERCHANT_UPI_ID = "yourstore@upi";
const MERCHANT_NAME = "Dry Fruits Store";

const FREE_DELIVERY_THRESHOLD = 999;
const DELIVERY_FEE = 50;
const QR_VALIDITY_SECONDS = 5 * 60;

type PaymentMethod = "qr" | "upi" | "cod";

interface CartItem {
  product: Product;
  qty: number;
}

const formatPrice = (amount: number) =>
  `₹${amount.toLocaleString("en-IN")}`;

const formatTimer = (seconds: number) => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
};

const paymentOptions = [
  {
    id: "qr" as const,
    title: "Scan QR code",
    description: "Pay from any UPI app by scanning",
    icon: QrCode,
    badge: "Fastest",
  },
  {
    id: "upi" as const,
    title: "UPI ID",
    description: "Google Pay, PhonePe, Paytm, BHIM",
    icon: Smartphone,
  },
  {
    id: "cod" as const,
    title: "Cash on delivery",
    description: "Pay when your order arrives",
    icon: Wallet,
  },
];

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

export default function Payment() {
  const navigate = useNavigate();

  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("qr");
  const [upiId, setUpiId] = useState("");
  const [processing, setProcessing] = useState(false);

  // Address modal
  const [showAddressModal, setShowAddressModal] = useState(false);

  // Abhi demo address. API aane par yahan API ka address aayega.
  const [address, setAddress] = useState<Address>({
    id: "demo-address",
    fullName: "Demo Customer",
    phone: "+91 98765 43210",
    addressLine1: "Sample delivery address",
    addressLine2: "Sector 62",
    landmark: "",
    city: "Noida",
    state: "Uttar Pradesh",
    postalCode: "201301",
    country: "India",
    addressType: "Home",
    isDefault: true,
  });

  const handleSaveAddress = (updated: Address) => {
    // TODO: yahan address update API lagao, success par hi setAddress karo
    setAddress(updated);
    setShowAddressModal(false);
    toast.success("Address updated");
  };

  // QR countdown
  const [qrSeconds, setQrSeconds] = useState(QR_VALIDITY_SECONDS);
  const [qrKey, setQrKey] = useState(0);

  // Stable order id (also used in the QR note)
  const orderId = useMemo(
    () => `ORD-${Date.now().toString().slice(-6)}`,
    []
  );

  // Load cart from localStorage
  const [cart] = useState<Record<number, number>>(() => {
    try {
      return JSON.parse(localStorage.getItem("cart") || "{}");
    } catch {
      return {};
    }
  });

  const cartItems: CartItem[] = useMemo(
    () =>
      Object.entries(cart)
        .map(([id, qty]) => ({
          product: products.find((item) => item.id === Number(id))!,
          qty: Number(qty),
        }))
        .filter(
          (item) =>
            item.product && Number.isInteger(item.qty) && item.qty > 0
        ),
    [cart]
  );

  /* ---------------- Price calculations ---------------- */

  const itemCount = cartItems.reduce((t, i) => t + i.qty, 0);
  const sellingPrice = cartItems.reduce(
    (t, i) => t + i.product.price * i.qty,
    0
  );
  const mrpTotal = cartItems.reduce(
    (t, i) => t + i.product.oldPrice * i.qty,
    0
  );
  const discount = Math.max(0, mrpTotal - sellingPrice);
  const deliveryCharge =
    sellingPrice >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
  const totalAmount = sellingPrice + deliveryCharge;
  const savings = discount + (deliveryCharge === 0 ? DELIVERY_FEE : 0);

  const amountForFreeDelivery = Math.max(
    0,
    FREE_DELIVERY_THRESHOLD - sellingPrice
  );
  const freeDeliveryProgress = Math.min(
    100,
    Math.round((sellingPrice / FREE_DELIVERY_THRESHOLD) * 100)
  );

  /* ---------------- UPI QR payload ---------------- */

  const upiLink = useMemo(() => {
    const params = new URLSearchParams({
      pa: MERCHANT_UPI_ID,
      pn: MERCHANT_NAME,
      am: totalAmount.toFixed(2),
      cu: "INR",
      tn: orderId,
    });
    return `upi://pay?${params.toString()}`;
  }, [totalAmount, orderId]);

  const qrExpired = qrSeconds <= 0;

  // Countdown only runs while QR tab is open
  useEffect(() => {
    if (paymentMethod !== "qr" || qrSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setQrSeconds((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [paymentMethod, qrSeconds, qrKey]);

  const refreshQr = () => {
    setQrSeconds(QR_VALIDITY_SECONDS);
    setQrKey((k) => k + 1);
  };

  const copyMerchantUpi = async () => {
    try {
      await navigator.clipboard.writeText(MERCHANT_UPI_ID);
      toast.success("UPI ID copied");
    } catch {
      toast.error("Could not copy. Please copy it manually.");
    }
  };

  /* ---------------- Validation + payment ---------------- */

  const validatePayment = () => {
    if (paymentMethod === "upi") {
      if (!upiId.trim() || !/^[\w.-]+@[\w.-]+$/.test(upiId.trim())) {
        toast.error("Enter a valid UPI ID, for example name@upi.");
        return false;
      }
    }

    if (paymentMethod === "qr" && qrExpired) {
      toast.error("QR code expired. Refresh it to continue.");
      return false;
    }

    return true;
  };

  // Demo payment flow. Replace with real gateway / webhook verification.
  const handlePayment = () => {
    if (cartItems.length === 0) {
      toast.error("Your cart is empty.");
      navigate("/dashboard");
      return;
    }

    if (!validatePayment()) return;

    setProcessing(true);

    window.setTimeout(() => {
      const orderDetails = {
        orderId,
        items: cartItems.map(({ product, qty }) => ({
          id: product.id,
          name: product.name,
          category: product.category,
          price: product.price,
          oldPrice: product.oldPrice,
          weight: product.weight,
          image: product.image,
          quantity: qty,
        })),
        itemCount,
        mrpTotal,
        sellingPrice,
        discount,
        deliveryCharge,
        totalSavings: savings,
        totalAmount,
        paymentMethod,
        paymentStatus: paymentMethod === "cod" ? "Pending" : "Paid",
        orderStatus: "Confirmed",
        orderDate: new Date().toISOString(),
      };

      try {
        sessionStorage.setItem("lastOrder", JSON.stringify(orderDetails));
        localStorage.removeItem("cart");
        setProcessing(false);
        navigate("/user/order-success", { state: orderDetails });
      } catch {
        setProcessing(false);
        toast.error("Unable to save order. Please try again.");
      }
    }, 1200);
  };

  const payLabel = processing
    ? "Processing..."
    : paymentMethod === "cod"
      ? "Place order"
      : paymentMethod === "qr"
        ? "I have paid"
        : `Pay ${formatPrice(totalAmount)}`;

  /* ---------------- Empty cart ---------------- */

  if (cartItems.length === 0) {
    return (
      <div className="flex min-h-[75vh] flex-col items-center justify-center bg-gray-50 px-4 text-center dark:bg-gray-950">
        <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-orange-100 text-orange-500 dark:bg-orange-500/10">
          <ShoppingBag size={34} />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          Your cart is empty
        </h2>
        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
          Add products to your cart before you pay.
        </p>
        <Link
          to="/dashboard"
          className="mt-6 inline-flex h-11 items-center justify-center rounded-xl bg-orange-500 px-8 text-sm font-semibold text-white transition hover:bg-orange-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500"
        >
          Continue shopping
        </Link>
      </div>
    );
  }

  /* ---------------- Page ---------------- */

  const steps = ["Address", "Order summary", "Payment"];

  return (
    <div className="min-h-screen bg-gray-50 pb-28 text-gray-900 lg:pb-0 dark:bg-[#090d16] dark:text-white">
      {/* HEADER */}
      <header className="sticky top-0 z-30 border-b border-gray-200 bg-white/95 backdrop-blur-md dark:border-white/10 dark:bg-[#0d111c]/95">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              to="/dashboard"
              aria-label="Back to dashboard"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 text-gray-600 transition hover:border-orange-300 hover:bg-orange-50 hover:text-orange-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-500 dark:border-white/10 dark:text-gray-300 dark:hover:bg-orange-500/10"
            >
              <ArrowLeft size={19} />
            </Link>
            <div>
              <h1 className="text-base font-bold tracking-tight sm:text-lg">
                Checkout
              </h1>
              <p className="text-[11px] text-gray-500 dark:text-gray-400">
                Last step: choose how you want to pay
              </p>
            </div>
          </div>

          <div className="hidden items-center gap-2 rounded-full bg-green-50 px-3 py-1.5 text-[11px] font-semibold text-green-700 sm:flex dark:bg-green-500/10 dark:text-green-400">
            <LockKeyhole size={13} />
            Secure payment
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] px-4 py-6 sm:px-6">
        {/* PROGRESS */}
        <nav aria-label="Checkout progress" className="mb-6">
          <ol className="flex items-center">
            {steps.map((label, index) => {
              const current = index === steps.length - 1;
              return (
                <li
                  key={label}
                  className={`flex items-center ${
                    index < steps.length - 1 ? "flex-1" : ""
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                        current
                          ? "bg-orange-500 text-white ring-4 ring-orange-100 dark:ring-orange-500/20"
                          : "bg-orange-500 text-white"
                      }`}
                    >
                      {current ? index + 1 : <Check size={14} />}
                    </span>
                    <span
                      className={`text-xs font-semibold ${
                        current
                          ? "text-orange-600 dark:text-orange-400"
                          : "text-gray-500 dark:text-gray-400"
                      }`}
                    >
                      {label}
                    </span>
                  </div>
                  {index < steps.length - 1 && (
                    <span className="mx-3 h-0.5 flex-1 rounded bg-orange-500" />
                  )}
                </li>
              );
            })}
          </ol>
        </nav>

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          {/* LEFT */}
          <div className="space-y-5">
            {/* PAYMENT METHODS (first, since it's the main job of this page) */}
            
<section
  aria-labelledby="pay-heading"
  className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-white/10 dark:bg-[#111827]"
>
  {/* SECTION HEADER */}

  <div className="border-b border-gray-100 px-5 py-4 dark:border-white/10">
    <h2 id="pay-heading" className="text-base font-bold">
      Choose payment method
    </h2>

    <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
      You will pay {formatPrice(totalAmount)}
    </p>
  </div>

  {/* PAYMENT OPTIONS */}

  <div role="radiogroup" aria-labelledby="pay-heading">
    {paymentOptions.map((option) => {
      const Icon = option.icon;
      const active = paymentMethod === option.id;

      return (
        <div
          key={option.id}
          className="border-b border-gray-100 last:border-b-0 dark:border-white/10"
        >
          {/* PAYMENT OPTION */}

          <button
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => setPaymentMethod(option.id)}
            className={`flex w-full items-center gap-4 px-5 py-4 text-left transition focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-orange-500 ${
              active
                ? "bg-orange-50/70 dark:bg-orange-500/[0.07]"
                : "hover:bg-gray-50 dark:hover:bg-white/[0.03]"
            }`}
          >
            <span
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                active
                  ? "bg-orange-500 text-white"
                  : "bg-gray-100 text-gray-500 dark:bg-white/10 dark:text-gray-300"
              }`}
            >
              <Icon size={19} />
            </span>

            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-2">
                <span className="text-sm font-semibold">
                  {option.title}
                </span>

                {option.badge && (
                  <span className="rounded-md bg-green-100 px-1.5 py-0.5 text-[10px] font-semibold text-green-700 dark:bg-green-500/15 dark:text-green-400">
                    {option.badge}
                  </span>
                )}
              </span>

              <span className="mt-0.5 block text-xs text-gray-500 dark:text-gray-400">
                {option.description}
              </span>
            </span>

            <span
              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                active
                  ? "border-orange-500"
                  : "border-gray-300 dark:border-white/20"
              }`}
            >
              {active && (
                <span className="h-2.5 w-2.5 rounded-full bg-orange-500" />
              )}
            </span>
          </button>

          {/* EXPANDED DETAILS */}

          {active && (
            <div className="w-full px-5 pb-5 pt-1">

              {/* QR CODE PAYMENT */}

              {option.id === "qr" && (
                <div className="flex w-full flex-col items-center gap-6 rounded-2xl border border-gray-200 p-5 sm:flex-row sm:items-start dark:border-white/10">
                  <div className="relative shrink-0">
                    <div
                      className={`rounded-2xl border border-gray-200 bg-white p-3 transition ${
                        qrExpired ? "opacity-20 blur-[2px]" : ""
                      }`}
                    >
                      <QRCodeSVG
                        key={qrKey}
                        value={upiLink}
                        size={176}
                        level="M"
                        includeMargin={false}
                      />
                    </div>

                    {qrExpired && (
                      <button
                        type="button"
                        onClick={refreshQr}
                        className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-sm font-semibold text-orange-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-500"
                      >
                        <RefreshCw size={22} />
                        Refresh QR
                      </button>
                    )}
                  </div>

                  <div className="min-w-0 flex-1 text-center sm:text-left">
                    <p className="text-sm font-bold">
                      Scan and pay {formatPrice(totalAmount)}
                    </p>

                    <ol className="mt-3 space-y-1.5 text-xs text-gray-600 dark:text-gray-300">
                      <li>1. Open any UPI app on your phone</li>
                      <li>2. Tap Scan and point at this code</li>
                      <li>3. Pay, then tap "I have paid"</li>
                    </ol>

                    <p
                      className={`mt-4 text-xs font-semibold ${
                        qrExpired
                          ? "text-red-600"
                          : "text-gray-500 dark:text-gray-400"
                      }`}
                      aria-live="polite"
                    >
                      {qrExpired
                        ? "This QR code has expired"
                        : `Code valid for ${formatTimer(qrSeconds)}`}
                    </p>

                    <button
                      type="button"
                      onClick={copyMerchantUpi}
                      className="mt-3 inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-700 transition hover:bg-gray-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-500 dark:border-white/10 dark:text-gray-300 dark:hover:bg-white/5"
                    >
                      <Copy size={13} />
                      {MERCHANT_UPI_ID}
                    </button>
                  </div>
                </div>
              )}

              {/* UPI ID PAYMENT */}

              {option.id === "upi" && (
                <div className="w-full">
                  <label
                    htmlFor="upi-id"
                    className="mb-2 block text-xs font-semibold"
                  >
                    Your UPI ID
                  </label>

                  <input
                    id="upi-id"
                    type="text"
                    inputMode="email"
                    autoComplete="off"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="name@upi"
                    className="h-12 w-full rounded-xl border border-gray-300 bg-white px-4 text-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-200 dark:border-white/10 dark:bg-[#0d111c] dark:focus:ring-orange-500/20"
                  />

                  <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                    We will send a payment request to your UPI app.
                  </p>
                </div>
              )}

              {/* CASH ON DELIVERY */}

              {option.id === "cod" && (
                <div className="flex w-full items-start gap-3 rounded-xl border border-orange-200 bg-orange-50 p-4 dark:border-orange-500/20 dark:bg-orange-500/10">
                  <Truck
                    size={20}
                    className="mt-0.5 shrink-0 text-orange-500"
                  />

                  <p className="text-xs leading-5 text-gray-700 dark:text-gray-300">
                    Pay {formatPrice(totalAmount)} in cash or UPI
                    to the delivery partner when your order arrives.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      );
    })}
  </div>

  {/* SECURITY NOTE */}

  <div className="flex items-start gap-2 border-t border-gray-100 bg-gray-50 px-5 py-3 text-[11px] text-gray-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-gray-400">
    <ShieldCheck
      size={14}
      className="mt-0.5 shrink-0 text-green-600"
    />

    <p>
      Demo checkout. No real payment is made until you connect a
      payment gateway.
    </p>
  </div>
</section>


            {/* DELIVERY ADDRESS */}
            <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-white/10 dark:bg-[#111827]">
              <div className="flex items-start gap-4 px-5 py-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-500 dark:bg-orange-500/10">
                  <MapPin size={18} />
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <h2 className="text-sm font-bold">
                      Deliver to {address.fullName}
                    </h2>
                    <span className="rounded-md bg-orange-50 px-2 py-0.5 text-[10px] font-semibold text-orange-600 dark:bg-orange-500/10 dark:text-orange-400">
                      {address.addressType}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-5 text-gray-600 dark:text-gray-400">
                    {address.addressLine1}
                    {address.addressLine2 && `, ${address.addressLine2}`}
                    {address.landmark && `, near ${address.landmark}`}
                    , {address.city}, {address.state} - {address.postalCode}
                  </p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    {address.phone}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setShowAddressModal(true)}
                  className="shrink-0 rounded-lg border border-orange-200 px-3 py-1.5 text-xs font-semibold text-orange-600 transition hover:bg-orange-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-500 dark:border-orange-500/30 dark:hover:bg-orange-500/10"
                >
                  Change
                </button>
              </div>
            </section>

            {/* ORDER ITEMS */}
            <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-white/10 dark:bg-[#111827]">
              <div className="flex items-center justify-between gap-2 border-b border-gray-100 px-5 py-4 dark:border-white/10">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-500 dark:bg-orange-500/10">
                    <Package size={18} />
                  </span>
                  <div>
                    <h2 className="text-sm font-bold">Your order</h2>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {itemCount} {itemCount === 1 ? "item" : "items"}
                    </p>
                  </div>
                </div>

                <Link
                  to="/dashboard"
                  className="text-xs font-semibold text-orange-600 transition hover:text-orange-700 dark:text-orange-400"
                >
                  Edit cart
                </Link>
              </div>

              <ul className="divide-y divide-gray-100 px-5 dark:divide-white/10">
                {cartItems.map(({ product, qty }) => (
                  <li key={product.id} className="flex items-center gap-4 py-4">
                    <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-gray-100 bg-gray-50 dark:border-white/10 dark:bg-gray-800">
                      <ProductImage product={product} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-sm font-semibold">
                        {product.name}
                      </h3>
                      <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                        {product.category} · {product.weight} · Qty {qty}
                      </p>

                      {product.oldPrice > product.price && (
                        <p className="mt-1 text-xs">
                          <span className="text-gray-400 line-through">
                            {formatPrice(product.oldPrice)}
                          </span>{" "}
                          <span className="font-semibold text-green-600">
                            {Math.round(
                              ((product.oldPrice - product.price) /
                                product.oldPrice) *
                                100
                            )}
                            % off
                          </span>
                        </p>
                      )}
                    </div>

                    <p className="shrink-0 text-sm font-bold">
                      {formatPrice(product.price * qty)}
                    </p>
                  </li>
                ))}
              </ul>

              <div className="flex items-center gap-2 border-t border-gray-100 bg-gray-50 px-5 py-3 text-xs text-gray-600 dark:border-white/10 dark:bg-white/[0.03] dark:text-gray-300">
                <Truck size={15} className="text-green-600" />
                Delivery in 2–4 business days
              </div>
            </section>
          </div>

          {/* RIGHT: PRICE DETAILS */}
          <aside className="lg:sticky lg:top-20">
            <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-white/10 dark:bg-[#111827]">
              <div className="border-b border-gray-100 px-5 py-4 dark:border-white/10">
                <h2 className="text-base font-bold">Price details</h2>
              </div>

              <dl className="space-y-3 p-5 text-sm">
                <div className="flex justify-between">
                  <dt className="text-gray-600 dark:text-gray-400">
                    Price ({itemCount} {itemCount === 1 ? "item" : "items"})
                  </dt>
                  <dd className="font-medium">{formatPrice(mrpTotal)}</dd>
                </div>

                {discount > 0 && (
                  <div className="flex justify-between">
                    <dt className="text-gray-600 dark:text-gray-400">
                      Discount
                    </dt>
                    <dd className="font-medium text-green-600">
                      -{formatPrice(discount)}
                    </dd>
                  </div>
                )}

                <div className="flex justify-between">
                  <dt className="text-gray-600 dark:text-gray-400">
                    Delivery
                  </dt>
                  <dd className="font-medium">
                    {deliveryCharge === 0 ? (
                      <span className="text-green-600">
                        <span className="mr-1.5 text-gray-400 line-through">
                          {formatPrice(DELIVERY_FEE)}
                        </span>
                        Free
                      </span>
                    ) : (
                      formatPrice(deliveryCharge)
                    )}
                  </dd>
                </div>

                <div className="flex items-center justify-between border-t border-dashed border-gray-200 pt-4 dark:border-white/10">
                  <dt className="font-bold">Total amount</dt>
                  <dd className="text-lg font-bold">
                    {formatPrice(totalAmount)}
                  </dd>
                </div>

                {savings > 0 && (
                  <p className="rounded-xl bg-green-50 px-3 py-2.5 text-center text-xs font-semibold text-green-700 dark:bg-green-500/10 dark:text-green-400">
                    You save {formatPrice(savings)} on this order
                  </p>
                )}

                {/* Free delivery nudge */}
                {amountForFreeDelivery > 0 && (
                  <div className="rounded-xl border border-orange-200 bg-orange-50 p-3 dark:border-orange-500/20 dark:bg-orange-500/10">
                    <p className="text-xs font-medium text-gray-700 dark:text-gray-200">
                      Add {formatPrice(amountForFreeDelivery)} more for free
                      delivery
                    </p>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-orange-100 dark:bg-white/10">
                      <div
                        className="h-full rounded-full bg-orange-500 transition-all"
                        style={{ width: `${freeDeliveryProgress}%` }}
                      />
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  disabled={processing}
                  onClick={handlePayment}
                  className="hidden h-12 w-full items-center justify-center gap-2 rounded-xl bg-orange-500 text-sm font-bold text-white transition hover:bg-orange-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500 disabled:cursor-not-allowed disabled:opacity-60 lg:inline-flex"
                >
                  {paymentMethod === "qr" && !processing && (
                    <CheckCircle2 size={17} />
                  )}
                  {payLabel}
                </button>

                <p className="hidden items-center justify-center gap-1.5 text-[11px] text-gray-400 lg:flex">
                  <LockKeyhole size={12} />
                  Your payment details stay private
                </p>
              </dl>
            </section>
          </aside>
        </div>
        
      </main>

      {/* MOBILE STICKY PAY BAR */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-gray-200 bg-white/95 px-4 py-3 backdrop-blur-md lg:hidden dark:border-white/10 dark:bg-[#0d111c]/95">
        <div className="mx-auto flex max-w-[1200px] items-center gap-4">
          <div>
            <p className="text-[11px] text-gray-500 dark:text-gray-400">
              Total
            </p>
            <p className="text-lg font-bold leading-tight">
              {formatPrice(totalAmount)}
            </p>
          </div>

          <button
            type="button"
            disabled={processing}
            onClick={handlePayment}
            className="inline-flex h-12 flex-1 items-center justify-center rounded-xl bg-orange-500 text-sm font-bold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {payLabel}
          </button>
        </div>
      </div>

      {/* ADDRESS MODAL (reusable component) */}
      {showAddressModal && (
        <AddressFormModal
          initialValues={address}
          isEditing
          onSave={handleSaveAddress}
          onClose={() => setShowAddressModal(false)}
        />
      )}
    </div>
  );
}