
import { createRoot } from "react-dom/client";
import "./index.css";

import {
  BrowserRouter,
  Navigate,
  Outlet,
  Route,
  Routes,
} from "react-router-dom";

import RootLayout from "./pages/RootLayout.tsx";
import Login from "./pages/Login.tsx";
import Signup from "./pages/Signup.tsx";
import About from "./pages/About.tsx";
import App from "./App.tsx";

import UserLayout from "./pages/users/UserLayout.tsx";
import UserHome from "./pages/users/UserHome.tsx";
import UserProfile from "./pages/users/UserProfile.tsx";
import ProductDetails from "./pages/users/ProductDetails.tsx";

import OAuthSeccess from "./pages/OAuthSeccess.tsx";
import OAuthFailure from "./pages/OAuthFailure.tsx";

import AdminDashboard from "./pages/admin/AdminDashboard.tsx";
import AdminLayout from "./pages/admin/AdminLayout.tsx";
import Products from "./pages/admin/Products.tsx";
import AddProducts from "./pages/admin/forms/AddProducts.tsx";

import Categories from "./pages/admin/Categories.tsx";
import AddCategories from "./pages/admin/forms/AddCategories.tsx";

import SubCategories from "./pages/admin/SubCategories.tsx";
import AddSubCategories from "./pages/admin/forms/AddSubCategories.tsx";

import Orders from "./pages/admin/order/Orders.tsx";
import OrderDetails from "./pages/admin/order/OrderDetails.tsx";
import Shipments from "./pages/admin/order/Shipments.tsx";
import Returns from "./pages/admin/order/Returns.tsx";
import Refunds from "./pages/admin/order/Refunds.tsx";

import Customers from "./pages/admin/Customers.tsx";
import Reviews from "./pages/admin/Reviews.tsx";
import Coupons from "./pages/admin/Coupons.tsx";
import AddCoupons from "./pages/admin/forms/AddCoupons.tsx";
import Inventory from "./pages/admin/Inventory.tsx";
import Analytics from "./pages/admin/Analytics.tsx";
import Settings from "./pages/admin/Settings.tsx";

import useAuth from "@/auth/store";
import Payment from "./pages/users/Order/Payment.tsx";
import OrderSuccess from "./pages/users/Order/OrderSuccess.tsx";
import MyOrders from "./pages/users/Order/MyOrders.tsx";
import UserOrderDetails from "./pages/users/Order/UserOrderDetails.tsx";

/* =========================================================
   ADMIN GUARD
========================================================= */

const AdminRoute = () => {
  const user = useAuth((state) => state.user) as
    | {
      roles?: {
        name: string;
      }[];
    }
    | null;

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const isAdmin = user.roles?.some(
    (role) => role.name === "ROLE_ADMIN"
  );

  return isAdmin ? (
    <Outlet />
  ) : (
    <Navigate to="/dashboard" replace />
  );
};

/* =========================================================
   USER GUARD
========================================================= */

const UserRoute = () => {
  const user = useAuth((state) => state.user) as
    | {
      roles?: {
        name: string;
      }[];
    }
    | null;

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const isAdmin = user.roles?.some(
    (role) => role.name === "ROLE_ADMIN"
  );

  return isAdmin ? (
    <Navigate to="/admin" replace />
  ) : (
    <Outlet />
  );
};

/* =========================================================
   APPLICATION ROUTES
========================================================= */

createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <Routes>

      {/* =================================================
          ROOT LAYOUT
      ================================================= */}

      <Route path="/" element={<RootLayout />}>

        {/* HOME */}
        <Route index element={<App />} />

        {/* AUTHENTICATION */}
        <Route path="login" element={<Login />} />
        <Route path="signup" element={<Signup />} />
        <Route path="about" element={<About />} />

        {/* =================================================
            USER ROUTES
        ================================================= */}

        <Route element={<UserRoute />}>

          <Route path="dashboard" element={<UserLayout />}>
            <Route index element={<UserHome />} />

            <Route
              path="profile"
              element={<UserProfile />}
            />
          </Route>

          <Route
            path="user/product/:id"
            element={<ProductDetails />}
          />

          <Route path="/user/payment"
            element={<Payment />} />

          <Route path="/user/order-success"
            element={<OrderSuccess />} />

          <Route path="/user/orders"
            element={<MyOrders />} />
        </Route>

        <Route path="/user/userorderdetails" 
        element={<UserOrderDetails />} />

        {/* =================================================
            ADMIN ROUTES
        ================================================= */}

        <Route path="admin" element={<AdminRoute />}>

          {/* ADMIN LAYOUT */}
          <Route element={<AdminLayout />}>

            {/* ADMIN DASHBOARD */}
            <Route
              index
              element={<AdminDashboard />}
            />

            {/* PRODUCTS */}
            <Route
              path="products"
              element={<Products />}
            />

            <Route
              path="add-products"
              element={<AddProducts />}
            />

            <Route
              path="add-products/:id"
              element={<AddProducts />}
            />

            {/* CATEGORIES */}
            <Route
              path="categories"
              element={<Categories />}
            />

            <Route
              path="add-categories"
              element={<AddCategories />}
            />

            {/* SUB CATEGORIES */}
            <Route
              path="sub-categories"
              element={<SubCategories />}
            />

            <Route
              path="add-sub-categories"
              element={<AddSubCategories />}
            />

            {/* =================================================
                ORDERS MODULE
            ================================================= */}

            {/* ORDERS LISTING */}
            <Route
              path="orders"
              element={<Orders />}
            />

            {/* ORDER DETAILS */}
            <Route
              path="order-details"
              element={<OrderDetails />}
            />

            {/* SHIPMENTS MANAGEMENT */}
            <Route
              path="shipments"
              element={<Shipments />}
            />

            {/* RETURNS MANAGEMENT */}
            <Route
              path="returns"
              element={<Returns />}
            />

            {/* REFUNDS MANAGEMENT */}
            <Route
              path="refunds"
              element={<Refunds />}
            />

            {/* =================================================
                OTHER ADMIN MODULES
            ================================================= */}

            {/* CUSTOMERS */}
            <Route
              path="customers"
              element={<Customers />}
            />

            {/* REVIEWS */}
            <Route
              path="reviews"
              element={<Reviews />}
            />

            {/* COUPONS */}
            <Route
              path="coupons"
              element={<Coupons />}
            />

            <Route
              path="add-coupons"
              element={<AddCoupons />}
            />

            {/* INVENTORY */}
            <Route
              path="inventory"
              element={<Inventory />}
            />

            {/* ANALYTICS */}
            <Route
              path="analytics"
              element={<Analytics />}
            />

            {/* SETTINGS */}
            <Route
              path="settings"
              element={<Settings />}
            />

          </Route>
        </Route>

        {/* =================================================
            OAUTH ROUTES
        ================================================= */}

        <Route
          path="oauth/success"
          element={<OAuthSeccess />}
        />

        <Route
          path="oauth/failure"
          element={<OAuthFailure />}
        />

      </Route>
    </Routes>
  </BrowserRouter>
);
