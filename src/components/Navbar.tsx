import {
    useEffect,
    useMemo,
    useRef,
    useState,
    type ComponentType,
    type ReactNode,
} from "react";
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
   CART PRODUCTS — DUMMY DATA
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

const getProduct = (id: number): CartProduct =>
    dummyProducts.find((product) => product.id === id) ?? {
        id,
        name: `Product #${id}`,
        weight: "250g",
        price: 499,
        oldPrice: 599,
        emoji: "🥜",
    };

const inr = (amount: number) =>
    `₹${amount.toLocaleString("en-IN")}`;

/* =====================================================
   SAFE CART STORAGE
====================================================== */

type CartMap = Record<number, number>;

const readCart = (): CartMap => {
    try {
        if (typeof window === "undefined") return {};

        const storedCart = localStorage.getItem("cart");

        if (!storedCart) return {};

        const parsed: unknown = JSON.parse(storedCart);

        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
            return {};
        }

        const validCart: CartMap = {};

        Object.entries(parsed).forEach(([id, quantity]) => {
            const productId = Number(id);
            const qty = Number(quantity);

            if (
                Number.isFinite(productId) &&
                productId > 0 &&
                Number.isInteger(qty) &&
                qty > 0
            ) {
                validCart[productId] = qty;
            }
        });

        return validCart;
    } catch (error) {
        console.error("Unable to read cart:", error);
        return {};
    }
};

/* =====================================================
   NOTIFICATIONS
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
    { icon: ComponentType<{ className?: string }>; tone: string }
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

/* =====================================================
   PORTAL HELPER
====================================================== */

const getPortalTarget = () =>
    typeof document !== "undefined" ? document.body : null;

/* =====================================================
   NOTIFICATION MODAL
====================================================== */

interface NotificationModalProps {
    open: boolean;
    onClose: () => void;
    notifications: AppNotification[];
    onRead: (id: number) => void;
    onReadAll: () => void;
    onClear: () => void;
}

const NotificationModal = ({
    open,
    onClose,
    notifications,
    onRead,
    onReadAll,
    onClear,
}: NotificationModalProps) => {
    const unread = notifications.filter((notification) => !notification.read).length;
    const portalTarget = getPortalTarget();

    useEffect(() => {
        if (!open) return;

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") onClose();
        };

        document.addEventListener("keydown", handleKeyDown);

        return () => {
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [open, onClose]);

    if (!portalTarget) return null;

    return createPortal(
        <AnimatePresence>
            {open && (
                <motion.div
                    key="notification-overlay"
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
                        onClick={(event) => event.stopPropagation()}
                        className="flex max-h-[80vh] w-full max-w-md flex-col overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-2xl dark:border-gray-800 dark:bg-gray-900"
                    >
                        <div className="h-1 w-full bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500" />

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
                                type="button"
                                onClick={onClose}
                                aria-label="Close notifications"
                                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-gray-600 transition-colors hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        {notifications.length > 0 && (
                            <div className="flex items-center justify-between border-y border-gray-100 px-5 py-2 dark:border-gray-800">
                                <button
                                    type="button"
                                    onClick={onReadAll}
                                    disabled={unread === 0}
                                    className="flex cursor-pointer items-center gap-1.5 text-sm font-medium text-orange-600 hover:text-orange-700 disabled:cursor-not-allowed disabled:text-gray-400 dark:text-orange-400"
                                >
                                    <CheckCheck className="h-4 w-4" />
                                    Mark all as read
                                </button>

                                <button
                                    type="button"
                                    onClick={onClear}
                                    className="flex cursor-pointer items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400"
                                >
                                    <Trash2 className="h-4 w-4" />
                                    Clear all
                                </button>
                            </div>
                        )}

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
                                    {notifications.map((notification) => {
                                        const {
                                            icon: Icon,
                                            tone,
                                        } = typeStyle[notification.type];

                                        return (
                                            <li key={notification.id}>
                                                <button
                                                    type="button"
                                                    onClick={() => onRead(notification.id)}
                                                    className={`flex w-full cursor-pointer items-start gap-3 px-5 py-4 text-left transition-colors hover:bg-gray-50 dark:hover:bg-white/5 ${
                                                        !notification.read
                                                            ? "bg-orange-50/60 dark:bg-orange-500/5"
                                                            : ""
                                                    }`}
                                                >
                                                    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tone}`}>
                                                        <Icon className="h-5 w-5" />
                                                    </span>

                                                    <div className="min-w-0 flex-1">
                                                        <div className="flex items-start justify-between gap-2">
                                                            <p className={`text-sm text-gray-900 dark:text-white ${
                                                                !notification.read
                                                                    ? "font-semibold"
                                                                    : "font-medium"
                                                            }`}>
                                                                {notification.title}
                                                            </p>

                                                            {!notification.read && (
                                                                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-orange-500" />
                                                            )}
                                                        </div>

                                                        <p className="mt-0.5 text-sm text-gray-600 dark:text-gray-400">
                                                            {notification.message}
                                                        </p>

                                                        <p className="mt-1.5 text-xs text-gray-400">
                                                            {notification.time}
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
        portalTarget
    );
};

/* =====================================================
   CART DRAWER
====================================================== */

interface CartDrawerProps {
    open: boolean;
    onClose: () => void;
    cart: CartMap;
    onChangeQty: (id: number, delta: number) => void;
    onRemove: (id: number) => void;
}

const CartDrawer = ({
    open,
    onClose,
    cart,
    onChangeQty,
    onRemove,
}: CartDrawerProps) => {
    const navigate = useNavigate();
    const portalTarget = getPortalTarget();

    const items = useMemo(
        () =>
            Object.entries(cart).map(([id, qty]) => ({
                product: getProduct(Number(id)),
                qty,
            })),
        [cart]
    );

    const count = items.reduce((sum, item) => sum + item.qty, 0);

    const total = items.reduce(
        (sum, item) => sum + item.product.price * item.qty,
        0
    );

    const savings = items.reduce(
        (sum, item) =>
            sum + (item.product.oldPrice - item.product.price) * item.qty,
        0
    );

    useEffect(() => {
        if (!open) return;

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") onClose();
        };

        document.addEventListener("keydown", handleKeyDown);

        return () => {
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [open, onClose]);

    if (!portalTarget) return null;

    return createPortal(
        <>
            <div
                onClick={onClose}
                className={`fixed inset-0 z-[60] bg-black/50 backdrop-blur-sm transition-opacity duration-300 ${
                    open
                        ? "opacity-100"
                        : "pointer-events-none opacity-0"
                }`}
            />

            <aside
                role="dialog"
                aria-modal="true"
                aria-label="Your cart"
                className={`fixed right-0 top-0 z-[70] flex h-full w-full max-w-md flex-col bg-white shadow-2xl transition-transform duration-300 dark:bg-gray-900 ${
                    open ? "translate-x-0" : "translate-x-full"
                }`}
            >
                <div className="flex items-center justify-between border-b border-gray-200 p-5 dark:border-gray-800">
                    <div>
                        <h2 className="text-lg font-bold">Your Cart</h2>
                        <p className="text-xs text-gray-500">
                            {count} items
                        </p>
                    </div>

                    <button
                        type="button"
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
                                <button
                                    type="button"
                                    onClick={() => {
                                        onClose();
                                        navigate(`/user/product/${product.id}`);
                                    }}
                                    aria-label={`View ${product.name}`}
                                    className="flex h-20 w-20 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-xl bg-gray-100 text-3xl dark:bg-gray-800"
                                >
                                    {product.emoji}
                                </button>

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
                                            type="button"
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
                                                type="button"
                                                onClick={() => onChangeQty(product.id, -1)}
                                                aria-label="Decrease quantity"
                                                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md hover:bg-white dark:hover:bg-gray-700"
                                            >
                                                <Minus className="h-3.5 w-3.5" />
                                            </button>

                                            <span className="w-5 text-center text-sm font-semibold">
                                                {qty}
                                            </span>

                                            <button
                                                type="button"
                                                onClick={() => onChangeQty(product.id, 1)}
                                                aria-label="Increase quantity"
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
                                <span className="font-semibold">
                                    {inr(savings)}
                                </span>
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
        portalTarget
    );
};

/* =====================================================
   NAV ITEM
====================================================== */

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
                className={`relative cursor-pointer text-sm transition-colors ${
                    isActive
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

/* =====================================================
   ICON BUTTON
====================================================== */

interface IconButtonProps {
    onClick: () => void;
    label: string;
    count?: number;
    showDot?: boolean;
    children: ReactNode;
}

const IconButton = ({
    onClick,
    label,
    count = 0,
    showDot = false,
    children,
}: IconButtonProps) => (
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
                h-9 w-9 cursor-pointer rounded-xl
                border-0 bg-white text-gray-700 shadow-sm
                transition-all duration-200
                hover:bg-gray-100 hover:text-gray-900
                focus:bg-white focus:outline-none
                focus-visible:ring-0 focus-visible:ring-offset-0
                active:bg-gray-100
                sm:h-10 sm:w-10
                dark:bg-gray-900 dark:text-gray-200
                dark:hover:bg-gray-800
                dark:focus:bg-gray-900
                dark:active:bg-gray-800
            "
        >
            {children}
        </Button>

        {count > 0 && (
            <span className="absolute -right-1.5 -top-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-gradient-to-r from-amber-500 to-orange-600 px-1 text-[10px] font-bold text-white ring-2 ring-white dark:ring-gray-950">
                {count > 9 ? "9+" : count}
            </span>
        )}

        {showDot && (
            <span className="absolute right-0.5 top-0.5 h-2.5 w-2.5 rounded-full bg-rose-500 ring-2 ring-white dark:ring-gray-950" />
        )}
    </motion.div>
);

/* =====================================================
   NAVBAR
====================================================== */

const Navbar = () => {
    const checkLogin = useAuth((state) => state.checkLogin);
    const user = useAuth((state) => state.user);
    const logout = useAuth((state) => state.logout);

    const navigate = useNavigate();
    const location = useLocation();

    const [isDark, setIsDark] = useState(() => {
        if (typeof document === "undefined") return false;
        return document.documentElement.classList.contains("dark");
    });

    const [menuOpen, setMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    /* ---------- LOGIN STATUS ---------- */

    const isLoggedIn = checkLogin();

    /* ---------- ADMIN CHECK ---------- */

    const isAdmin = useMemo(() => {
        if (!user) return false;

        const currentUser = user as any;

        const normalizeRole = (role: unknown): string => {
            if (typeof role === "string") {
                return role.toUpperCase();
            }

            if (role && typeof role === "object") {
                const roleObject = role as Record<string, unknown>;

                return String(
                    roleObject.name ??
                    roleObject.authority ??
                    roleObject.role ??
                    ""
                ).toUpperCase();
            }

            return "";
        };

        if (normalizeRole(currentUser.role) === "ROLE_ADMIN") {
            return true;
        }

        const roles = Array.isArray(currentUser.roles)
            ? currentUser.roles
            : [];

        const authorities = Array.isArray(currentUser.authorities)
            ? currentUser.authorities
            : [];

        return [...roles, ...authorities].some(
            (role) => normalizeRole(role) === "ROLE_ADMIN"
        );
    }, [user]);

    /* ---------- NOTIFICATIONS ---------- */

    const [notifOpen, setNotifOpen] = useState(false);

    const [notifications, setNotifications] =
        useState<AppNotification[]>(dummyNotifications);

    const unreadCount = notifications.filter(
        (notification) => !notification.read
    ).length;

    const markRead = (id: number) => {
        setNotifications((previous) =>
            previous.map((notification) =>
                notification.id === id
                    ? { ...notification, read: true }
                    : notification
            )
        );
    };

    const markAllRead = () => {
        setNotifications((previous) =>
            previous.map((notification) => ({
                ...notification,
                read: true,
            }))
        );
    };

    const clearNotifications = () => {
        setNotifications([]);
    };

    /* ---------- CART ---------- */

    const [cartOpen, setCartOpen] = useState(false);
    const [cart, setCart] = useState<CartMap>(readCart);

    const cartCount = Object.values(cart).reduce(
        (sum, quantity) => sum + quantity,
        0
    );

    const syncCart = () => {
        setCart(readCart());
    };

    useEffect(() => {
        window.addEventListener("cart-updated", syncCart);
        window.addEventListener("storage", syncCart);

        return () => {
            window.removeEventListener("cart-updated", syncCart);
            window.removeEventListener("storage", syncCart);
        };
    }, []);

    useEffect(() => {
        syncCart();
    }, [location.pathname]);

    const saveCart = (nextCart: CartMap) => {
        setCart(nextCart);

        try {
            localStorage.setItem("cart", JSON.stringify(nextCart));
        } catch (error) {
            console.error("Unable to save cart:", error);
        }

        window.dispatchEvent(new Event("cart-updated"));
    };

    const changeQty = (id: number, delta: number) => {
        const nextCart = { ...cart };
        const updatedQty = (nextCart[id] ?? 0) + delta;

        if (updatedQty <= 0) {
            delete nextCart[id];
        } else {
            nextCart[id] = updatedQty;
        }

        saveCart(nextCart);
    };

    const removeFromCart = (id: number) => {
        const nextCart = { ...cart };

        delete nextCart[id];

        saveCart(nextCart);
    };

    /* ---------- THEME ---------- */

    useEffect(() => {
        if (typeof document === "undefined") return;

        setIsDark(
            document.documentElement.classList.contains("dark")
        );
    }, []);

    const toggleTheme = () => {
        if (typeof document === "undefined") return;

        const html = document.documentElement;
        const nextDark = !html.classList.contains("dark");

        html.classList.toggle("dark", nextDark);

        try {
            localStorage.setItem(
                "theme",
                nextDark ? "dark" : "light"
            );
        } catch (error) {
            console.error("Unable to save theme:", error);
        }

        setIsDark(nextDark);
    };

    /* ---------- CLOSE DROPDOWN ---------- */

    useEffect(() => {
        if (!menuOpen) return;

        const handleClick = (event: MouseEvent) => {
            if (
                menuRef.current &&
                !menuRef.current.contains(event.target as Node)
            ) {
                setMenuOpen(false);
            }
        };

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setMenuOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClick);
        document.addEventListener("keydown", handleKeyDown);

        return () => {
            document.removeEventListener("mousedown", handleClick);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [menuOpen]);

    const initial =
        user?.name?.trim()?.charAt(0)?.toUpperCase() || "U";

    /* ---------- LOGOUT ---------- */

    const handleLogout = () => {
        setMenuOpen(false);
        logout();
        navigate("/");
    };

    /* =====================================================
       JSX
    ====================================================== */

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
                    sticky top-0 z-50 h-16
                    border-b border-gray-200
                    bg-white text-gray-900
                    shadow-sm
                    transition-colors duration-300
                    dark:border-white/10
                    dark:bg-gray-950
                    dark:text-white
                "
            >
                <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500" />

                <div className="container mx-auto flex h-full items-center justify-between gap-2 px-3 sm:px-6 lg:px-8">

                    {/* LOGO */}

                    <NavLink
                        to="/dashboard"
                        aria-label="Health Adda Home"
                        className="flex h-[52px] min-w-0 shrink items-center px-2 sm:px-4"
                    >
                        <motion.div
                            whileHover={{ scale: 1.04 }}
                            whileTap={{ scale: 0.97 }}
                            transition={{ duration: 0.2 }}
                            className="flex h-9 w-[115px] items-center justify-center sm:h-10 sm:w-[150px]"
                        >
                            <motion.img
                                src={logo}
                                alt="Health Adda"
                                whileHover={{ rotate: 2 }}
                                transition={{ duration: 0.2 }}
                                className="h-full w-full object-contain"
                            />
                        </motion.div>
                    </NavLink>

                    {/* RIGHT SIDE */}

                    <div className="flex h-[52px] shrink-0 items-center gap-1.5 px-1 sm:gap-3 sm:px-2">

                        {!isLoggedIn && (
                            <span className="px-1 sm:px-2">
                                <NavItem to="/" label="Home" />
                            </span>
                        )}

                        {/* THEME BUTTON */}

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
                                    h-9 w-9 cursor-pointer rounded-xl
                                    border-0 shadow-sm sm:h-10 sm:w-10
                                    bg-white text-gray-700
                                    hover:bg-orange-50 hover:text-orange-600
                                    dark:bg-gray-900 dark:text-gray-200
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

                        {/* LOGGED IN */}

                        {isLoggedIn ? (
                            <>
                                {/* NOTIFICATIONS */}

                                <IconButton
                                    onClick={() => setNotifOpen(true)}
                                    label="Notifications"
                                    showDot={unreadCount > 0}
                                >
                                    <Bell className="h-4 w-4" />
                                </IconButton>

                                {/* CART — ADMIN HIDE */}

                                {!isAdmin && (
                                    <IconButton
                                        onClick={() => setCartOpen(true)}
                                        label="Cart"
                                        count={cartCount}
                                    >
                                        <ShoppingCart className="h-4 w-4" />
                                    </IconButton>
                                )}

                                {/* USER DROPDOWN */}

                                <div ref={menuRef} className="relative">
                                    <motion.button
                                        type="button"
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.95 }}
                                        onClick={() =>
                                            setMenuOpen((previous) => !previous)
                                        }
                                        aria-label="Open user menu"
                                        aria-haspopup="menu"
                                        aria-expanded={menuOpen}
                                        className={`
                                            flex h-9 w-9 cursor-pointer sm:h-10 sm:w-10
                                            items-center justify-center rounded-full
                                            bg-gradient-to-br from-amber-500 to-orange-600
                                            text-sm font-bold text-white shadow-md
                                            shadow-orange-500/30 outline-none ring-2
                                            ring-offset-2 ring-offset-white
                                            transition-all dark:ring-offset-gray-950
                                            ${
                                                menuOpen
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
                                                    rounded-2xl border border-gray-200
                                                    bg-white p-2 shadow-xl
                                                    dark:border-gray-800 dark:bg-gray-900
                                                "
                                            >
                                                <div className="flex items-center gap-3 rounded-xl bg-orange-50/70 px-3 py-3 dark:bg-white/5">
                                                    <span className="
                                                        flex h-10 w-10 shrink-0 items-center
                                                        justify-center rounded-full
                                                        bg-gradient-to-br from-amber-500 to-orange-600
                                                        text-sm font-bold text-white
                                                    ">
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

                                                <NavLink
                                                    to="/dashboard/profile"
                                                    onClick={() => setMenuOpen(false)}
                                                    role="menuitem"
                                                    className="
                                                        flex w-full items-center gap-2
                                                        rounded-xl px-3 py-2.5
                                                        text-sm font-medium text-gray-700
                                                        transition-colors hover:bg-orange-50
                                                        hover:text-orange-600
                                                        dark:text-gray-200
                                                        dark:hover:bg-orange-500/10
                                                        dark:hover:text-orange-400
                                                    "
                                                >
                                                    <UserIcon className="h-4 w-4" />
                                                    Profile
                                                </NavLink>

                                                <button
                                                    type="button"
                                                    onClick={handleLogout}
                                                    role="menuitem"
                                                    className="
                                                        flex w-full cursor-pointer items-center
                                                        gap-2 rounded-xl px-3 py-2.5
                                                        text-sm font-medium text-gray-700
                                                        transition-colors hover:bg-red-50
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
                                {/* LOGIN */}

                                <NavLink to="/login">
                                    <motion.div
                                        whileHover={{ scale: 1.04, y: -1 }}
                                        whileTap={{ scale: 0.96 }}
                                    >
                                        <Button
                                            variant="outline"
                                            className="
                                                h-9 cursor-pointer rounded-xl
                                                border-gray-200 bg-white px-3
                                                text-sm text-gray-800
                                                hover:border-orange-300
                                                hover:bg-orange-50 hover:text-orange-600
                                                dark:border-gray-800 dark:bg-gray-900
                                                dark:text-white dark:hover:bg-white/10
                                                sm:px-4
                                            "
                                        >
                                            Login
                                        </Button>
                                    </motion.div>
                                </NavLink>

                                {/* SIGNUP */}

                                <NavLink to="/signup">
                                    <motion.div
                                        whileHover={{ scale: 1.04, y: -1 }}
                                        whileTap={{ scale: 0.96 }}
                                    >
                                        <Button
                                            className="
                                                h-9 cursor-pointer rounded-xl border-0
                                                bg-gradient-to-r from-amber-500 to-orange-500
                                                px-3 text-sm font-semibold text-white
                                                shadow-md shadow-orange-500/30
                                                hover:from-amber-600 hover:to-orange-600
                                                sm:px-4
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

            {/* MODAL & DRAWER */}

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

                    {!isAdmin && (
                        <CartDrawer
                            open={cartOpen}
                            onClose={() => setCartOpen(false)}
                            cart={cart}
                            onChangeQty={changeQty}
                            onRemove={removeFromCart}
                        />
                    )}
                </>
            )}
        </>
    );
};

export default Navbar;