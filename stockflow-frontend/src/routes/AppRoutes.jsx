import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Login from "../pages/Login";
import Dashboard from "../pages/Dashboard";
import Products from "../pages/Products";
import Warehouses from "../pages/Warehouses";
import Inventory from "../pages/Inventory";
import StockMovements from "../pages/StockMovements";
import Customers from "../pages/Customers";
import Suppliers from "../pages/Suppliers";
import Purchases from "../pages/Purchases";
import SalesOrders from "../pages/SalesOrders";
import Invoices from "../pages/Invoices";
import Reports from "../pages/Reports";
import Settings from "../pages/Settings";
import Users from "../pages/Users";
import MyPurchaseOrders from "../pages/MyPurchaseOrders";

import MainLayout from "../layouts/MainLayout";

const AppRoutes = () => {
  return (
    <BrowserRouter>
      <Routes>

        {/* =====================================================
            LOGIN
            ===================================================== */}
        <Route
          path="/login"
          element={<Login />}
        />

        {/* =====================================================
            MAIN LAYOUT
            All protected application pages are inside
            MainLayout so Sidebar + Navbar remain visible.
            ===================================================== */}
        <Route element={<MainLayout />}>

          {/* Dashboard */}
          <Route
            path="/dashboard"
            element={<Dashboard />}
          />

          {/* Products */}
          <Route
            path="/products"
            element={<Products />}
          />

          {/* Warehouses */}
          <Route
            path="/warehouses"
            element={<Warehouses />}
          />

          {/* Inventory */}
          <Route
            path="/inventory"
            element={<Inventory />}
          />

          {/* Stock Movements */}
          <Route
            path="/stock-movements"
            element={<StockMovements />}
          />

          {/* Customers */}
          <Route
            path="/customers"
            element={<Customers />}
          />

          {/* Suppliers */}
          <Route
            path="/suppliers"
            element={<Suppliers />}
          />

          {/* Purchase Orders */}
          <Route
            path="/purchases"
            element={<Purchases />}
          />

          {/* Sales Orders */}
          <Route
            path="/sales-orders"
            element={<SalesOrders />}
          />

          {/* Invoices */}
          <Route
            path="/invoices"
            element={<Invoices />}
          />

          {/* Reports */}
          <Route
            path="/reports"
            element={<Reports />}
          />

          {/* Settings */}
          <Route
            path="/settings"
            element={<Settings />}
          />
          <Route
            path="/my-purchase-orders"
            element={<MyPurchaseOrders />}
          />

          {/* User Management */}
          <Route
            path="/users"
            element={<Users />}
          />

        </Route>

        {/* =====================================================
            DEFAULT ROUTE
            ===================================================== */}
        <Route
          path="/"
          element={
            <Navigate
              to="/login"
              replace
            />
          }
        />

        {/* =====================================================
            404
            ===================================================== */}
        <Route
          path="*"
          element={
            <div>
              Page Not Found
            </div>
          }
        />

      </Routes>
    </BrowserRouter>
  );
};

export default AppRoutes;