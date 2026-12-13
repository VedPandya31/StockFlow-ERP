import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getDashboard } from "../services/dashboardService";
import { useAuth } from "../context/AuthContext";
import "./Dashboard.css";

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const data = await getDashboard();
        setDashboard(data);
      } catch (err) {
        console.error(err);
        setError("Dashboard data load thai shakyo nahi.");
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  if (loading) {
    return (
      <div className="dashboard-page">
        <div className="dashboard-loading">
          Loading StockFlow Dashboard...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-page">
        <div className="dashboard-error">{error}</div>
      </div>
    );
  }

  if (!dashboard) {
    return (
      <div className="dashboard-page">
        <div className="dashboard-error">
          Dashboard data unavailable.
        </div>
      </div>
    );
  }

  const role = user?.role;

  const money = (value) => {
    return `₹${Number(value || 0).toLocaleString("en-IN")}`;
  };

  const getRoleTitle = () => {
    switch (role) {
      case "ADMIN":
        return "Administrator Dashboard";

      case "INVENTORY_MANAGER":
        return "Inventory Manager Dashboard";

      case "SALES_EXECUTIVE":
        return "Sales Executive Dashboard";

      case "SUPPLIER":
        return "Supplier Dashboard";

      default:
        return "Dashboard";
    }
  };

  return (
    <div className="dashboard-page">

      {/* Header */}
      <div className="dashboard-header">
        <div>
          <h1>{getRoleTitle()}</h1>

          <p>
            Welcome back, {user?.fullName || "User"}
          </p>
        </div>

        <div className="dashboard-status">
          <span></span>
          System Online
        </div>
      </div>

      {/* =====================================================
          INVENTORY MANAGER
          ===================================================== */}

      {role === "INVENTORY_MANAGER" && (
        <>
          {/* Inventory Overview */}
          <section className="dashboard-section">
            <h2>Inventory Overview</h2>

            <div className="stats-grid">

              <div
                className="stat-card dashboard-clickable"
                onClick={() => navigate("/products")}
              >
                <div className="stat-icon">📦</div>

                <div>
                  <p>Total Products</p>
                  <h3>{dashboard.totalProducts}</h3>
                </div>
              </div>

              <div
                className="stat-card dashboard-clickable"
                onClick={() => navigate("/warehouses")}
              >
                <div className="stat-icon">🏭</div>

                <div>
                  <p>Total Warehouses</p>
                  <h3>{dashboard.totalWarehouses}</h3>
                </div>
              </div>

              <div
                className="stat-card dashboard-clickable"
                onClick={() => navigate("/inventory")}
              >
                <div className="stat-icon">📋</div>

                <div>
                  <p>Inventory Records</p>
                  <h3>{dashboard.totalInventoryRecords}</h3>
                </div>
              </div>

              <div
                className="stat-card dashboard-clickable"
                onClick={() => navigate("/suppliers")}
              >
                <div className="stat-icon">🚚</div>

                <div>
                  <p>Total Suppliers</p>
                  <h3>{dashboard.totalSuppliers}</h3>
                </div>
              </div>

            </div>
          </section>

          {/* Stock Status */}
          <section className="dashboard-section">
            <h2>Stock Status</h2>

            <div className="two-column-grid">

              <div className="dashboard-panel">
                <h3>Inventory Health</h3>

                <div className="data-row">
                  <span>Total Inventory Records</span>

                  <strong>
                    {dashboard.totalInventoryRecords}
                  </strong>
                </div>

                <div className="data-row warning">
                  <span>Low Stock Products</span>

                  <strong>
                    {dashboard.lowStockProducts}
                  </strong>
                </div>

                <div className="data-row danger">
                  <span>Out of Stock</span>

                  <strong>
                    {dashboard.outOfStockProducts}
                  </strong>
                </div>
              </div>

              <div className="dashboard-panel">
                <h3>Purchase Overview</h3>

                <div className="data-row">
                  <span>Total Purchase Orders</span>

                  <strong>
                    {dashboard.totalPurchaseOrders}
                  </strong>
                </div>

                <div className="data-row">
                  <span>Pending Purchase Orders</span>

                  <strong>
                    {dashboard.pendingPurchaseOrders}
                  </strong>
                </div>

                <div className="data-row">
                  <span>Total Suppliers</span>

                  <strong>
                    {dashboard.totalSuppliers}
                  </strong>
                </div>
              </div>

            </div>
          </section>

          {/* Sales Overview */}
          <section className="dashboard-section">
            <h2>Sales Overview</h2>

            <div className="dashboard-panel">

              <div className="data-row">
                <span>Total Sales Orders</span>

                <strong>
                  {dashboard.totalSalesOrders}
                </strong>
              </div>

              <div className="data-row">
                <span>Pending Orders</span>

                <strong>
                  {dashboard.pendingSalesOrders}
                </strong>
              </div>

              <div className="data-row">
                <span>Confirmed Orders</span>

                <strong>
                  {dashboard.confirmedSalesOrders}
                </strong>
              </div>

              <div className="data-row">
                <span>Completed Orders</span>

                <strong>
                  {dashboard.completedSalesOrders}
                </strong>
              </div>

            </div>
          </section>
        </>
      )}

      {/* =====================================================
          SALES EXECUTIVE
          ===================================================== */}

      {role === "SALES_EXECUTIVE" && (
        <>
          <section className="dashboard-section">
            <h2>Sales Overview</h2>

            <div className="stats-grid">

              <div
                className="stat-card dashboard-clickable"
                onClick={() => navigate("/customers")}
              >
                <div className="stat-icon">👥</div>

                <div>
                  <p>Total Customers</p>
                  <h3>{dashboard.totalCustomers}</h3>
                </div>
              </div>

              <div
                className="stat-card dashboard-clickable"
                onClick={() => navigate("/sales-orders")}
              >
                <div className="stat-icon">💰</div>

                <div>
                  <p>Total Sales Orders</p>
                  <h3>{dashboard.totalSalesOrders}</h3>
                </div>
              </div>

              <div
                className="stat-card dashboard-clickable"
                onClick={() => navigate("/sales-orders")}
              >
                <div className="stat-icon">⏳</div>

                <div>
                  <p>Pending Orders</p>
                  <h3>{dashboard.pendingSalesOrders}</h3>
                </div>
              </div>

              <div
                className="stat-card dashboard-clickable"
                onClick={() => navigate("/sales-orders")}
              >
                <div className="stat-icon">✅</div>

                <div>
                  <p>Completed Orders</p>
                  <h3>{dashboard.completedSalesOrders}</h3>
                </div>
              </div>

            </div>
          </section>

          <section className="dashboard-section">
            <h2>Invoices & Revenue</h2>

            <div className="two-column-grid">

              <div className="dashboard-panel">
                <h3>Invoices</h3>

                <div className="data-row">
                  <span>Total Invoices</span>
                  <strong>{dashboard.totalInvoices}</strong>
                </div>

                <div className="data-row">
                  <span>Issued</span>
                  <strong>{dashboard.issuedInvoices}</strong>
                </div>

                <div className="data-row">
                  <span>Paid</span>
                  <strong>{dashboard.paidInvoices}</strong>
                </div>

                <div className="data-row danger">
                  <span>Cancelled</span>
                  <strong>{dashboard.cancelledInvoices}</strong>
                </div>
              </div>

              <div className="dashboard-panel">
                <h3>Revenue</h3>

                <div className="data-row">
                  <span>Total Revenue</span>
                  <strong>{money(dashboard.totalRevenue)}</strong>
                </div>

                <div className="data-row">
                  <span>Paid Revenue</span>
                  <strong>{money(dashboard.paidRevenue)}</strong>
                </div>
              </div>

            </div>
          </section>
        </>
      )}

      {/* =====================================================
          SUPPLIER
          ===================================================== */}

      {role === "SUPPLIER" && (
        <>
          <section className="dashboard-section">
            <h2>Supplier Overview</h2>

            <div className="stats-grid">

              <div
                className="stat-card dashboard-clickable"
                onClick={() => navigate("/my-purchase-orders")}
              >
                <div className="stat-icon">🛒</div>

                <div>
                  <p>Total Purchase Orders</p>
                  <h3>{dashboard.totalPurchaseOrders}</h3>
                </div>
              </div>

              <div
                className="stat-card dashboard-clickable"
                onClick={() => navigate("/my-purchase-orders")}
              >
                <div className="stat-icon">⏳</div>

                <div>
                  <p>Pending Purchase Orders</p>
                  <h3>{dashboard.pendingPurchaseOrders}</h3>
                </div>
              </div>

              <div
                className="stat-card dashboard-clickable"
                onClick={() => navigate("/products")}
              >
                <div className="stat-icon">📦</div>

                <div>
                  <p>Total Products</p>
                  <h3>{dashboard.totalProducts}</h3>
                </div>
              </div>

              <div
                className="stat-card dashboard-clickable"
                onClick={() => navigate("/warehouses")}
              >
                <div className="stat-icon">🏭</div>

                <div>
                  <p>Total Warehouses</p>
                  <h3>{dashboard.totalWarehouses}</h3>
                </div>
              </div>

            </div>
          </section>

          <section className="dashboard-section">
            <h2>Purchase Orders</h2>

            <div className="dashboard-panel">

              <div className="data-row">
                <span>Total Purchase Orders</span>

                <strong>
                  {dashboard.totalPurchaseOrders}
                </strong>
              </div>

              <div className="data-row">
                <span>Pending Purchase Orders</span>

                <strong>
                  {dashboard.pendingPurchaseOrders}
                </strong>
              </div>

            </div>
          </section>
        </>
      )}

      {/* =====================================================
          ADMIN
          ===================================================== */}

      {role === "ADMIN" && (
        <>
          <section className="dashboard-section">
            <h2>Overview</h2>

            <div className="stats-grid">

              {/* PRODUCTS */}
              <div
                className="stat-card dashboard-clickable"
                onClick={() => navigate("/products")}
              >
                <div className="stat-icon">📦</div>

                <div>
                  <p>Total Products</p>
                  <h3>{dashboard.totalProducts}</h3>
                </div>
              </div>

              {/* CUSTOMERS */}
              <div
                className="stat-card dashboard-clickable"
                onClick={() => navigate("/customers")}
              >
                <div className="stat-icon">👥</div>

                <div>
                  <p>Total Customers</p>
                  <h3>{dashboard.totalCustomers}</h3>
                </div>
              </div>

              {/* SUPPLIERS */}
              <div
                className="stat-card dashboard-clickable"
                onClick={() => navigate("/suppliers")}
              >
                <div className="stat-icon">🚚</div>

                <div>
                  <p>Total Suppliers</p>
                  <h3>{dashboard.totalSuppliers}</h3>
                </div>
              </div>

              {/* WAREHOUSES */}
              <div
                className="stat-card dashboard-clickable"
                onClick={() => navigate("/warehouses")}
              >
                <div className="stat-icon">🏭</div>

                <div>
                  <p>Total Warehouses</p>
                  <h3>{dashboard.totalWarehouses}</h3>
                </div>
              </div>

            </div>
          </section>

          <section className="dashboard-section">
            <h2>Revenue</h2>

            <div className="revenue-grid">

              <div className="revenue-card">
                <p>Total Revenue</p>

                <h3>
                  {money(dashboard.totalRevenue)}
                </h3>
              </div>

              <div className="revenue-card">
                <p>Paid Revenue</p>

                <h3>
                  {money(dashboard.paidRevenue)}
                </h3>
              </div>

            </div>
          </section>

          <section className="dashboard-section">
            <h2>Sales & Invoices</h2>

            <div className="two-column-grid">

              <div className="dashboard-panel">
                <h3>Sales Orders</h3>

                <div className="data-row">
                  <span>Total</span>
                  <strong>
                    {dashboard.totalSalesOrders}
                  </strong>
                </div>

                <div className="data-row">
                  <span>Pending</span>
                  <strong>
                    {dashboard.pendingSalesOrders}
                  </strong>
                </div>

                <div className="data-row">
                  <span>Confirmed</span>
                  <strong>
                    {dashboard.confirmedSalesOrders}
                  </strong>
                </div>

                <div className="data-row">
                  <span>Completed</span>
                  <strong>
                    {dashboard.completedSalesOrders}
                  </strong>
                </div>

                <div className="data-row">
                  <span>Cancelled</span>
                  <strong>
                    {dashboard.cancelledSalesOrders}
                  </strong>
                </div>
              </div>

              <div className="dashboard-panel">
                <h3>Invoices</h3>

                <div className="data-row">
                  <span>Total</span>
                  <strong>
                    {dashboard.totalInvoices}
                  </strong>
                </div>

                <div className="data-row">
                  <span>Issued</span>
                  <strong>
                    {dashboard.issuedInvoices}
                  </strong>
                </div>

                <div className="data-row">
                  <span>Paid</span>
                  <strong>
                    {dashboard.paidInvoices}
                  </strong>
                </div>

                <div className="data-row">
                  <span>Cancelled</span>
                  <strong>
                    {dashboard.cancelledInvoices}
                  </strong>
                </div>
              </div>

            </div>
          </section>

          <section className="dashboard-section">
            <h2>Purchase & Inventory</h2>

            <div className="two-column-grid">

              <div className="dashboard-panel">
                <h3>Purchase Orders</h3>

                <div className="data-row">
                  <span>Total Purchase Orders</span>

                  <strong>
                    {dashboard.totalPurchaseOrders}
                  </strong>
                </div>

                <div className="data-row">
                  <span>Pending Purchase Orders</span>

                  <strong>
                    {dashboard.pendingPurchaseOrders}
                  </strong>
                </div>
              </div>

              <div className="dashboard-panel">
                <h3>Inventory</h3>

                <div className="data-row">
                  <span>Total Inventory Records</span>

                  <strong>
                    {dashboard.totalInventoryRecords}
                  </strong>
                </div>

                <div className="data-row warning">
                  <span>Low Stock Products</span>

                  <strong>
                    {dashboard.lowStockProducts}
                  </strong>
                </div>

                <div className="data-row danger">
                  <span>Out of Stock</span>

                  <strong>
                    {dashboard.outOfStockProducts}
                  </strong>
                </div>
              </div>

            </div>
          </section>
        </>
      )}

    </div>
  );
};

export default Dashboard;