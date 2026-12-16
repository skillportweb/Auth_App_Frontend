import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
    Bell,
    BellOff,
    CheckCheck,
    Heart,
    LogOut,
    Minus,
    Moon,
    Package,
    Plus,
    ShoppingCart,
    Sun,
    Tag,
    Trash2,
    Truck,
    User as UserIcon,
    X,
} from "lucide-react";
import logo from "../assets/logo/logo1.png";

import { Button } from "./ui/button";
import useAuth from "@/auth/store";


/* =====================================================
   CART PRODUCTS — DUMMY DATA (baad me API se replace karna)
====================================================== */

interface CartProduct {
    id: number;
    name: string;
    weight: string;
    price: number;
    oldPrice: number;
    emoji: string;
}

const dummyProducts: CartProduct[] = [
    { id: 1, name: "Premium California Almonds", weight: "250g", price: 399, oldPrice: 499, emoji: "🌰" },
    { id: 2, name: "California Almonds Premium", weight: "500g", price: 699, oldPrice: 799, emoji: "🌰" },
    { id: 3, name: "Premium Almonds", weight: "1kg", price: 1299, oldPrice: 1499, emoji: "🌰" },
    { id: 4, name: "Mamra Almonds", weight: "250g", price: 799, oldPrice: 899, emoji: "🌰" },
    { id: 5, name: "Gurbandi Almonds", weight: "250g", price: 749, oldPrice: 849, emoji: "🌰" },
    { id: 6, name: "Almond Giri Premium", weight: "500g", price: 649, oldPrice: 749, emoji: "🌰" },
    { id: 7, name: "Roasted Almonds", weight: "250g", price: 449, oldPrice: 549, emoji: "🌰" },
    { id: 8, name: "Salted Almonds", weight: "250g", price: 469, oldPrice: 569, emoji: "🌰" },
];

// Dummy list me id na ho to placeholder, taaki badge aur drawer ka count match kare
const getProduct = (id: number): CartProduct =>
    dummyProducts.find((p) => p.id === id) ?? {
        id,
        name: `Product #${id}`,
        weight: "250g",
        price: 499,
        oldPrice: 599,
        emoji: "🥜",
    };

/* ================= GLASS PILL (box around logo & icons) ================= */

const pill = "rounded-full backdrop-blur-xl";

const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

/* =====================================================
   NOTIFICATIONS — DUMMY DATA (baad me API se replace karna)
====================================================== */

type NotificationType = "order" | "delivery" | "offer" | "wishlist";

interface AppNotification {
    id: number;
    type: NotificationType;
    title: string;
    message: string;
    time: string;
    read: boolean;
}

const dummyNotifications: AppNotification[] = [
    {
        id: 1,
        type: "delivery",
        title: "Order #DF1048 out for delivery",
        message: "Aapka Premium California Almonds (500g) aaj raat 8 baje tak pahunch jayega.",
        time: "10 min ago",
        read: false,
    },
    {
        id: 2,
        type: "offer",
        title: "Flat 15% off on Kaju",
        message: "₹999 se upar ke order par code KAJU15 use karo. Sunday tak valid.",
        time: "2 hours ago",
        read: false,
    },
    {
        id: 3,
        type: "order",
        title: "Order confirmed",
        message: "Aapka order #DF1047 (₹1,298) mil gaya hai. Packing jaldi shuru hogi.",
        time: "Yesterday",
        read: false,
    },
    {
        id: 4,
        type: "wishlist",
        title: "Price drop: Desi Cow Ghee",
        message: "Desi Cow Ghee (500ml) ab ₹799 me, pehle ₹899 tha.",
        time: "Yesterday",
        read: true,
    },
    {
        id: 5,
        type: "delivery",
        title: "Order delivered",
        message: "Order #DF1032 deliver ho gaya. Mungfali kaisi lagi? Rating de do.",
        time: "3 days ago",
        read: true,
    },
    {
        id: 6,
        type: "offer",
        title: "Free delivery above ₹999",
        message: "Is hafte har order par free delivery. Mauka mat chhodo!",
        time: "1 week ago",
        read: true,
    },
];

const typeStyle: Record<
    NotificationType,
    { icon: React.ComponentType<{ className?: string }>; tone: string }
> = {
    order: {
        icon: Package,
        tone: "bg-amber-100 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400",
    },
    delivery: {
        icon: Truck,
        tone: "bg-green-100 text-green-600 dark:bg-green-500/10 dark:text-green-400",
    },
    offer: {
        icon: Tag,
        tone: "bg-orange-100 text-orange-600 dark:bg-orange-500/10 dark:text-orange-400",
    },
    wishlist: {
        icon: Heart,
        tone: "bg-rose-100 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400",
    },
};

/* ================= NOTIFICATION MODAL ================= */

const NotificationModal = ({
    open,
    onClose,
    notifications,
    onRead,
    onReadAll,
    onClear,
}: {
    open: boolean;
    onClose: () => void;
    notifications: AppNotification[];
    onRead: (id: number) => void;
    onReadAll: () => void;
    onClear: () => void;
}) => {
    const unread = notifications.filter((n) => !n.read).length;

    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        };
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, [open, onClose]);

    // Portal: navbar ke backdrop-blur se bahar render hota hai, taaki overlay poori screen cover kare
    return createPortal(
        <AnimatePresence>
            {open && (
                <motion.div
                    key="notif-overlay"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    onClick={onClose}
                    className="fixed inset-0 z-[60] flex items-start justify-center bg-black/50 p-4 pt-20 backdrop-blur-sm sm:items-center sm:pt-4"
                >
                    <motion.div
                        role="dialog"
                        aria-modal="true"
                        aria-label="Notifications"
                        initial={{ opacity: 0, y: -16, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -16, scale: 0.97 }}
                        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                        onClick={(e) => e.stopPropagation()}
                        className="flex max-h-[80vh] w-full max-w-md flex-col overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-2xl dark:border-gray-800 dark:bg-gray-900"
                    >
                        <div className="h-1 w-full bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500" />

                        {/* Header */}
                        <div className="flex items-center justify-between gap-3 px-5 pb-3 pt-4">
                            <div className="flex items-center gap-3">
                                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-100 text-orange-600 dark:bg-orange-500/10 dark:text-orange-400">
                                    <Bell className="h-5 w-5" />
                                </span>
                                <div>
                                    <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                                        Notifications
                                    </h2>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                        {unread > 0
                                            ? `${unread} unread`
                                            : "Sab padh liya, aap up to date ho"}
                                    </p>
                                </div>
                            </div>

                            <button
                                onClick={onClose}
                                aria-label="Close notifications"
                                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-gray-600 transition-colors hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        {/* Actions */}
                        {notifications.length > 0 && (
                            <div className="flex items-center justify-between border-y border-gray-100 px-5 py-2 dark:border-gray-800">
                                <button
                                    onClick={onReadAll}
                                    disabled={unread === 0}
                                    className="flex cursor-pointer items-center gap-1.5 text-sm font-medium text-orange-600 transition-colors hover:text-orange-700 disabled:cursor-not-allowed disabled:text-gray-400 dark:text-orange-400"
                                >
                                    <CheckCheck className="h-4 w-4" />
                                    Mark all as read
                                </button>

                                <button
                                    onClick={onClear}
                                    className="flex cursor-pointer items-center gap-1.5 text-sm font-medium text-gray-500 transition-colors hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400"
                                >
                                    <Trash2 className="h-4 w-4" />
                                    Clear all
                                </button>
                            </div>
                        )}

                        {/* List */}
                        <div className="flex-1 overflow-y-auto">
                            {notifications.length === 0 ? (
                                <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
                                    <span className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 text-gray-400 dark:bg-gray-800">
                                        <BellOff className="h-7 w-7" />
                                    </span>
                                    <p className="font-semibold text-gray-900 dark:text-white">
                                        Koi notification nahi
                                    </p>
                                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                        Order aur offers ke updates yahan dikhenge.
                                    </p>
                                </div>
                            ) : (
                                <ul className="divide-y divide-gray-100 dark:divide-gray-800">
                                    {notifications.map((n) => {
                                        const { icon: Icon, tone } = typeStyle[n.type];

                                        return (
                                            <li key={n.id}>
                                                <button
                                                    onClick={() => onRead(n.id)}
                                                    className={`flex w-full cursor-pointer items-start gap-3 px-5 py-4 text-left transition-colors hover:bg-gray-50 dark:hover:bg-white/5 ${!n.read
                                                            ? "bg-orange-50/60 dark:bg-orange-500/5"
                                                            : ""
                                                        }`}
                                                >
                                                    <span
                                                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tone}`}
                                                    >
                                                        <Icon className="h-5 w-5" />
                                                    </span>

                                                    <div className="min-w-0 flex-1">
                                                        <div className="flex items-start justify-between gap-2">
                                                            <p
                                                                className={`text-sm text-gray-900 dark:text-white ${!n.read ? "font-semibold" : "font-medium"
                                                                    }`}
                                                            >
                                                                {n.title}
                                                            </p>
                                                            {!n.read && (
                                                                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-orange-500" />
                                                            )}
                                                        </div>
                                                        <p className="mt-0.5 text-sm text-gray-600 dark:text-gray-400">
                                                            {n.message}
                                                        </p>
                                                        <p className="mt-1.5 text-xs text-gray-400">
                                                            {n.time}
                                                        </p>
                                                    </div>
                                                </button>
                                            </li>
                                        );
                                    })}
                                </ul>
                            )}
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>,
        document.body
    );
};

/* =====================================================
   CART (localStorage "cart" = { [productId]: qty })
   UserHome bhi yahi key use karta hai, isliye dono sync rehte hain
====================================================== */

type CartMap = Record<number, number>;

const readCart = (): CartMap => {
    try {
        return JSON.parse(localStorage.getItem("cart") || "{}");
    } catch {
        return {};
    }
};

/* ================= CART DRAWER ================= */

const CartDrawer = ({
    open,
    onClose,
    cart,
    onChangeQty,
    onRemove,
}: {
    open: boolean;
    onClose: () => void;
    cart: CartMap;
    onChangeQty: (id: number, delta: number) => void;
    onRemove: (id: number) => void;
}) => {
    const navigate = useNavigate();

    const items = useMemo(
        () =>
            Object.entries(cart)
                .map(([id, qty]) => ({
                    product: getProduct(Number(id)),
                    qty,
                })),
        [cart]
    );

    const count = items.reduce((sum, i) => sum + i.qty, 0);
    const total = items.reduce((sum, i) => sum + i.product.price * i.qty, 0);
    const savings = items.reduce(
        (sum, i) => sum + (i.product.oldPrice - i.product.price) * i.qty,
        0
    );

    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        };
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, [open, onClose]);

    return createPortal(
        <>
            {/* Overlay */}
            <div
                onClick={onClose}
                className={`fixed inset-0 z-[60] bg-black/50 backdrop-blur-sm transition-opacity duration-300 ${open ? "opacity-100" : "pointer-events-none opacity-0"
                    }`}
            />

            {/* Drawer */}
            <aside
                role="dialog"
                aria-label="Your cart"
                className={`fixed right-0 top-0 z-[70] flex h-full w-full max-w-md flex-col bg-white shadow-2xl transition-transform duration-300 dark:bg-gray-900 ${open ? "translate-x-0" : "translate-x-full"
                    }`}
            >
                <div className="flex items-center justify-between border-b border-gray-200 p-5 dark:border-gray-800">
                    <div>
                        <h2 className="text-lg font-bold">Your Cart</h2>
                        <p className="text-xs text-gray-500">{count} items</p>
                    </div>

                    <button
                        onClick={onClose}
                        aria-label="Close cart"
                        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <div className="flex-1 space-y-4 overflow-y-auto p-5">
                    {items.length === 0 ? (
                        <div className="flex h-full flex-col items-center justify-center text-center">
                            <div className="mb-3 text-6xl">🛒</div>
                            <p className="font-semibold">Cart khaali hai</p>
                            <p className="mt-1 text-sm text-gray-500">
                                Kuch tasty products add karo!
                            </p>
                        </div>
                    ) : (
                        items.map(({ product, qty }) => (
                            <div
                                key={product.id}
                                className="flex gap-3 rounded-2xl border border-gray-200 p-3 dark:border-gray-800"
                            >
                                <div
                                    onClick={() => {
                                        onClose();
                                        navigate(`/user/product/${product.id}`);
                                    }}
                                    className="h-20 w-20 shrink-0 cursor-pointer overflow-hidden rounded-xl bg-gray-100 dark:bg-gray-800"
                                >
                                    <div className="flex h-full w-full items-center justify-center text-3xl">
                                        {product.emoji}
                                    </div>
                                </div>

                                <div className="flex min-w-0 flex-1 flex-col justify-between">
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-semibold">
                                                {product.name}
                                            </p>
                                            <p className="text-xs text-gray-500">
                                                {product.weight}
                                            </p>
                                        </div>

                                        <button
                                            onClick={() => onRemove(product.id)}
                                            aria-label="Remove item"
                                            className="cursor-pointer text-gray-400 hover:text-red-500"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2 rounded-lg bg-gray-100 p-0.5 dark:bg-gray-800">
                                            <button
                                                onClick={() => onChangeQty(product.id, -1)}
                                                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md hover:bg-white dark:hover:bg-gray-700"
                                            >
                                                <Minus className="h-3.5 w-3.5" />
                                            </button>
                                            <span className="w-5 text-center text-sm font-semibold">
                                                {qty}
                                            </span>
                                            <button
                                                onClick={() => onChangeQty(product.id, 1)}
                                                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md hover:bg-white dark:hover:bg-gray-700"
                                            >
                                                <Plus className="h-3.5 w-3.5" />
                                            </button>
                                        </div>

                                        <span className="text-sm font-bold">
                                            {inr(product.price * qty)}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {items.length > 0 && (
                    <div className="space-y-3 border-t border-gray-200 p-5 dark:border-gray-800">
                        {savings > 0 && (
                            <div className="flex items-center justify-between rounded-xl bg-green-50 px-4 py-2 text-sm text-green-700 dark:bg-green-500/10 dark:text-green-400">
                                <span>Aapki total bachat</span>
                                <span className="font-semibold">{inr(savings)}</span>
                            </div>
                        )}

                        <div className="flex items-center justify-between text-lg font-bold">
                            <span>Total</span>
                            <span>{inr(total)}</span>
                        </div>

                        <Link
                            to="/user/payment"
                            onClick={onClose}
                            className="block w-full rounded-xl bg-orange-500 py-3 text-center text-base font-semibold text-white transition hover:bg-orange-600"
                        >
                            Proceed to Checkout
                        </Link>
                    </div>
                )}
            </aside>
        </>,
        document.body
    );
};

/* ================= NAV LINK ================= */

const NavItem = ({
    to,
    label,
}: {
    to: string;
    label: string;
}) => (
    <NavLink to={to} end>
        {({ isActive }) => (
            <motion.span
                whileHover={{ y: -1 }}
                transition={{ duration: 0.2 }}
                className={`relative cursor-pointer text-sm transition-colors ${isActive
                        ? "font-semibold text-orange-600 dark:text-orange-400"
                        : "text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
                    }`}
            >
                {label}

                {isActive && (
                    <motion.span
                        layoutId="navbar-active"
                        className="absolute -bottom-1 left-0 h-0.5 w-full rounded-full bg-gradient-to-r from-amber-500 to-orange-500"
                        transition={{
                            type: "spring",
                            stiffness: 500,
                            damping: 30,
                        }}
                    />
                )}
            </motion.span>
        )}
    </NavLink>
);

/* ================= ICON BUTTON (Notification / Cart) ================= */

const IconButton = ({
    onClick,
    label,
    count = 0,
    showDot = false,
    children,
}: {
    onClick: () => void;
    label: string;
    count?: number;
    showDot?: boolean;
    children: React.ReactNode;
}) => (
    <motion.div
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
        className="relative"
    >
        <Button
            variant="outline"
            size="icon"
            onClick={onClick}
            aria-label={label}
            className="
                h-9 w-9 cursor-pointer rounded-xl border-0 shadow-sm sm:h-10 sm:w-10
                border-gray-200 bg-white text-gray-700
                transition-all duration-200
                hover:border-orange-300
                hover:bg-orange-50 hover:text-orange-600
                dark:border-gray-800 dark:bg-gray-900
                dark:text-gray-200
                dark:hover:bg-white/10
            "
        >
            {children}
        </Button>

        {/* Count badge (cart) */}
        {count > 0 && (
            <span
                className="
                    absolute -right-1.5 -top-1.5
                    flex h-[18px] min-w-[18px] items-center
                    justify-center rounded-full
                    bg-gradient-to-r from-amber-500 to-orange-600
                    px-1 text-[10px] font-bold text-white
                    ring-2 ring-white dark:ring-gray-950
                "
            >
                {count > 9 ? "9+" : count}
            </span>
        )}

        {/* Dot (notification) */}
        {showDot && (
            <span
                className="
                    absolute right-0.5 top-0.5
                    h-2.5 w-2.5 rounded-full bg-rose-500
                    ring-2 ring-white dark:ring-gray-950
                "
            />
        )}
    </motion.div>
);

/* ================= NAVBAR ================= */

const Navbar = () => {
    const checkLogin = useAuth((state) => state.checkLogin);
    const user = useAuth((state) => state.user);
    const logout = useAuth((state) => state.logout);

    const navigate = useNavigate();
    const location = useLocation();

    const [isDark, setIsDark] = useState(() =>
        document.documentElement.classList.contains("dark")
    );

    const [menuOpen, setMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    /* ---------- Notifications ---------- */

    const [notifOpen, setNotifOpen] = useState(false);
    const [notifications, setNotifications] =
        useState<AppNotification[]>(dummyNotifications);

    const unreadCount = notifications.filter((n) => !n.read).length;

    const markRead = (id: number) =>
        setNotifications((prev) =>
            prev.map((n) => (n.id === id ? { ...n, read: true } : n))
        );
    const markAllRead = () =>
        setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    const clearNotifications = () => setNotifications([]);

    /* ---------- Cart ---------- */

    const [cartOpen, setCartOpen] = useState(false);
    const [cart, setCart] = useState<CartMap>(readCart);

    const cartCount = Object.values(cart).reduce((s, q) => s + q, 0);

    // localStorage se re-read karo (sirf tab state badlo jab sach me change ho — loop se bachne ke liye)
    const syncCart = () =>
        setCart((prev) => {
            const next = readCart();
            return JSON.stringify(prev) === JSON.stringify(next) ? prev : next;
        });

    // UserHome / product page cart badle to Navbar ko pata chale
    useEffect(() => {
        window.addEventListener("cart-updated", syncCart);
        window.addEventListener("storage", syncCart);
        return () => {
            window.removeEventListener("cart-updated", syncCart);
            window.removeEventListener("storage", syncCart);
        };
    }, []);

    // Page badalne par bhi fresh count (product page seedha localStorage me likhta hai)
    useEffect(() => {
        syncCart();
    }, [location.pathname]);

    const saveCart = (next: CartMap) => {
        setCart(next);
        try {
            localStorage.setItem("cart", JSON.stringify(next));
        } catch {
            /* ignore */
        }
        window.dispatchEvent(new Event("cart-updated"));
    };

    const changeQty = (id: number, delta: number) => {
        const next = { ...cart };
        const qty = (next[id] ?? 0) + delta;
        if (qty <= 0) delete next[id];
        else next[id] = qty;
        saveCart(next);
    };

    const removeFromCart = (id: number) => {
        const next = { ...cart };
        delete next[id];
        saveCart(next);
    };

    /* ================= THEME ================= */

    useEffect(() => {
        setIsDark(
            document.documentElement.classList.contains("dark")
        );
    }, []);

    const toggleTheme = () => {
        const html = document.documentElement;

        if (html.classList.contains("dark")) {
            html.classList.remove("dark");
            localStorage.setItem("theme", "light");
            setIsDark(false);
        } else {
            html.classList.add("dark");
            localStorage.setItem("theme", "dark");
            setIsDark(true);
        }
    };

    /* ================= CLOSE DROPDOWN ================= */

    useEffect(() => {
        if (!menuOpen) return;

        const handleClick = (e: MouseEvent) => {
            if (
                menuRef.current &&
                !menuRef.current.contains(e.target as Node)
            ) {
                setMenuOpen(false);
            }
        };

        const handleKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                setMenuOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClick);
        document.addEventListener("keydown", handleKey);

        return () => {
            document.removeEventListener("mousedown", handleClick);
            document.removeEventListener("keydown", handleKey);
        };
    }, [menuOpen]);

    const isLoggedIn = checkLogin();

    const initial =
        user?.name?.trim()?.charAt(0)?.toUpperCase() || "U";

    /* ================= LOGOUT ================= */

    const handleLogout = () => {
        setMenuOpen(false);
        logout();
        navigate("/");
    };

    return (
        <>
            <motion.nav
                initial={{ y: -70, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{
                    duration: 0.6,
                    ease: [0.22, 1, 0.36, 1],
                }}
                className="
                    sticky top-0 z-50
                    h-16
                    border-b border-gray-200
                    bg-white/90 text-gray-900
                    shadow-sm backdrop-blur-xl
                    transition-colors duration-300
                    dark:border-white/10
                    dark:bg-gray-950/90
                    dark:text-white
                "
            >
                {/* Gradient accent line */}
                <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500" />

                <div className="container mx-auto flex h-full items-center justify-between gap-2 px-3 sm:px-6 lg:px-8">

                    {/* ================= LOGO ONLY ================= */}

                    <NavLink
                        to="/dashboard"
                        aria-label="Dry Fruit Store Home"
                        className={`${pill} flex h-[52px] min-w-0 shrink items-center px-2 sm:px-4`}
                    >
                        <motion.div
                            whileHover={{ scale: 1.04 }}
                            whileTap={{ scale: 0.97 }}
                            transition={{ duration: 0.2 }}
                            className="flex h-9 w-[115px] items-center justify-center sm:h-10 sm:w-[150px]"
                        >
                            <motion.img
                                src={logo}
                                alt="Dry Fruit Store"
                                whileHover={{ rotate: 2 }}
                                transition={{ duration: 0.2 }}
                                className="h-full w-full object-contain"
                            />
                        </motion.div>
                    </NavLink>

                    {/* ================= RIGHT SIDE ================= */}

                    <div className={`${pill} flex h-[52px] shrink-0 items-center gap-1.5 px-1 sm:gap-3 sm:px-2`}>

                        {!isLoggedIn && (
                            <span className="px-1 sm:px-2"><NavItem to="/" label="Home" /></span>
                        )}

                        {/* ================= THEME BUTTON ================= */}

                        <motion.div
                            whileHover={{ scale: 1.06 }}
                            whileTap={{ scale: 0.94 }}
                        >
                            <Button
                                variant="outline"
                                size="icon"
                                onClick={toggleTheme}
                                aria-label={
                                    isDark
                                        ? "Switch to light mode"
                                        : "Switch to dark mode"
                                }
                                className="
                                    h-9 w-9 cursor-pointer rounded-xl border-0 shadow-sm sm:h-10 sm:w-10
                                    border-gray-200 bg-white text-gray-700
                                    transition-all duration-200
                                    hover:border-orange-300
                                    hover:bg-orange-50 hover:text-orange-600
                                    dark:border-gray-800 dark:bg-gray-900
                                    dark:text-gray-200
                                    dark:hover:bg-white/10
                                "
                            >
                                {isDark ? (
                                    <Sun className="h-4 w-4" />
                                ) : (
                                    <Moon className="h-4 w-4" />
                                )}
                            </Button>
                        </motion.div>

                        {/* ================= LOGGED IN ================= */}

                        {isLoggedIn ? (
                            <>
                                {/* ================= NOTIFICATION ================= */}

                                <IconButton
                                    onClick={() => setNotifOpen(true)}
                                    label="Notifications"
                                    showDot={unreadCount > 0}
                                >
                                    <Bell className="h-4 w-4" />
                                </IconButton>

                                {/* ================= CART ================= */}

                                <IconButton
                                    onClick={() => setCartOpen(true)}
                                    label="Cart"
                                    count={cartCount}
                                >
                                    <ShoppingCart className="h-4 w-4" />
                                </IconButton>

                                {/* User profile dropdown (name lives inside the menu) */}

                                <div
                                    ref={menuRef}
                                    className="relative"
                                >
                                    <motion.button
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.95 }}
                                        onClick={() =>
                                            setMenuOpen((prev) => !prev)
                                        }
                                        aria-label="Open user menu"
                                        aria-haspopup="menu"
                                        aria-expanded={menuOpen}
                                        className={`
                                            flex h-9 w-9 cursor-pointer sm:h-10 sm:w-10
                                            items-center justify-center
                                            rounded-full
                                            bg-gradient-to-br
                                            from-amber-500 to-orange-600
                                            text-sm font-bold text-white
                                            shadow-md shadow-orange-500/30
                                            outline-none ring-2
                                            ring-offset-2 ring-offset-white
                                            transition-all
                                            dark:ring-offset-gray-950
                                            ${menuOpen
                                                ? "ring-orange-400"
                                                : "ring-transparent"
                                            }
                                        `}
                                    >
                                        {initial}
                                    </motion.button>

                                    <AnimatePresence>
                                        {menuOpen && (
                                            <motion.div
                                                role="menu"
                                                initial={{
                                                    opacity: 0,
                                                    y: -8,
                                                    scale: 0.96,
                                                }}
                                                animate={{
                                                    opacity: 1,
                                                    y: 0,
                                                    scale: 1,
                                                }}
                                                exit={{
                                                    opacity: 0,
                                                    y: -8,
                                                    scale: 0.96,
                                                }}
                                                transition={{ duration: 0.15 }}
                                                className="
                                                    absolute right-0 top-[3.25rem]
                                                    z-50 w-60 origin-top-right
                                                    rounded-2xl border
                                                    border-gray-200 bg-white p-2
                                                    shadow-xl
                                                    dark:border-gray-800
                                                    dark:bg-gray-900
                                                "
                                            >
                                                {/* Name header */}

                                                <div className="flex items-center gap-3 rounded-xl bg-orange-50/70 px-3 py-3 dark:bg-white/5">
                                                    <span
                                                        className="
                                                            flex h-10 w-10 shrink-0 items-center
                                                            justify-center rounded-full
                                                            bg-gradient-to-br from-amber-500 to-orange-600
                                                            text-sm font-bold text-white
                                                        "
                                                    >
                                                        {initial}
                                                    </span>

                                                    <div className="min-w-0">
                                                        <p className="truncate text-sm font-semibold text-gray-900 dark:text-white">
                                                            {user?.name || "User"}
                                                        </p>
                                                        {user?.email && (
                                                            <p className="truncate text-xs text-gray-500 dark:text-gray-400">
                                                                {user.email}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>

                                                <div className="my-2 h-px bg-gray-200 dark:bg-white/10" />

                                                {/* Profile */}

                                                <NavLink
                                                    to="/dashboard/profile"
                                                    onClick={() =>
                                                        setMenuOpen(false)
                                                    }
                                                    role="menuitem"
                                                    className="
                                                        flex w-full items-center gap-2
                                                        rounded-xl px-3 py-2.5
                                                        text-sm font-medium
                                                        text-gray-700
                                                        transition-colors
                                                        hover:bg-orange-50
                                                        hover:text-orange-600
                                                        dark:text-gray-200
                                                        dark:hover:bg-orange-500/10
                                                        dark:hover:text-orange-400
                                                    "
                                                >
                                                    <UserIcon className="h-4 w-4" />
                                                    Profile
                                                </NavLink>

                                                {/* Logout */}

                                                <button
                                                    onClick={handleLogout}
                                                    role="menuitem"
                                                    className="
                                                        flex w-full cursor-pointer
                                                        items-center gap-2
                                                        rounded-xl px-3 py-2.5
                                                        text-sm font-medium
                                                        text-gray-700
                                                        transition-colors
                                                        hover:bg-red-50
                                                        hover:text-red-600
                                                        dark:text-gray-200
                                                        dark:hover:bg-red-500/10
                                                        dark:hover:text-red-400
                                                    "
                                                >
                                                    <LogOut className="h-4 w-4" />
                                                    Logout
                                                </button>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            </>
                        ) : (
                            <>
                                {/* ================= LOGIN ================= */}

                                <NavLink to="/login">
                                    <motion.div
                                        whileHover={{ scale: 1.04, y: -1 }}
                                        whileTap={{ scale: 0.96 }}
                                    >
                                        <Button
                                            variant="outline"
                                            className="
                                                h-9 cursor-pointer rounded-xl
                                                border-gray-200 bg-white px-3 sm:px-4
                                                text-sm text-gray-800
                                                transition-all duration-200
                                                hover:border-orange-300
                                                hover:bg-orange-50
                                                hover:text-orange-600
                                                dark:border-gray-800
                                                dark:bg-gray-900 dark:text-white
                                                dark:hover:bg-white/10
                                            "
                                        >
                                            Login
                                        </Button>
                                    </motion.div>
                                </NavLink>

                                {/* ================= SIGNUP ================= */}

                                <NavLink to="/signup">
                                    <motion.div
                                        whileHover={{ scale: 1.04, y: -1 }}
                                        whileTap={{ scale: 0.96 }}
                                    >
                                        <Button
                                            className="
                                                h-9 cursor-pointer rounded-xl
                                                border-0 bg-gradient-to-r
                                                from-amber-500 to-orange-500
                                                px-3 text-sm font-semibold sm:px-4
                                                text-white shadow-md
                                                shadow-orange-500/30
                                                transition-all duration-200
                                                hover:from-amber-600
                                                hover:to-orange-600
                                            "
                                        >
                                            Signup
                                        </Button>
                                    </motion.div>
                                </NavLink>
                            </>
                        )}
                    </div>
                </div>
            </motion.nav>

            {/* Modal + drawer (portal — poori screen par khulte hain) */}
            {isLoggedIn && (
                <>
                    <NotificationModal
                        open={notifOpen}
                        onClose={() => setNotifOpen(false)}
                        notifications={notifications}
                        onRead={markRead}
                        onReadAll={markAllRead}
                        onClear={clearNotifications}
                    />

                    <CartDrawer
                        open={cartOpen}
                        onClose={() => setCartOpen(false)}
                        cart={cart}
                        onChangeQty={changeQty}
                        onRemove={removeFromCart}
                    />
                </>
            )}
        </>
    );
};

export default Navbar;