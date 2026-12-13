import { useEffect, useState } from "react";
import {
  getSalesReport,
  getInventoryReport,
  getPurchaseReport,
  getRevenueReport,
} from "../services/reportService";
import "./Reports.css";

const Reports = () => {
  const [sales, setSales] = useState(null);
  const [inventory, setInventory] = useState(null);
  const [purchase, setPurchase] = useState(null);
  const [revenue, setRevenue] = useState(null);

  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const [loading, setLoading] = useState(true);
  const [salesLoading, setSalesLoading] = useState(false);
  const [error, setError] = useState("");

  const formatAmount = (amount) => {
    if (amount === null || amount === undefined) {
      return "₹0.00";
    }

    return `₹${Number(amount).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  const loadSummaryReports = async () => {
    try {
      setLoading(true);
      setError("");

      const [
        inventoryData,
        purchaseData,
        revenueData,
      ] = await Promise.all([
        getInventoryReport(),
        getPurchaseReport(),
        getRevenueReport(),
      ]);

      setInventory(inventoryData);
      setPurchase(purchaseData);
      setRevenue(revenueData);
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
          "Unable to load reports"
      );
    } finally {
      setLoading(false);
    }
  };

  const loadSalesReport = async () => {
    if (!fromDate || !toDate) {
      setError("Please select both From Date and To Date.");
      return;
    }

    if (fromDate > toDate) {
      setError("From Date cannot be greater than To Date.");
      return;
    }

    try {
      setSalesLoading(true);
      setError("");

      const data = await getSalesReport(
        fromDate,
        toDate
      );

      setSales(data);
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
          "Unable to load sales report"
      );
    } finally {
      setSalesLoading(false);
    }
  };

  useEffect(() => {
    loadSummaryReports();
  }, []);

  return (
    <div className="reports-page">

      {/* Header */}
      <div className="reports-header">
        <div>
          <h1>Reports</h1>
          <p>
            Monitor sales, inventory, purchases and revenue
          </p>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="reports-error">
          {error}
        </div>
      )}

      {/* Summary Cards */}
      {loading ? (
        <div className="reports-loading">
          Loading reports...
        </div>
      ) : (
        <div className="report-cards">

          <div className="report-card">
            <div className="report-card-icon">
              📦
            </div>

            <div>
              <span>Total Inventory</span>
              <strong>
                {inventory?.totalInventoryRecords ?? 0}
              </strong>
            </div>
          </div>

          <div className="report-card">
            <div className="report-card-icon">
              📊
            </div>

            <div>
              <span>Stock Quantity</span>
              <strong>
                {inventory?.totalStockQuantity ?? 0}
              </strong>
            </div>
          </div>

          <div className="report-card warning">
            <div className="report-card-icon">
              ⚠️
            </div>

            <div>
              <span>Low Stock</span>
              <strong>
                {inventory?.lowStockRecords ?? 0}
              </strong>
            </div>
          </div>

          <div className="report-card danger">
            <div className="report-card-icon">
              🚨
            </div>

            <div>
              <span>Out of Stock</span>
              <strong>
                {inventory?.outOfStockRecords ?? 0}
              </strong>
            </div>
          </div>

          <div className="report-card">
            <div className="report-card-icon">
              🛒
            </div>

            <div>
              <span>Purchase Orders</span>
              <strong>
                {purchase?.totalPurchaseOrders ?? 0}
              </strong>
            </div>
          </div>

          <div className="report-card revenue">
            <div className="report-card-icon">
              💰
            </div>

            <div>
              <span>Total Revenue</span>
              <strong>
                {formatAmount(revenue?.totalRevenue)}
              </strong>
            </div>
          </div>

          <div className="report-card paid">
            <div className="report-card-icon">
              ✅
            </div>

            <div>
              <span>Paid Revenue</span>
              <strong>
                {formatAmount(revenue?.paidRevenue)}
              </strong>
            </div>
          </div>

          <div className="report-card outstanding">
            <div className="report-card-icon">
              ⏳
            </div>

            <div>
              <span>Outstanding Revenue</span>
              <strong>
                {formatAmount(
                  revenue?.outstandingRevenue
                )}
              </strong>
            </div>
          </div>

        </div>
      )}

      {/* Sales Report */}
      <div className="sales-report-section">

        <div className="section-header">
          <div>
            <h2>Sales Report</h2>
            <p>
              View sales performance for a selected date range
            </p>
          </div>
        </div>

        <div className="date-filter">

          <div className="date-field">
            <label>From Date</label>

            <input
              type="date"
              value={fromDate}
              onChange={(e) =>
                setFromDate(e.target.value)
              }
            />
          </div>

          <div className="date-field">
            <label>To Date</label>

            <input
              type="date"
              value={toDate}
              onChange={(e) =>
                setToDate(e.target.value)
              }
            />
          </div>

          <button
            className="generate-report-btn"
            onClick={loadSalesReport}
            disabled={salesLoading}
          >
            {salesLoading
              ? "Loading..."
              : "Generate Report"}
          </button>

        </div>

        {sales && (
          <div className="sales-report-card">

            <div className="sales-report-heading">
              <div>
                <h3>Sales Summary</h3>

                <p>
                  {sales.fromDate} → {sales.toDate}
                </p>
              </div>
            </div>

            <div className="sales-stats">

              <div className="sales-stat">
                <span>Total Invoices</span>
                <strong>
                  {sales.totalInvoices}
                </strong>
              </div>

              <div className="sales-stat">
                <span>Paid Invoices</span>
                <strong>
                  {sales.paidInvoices}
                </strong>
              </div>

              <div className="sales-stat">
                <span>Cancelled Invoices</span>
                <strong>
                  {sales.cancelledInvoices}
                </strong>
              </div>

              <div className="sales-stat">
                <span>Total Sales</span>
                <strong>
                  {formatAmount(sales.totalSales)}
                </strong>
              </div>

              <div className="sales-stat">
                <span>Paid Sales</span>
                <strong>
                  {formatAmount(sales.paidSales)}
                </strong>
              </div>

              <div className="sales-stat">
                <span>Outstanding Sales</span>
                <strong>
                  {formatAmount(
                    sales.outstandingSales
                  )}
                </strong>
              </div>

              <div className="sales-stat">
                <span>Average Invoice Value</span>
                <strong>
                  {formatAmount(
                    sales.averageInvoiceValue
                  )}
                </strong>
              </div>

            </div>

          </div>
        )}

      </div>

    </div>
  );
};

export default Reports;