import { useEffect, useState } from "react";
import {
  getInvoices,
  markInvoiceAsPaid,
  cancelInvoice,
} from "../services/invoiceService";
import "./Invoices.css";

const Invoices = () => {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const [selectedInvoice, setSelectedInvoice] = useState(null);

  const loadInvoices = async (currentPage = 0) => {
    try {
      setLoading(true);
      setError("");

      const data = await getInvoices(currentPage, 10);

      setInvoices(data.content || []);
      setPage(data.number || 0);
      setTotalPages(data.totalPages || 0);
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message || "Unable to load invoices"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInvoices(0);
  }, []);

  const handlePay = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to mark this invoice as PAID?"
    );

    if (!confirmed) return;

    try {
      setError("");

      await markInvoiceAsPaid(id);
      await loadInvoices(page);
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message ||
          "Unable to mark invoice as paid"
      );
    }
  };

  const handleCancel = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this invoice?"
    );

    if (!confirmed) return;

    try {
      setError("");

      await cancelInvoice(id);
      await loadInvoices(page);
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message ||
          "Unable to cancel invoice"
      );
    }
  };

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatAmount = (amount) => {
    if (amount === null || amount === undefined) {
      return "₹0.00";
    }

    return `₹${Number(amount).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  const getStatusClass = (status) => {
    switch (status) {
      case "PAID":
        return "paid";

      case "CANCELLED":
        return "cancelled";

      case "PENDING":
        return "pending";

      default:
        return "default";
    }
  };

  return (
    <div className="invoices-page">

      {/* Header */}
      <div className="invoices-header">
        <div>
          <h1>Invoices</h1>
          <p>
            Manage invoices, payments and billing records
          </p>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="invoices-error">
          {error}
        </div>
      )}

      {/* Invoice Card */}
      <div className="invoices-card">

        {loading ? (
          <div className="invoices-loading">
            Loading invoices...
          </div>
        ) : invoices.length === 0 ? (
          <div className="invoices-empty">
            No invoices found.
          </div>
        ) : (
          <div className="invoices-table-wrapper">

            <table className="invoices-table">

              <thead>
                <tr>
                  <th>Invoice</th>
                  <th>Sales Order</th>
                  <th>Customer</th>
                  <th>Warehouse</th>
                  <th>Grand Total</th>
                  <th>Status</th>
                  <th>Issued</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>

                {invoices.map((invoice) => (

                  <tr key={invoice.id}>

                    <td>
                      <button
                        className="invoice-number"
                        onClick={() =>
                          setSelectedInvoice(invoice)
                        }
                      >
                        {invoice.invoiceNumber}
                      </button>
                    </td>

                    <td>
                      {invoice.salesOrderNumber || "-"}
                    </td>

                    <td>
                      <strong>
                        {invoice.customerName || "-"}
                      </strong>
                    </td>

                    <td>
                      {invoice.warehouseName || "-"}
                    </td>

                    <td className="invoice-total">
                      {formatAmount(invoice.grandTotal)}
                    </td>

                    <td>
                      <span
                        className={`invoice-status ${getStatusClass(
                          invoice.status
                        )}`}
                      >
                        {invoice.status}
                      </span>
                    </td>

                    <td>
                      {formatDate(invoice.issuedAt)}
                    </td>

                    <td>

                      <div className="invoice-actions">

                        <button
                          className="view-btn"
                          onClick={() =>
                            setSelectedInvoice(invoice)
                          }
                        >
                          View
                        </button>

                        {invoice.status !== "PAID" &&
                          invoice.status !== "CANCELLED" && (
                            <>
                              <button
                                className="pay-btn"
                                onClick={() =>
                                  handlePay(invoice.id)
                                }
                              >
                                Pay
                              </button>

                              <button
                                className="cancel-btn"
                                onClick={() =>
                                  handleCancel(invoice.id)
                                }
                              >
                                Cancel
                              </button>
                            </>
                          )}

                      </div>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>
        )}

      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="invoices-pagination">

          <button
            disabled={page === 0}
            onClick={() => loadInvoices(page - 1)}
          >
            ← Previous
          </button>

          <span>
            Page {page + 1} of {totalPages}
          </span>

          <button
            disabled={page >= totalPages - 1}
            onClick={() => loadInvoices(page + 1)}
          >
            Next →
          </button>

        </div>
      )}

      {/* Invoice Details Modal */}
      {selectedInvoice && (
        <div className="invoice-modal-overlay">

          <div className="invoice-modal">

            <div className="invoice-modal-header">

              <div>
                <h2>
                  {selectedInvoice.invoiceNumber}
                </h2>

                <p>
                  Invoice Details
                </p>
              </div>

              <button
                className="invoice-modal-close"
                onClick={() =>
                  setSelectedInvoice(null)
                }
              >
                ×
              </button>

            </div>

            <div className="invoice-summary">

              <div>
                <span>Status</span>

                <strong>
                  {selectedInvoice.status}
                </strong>
              </div>

              <div>
                <span>Customer</span>

                <strong>
                  {selectedInvoice.customerName || "-"}
                </strong>
              </div>

              <div>
                <span>Warehouse</span>

                <strong>
                  {selectedInvoice.warehouseName || "-"}
                </strong>
              </div>

              <div>
                <span>Sales Order</span>

                <strong>
                  {selectedInvoice.salesOrderNumber || "-"}
                </strong>
              </div>

            </div>

            {/* Items */}
            <div className="invoice-items">

              <h3>Invoice Items</h3>

              {selectedInvoice.items?.length > 0 ? (
                <table>

                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>SKU</th>
                      <th>Qty</th>
                      <th>Unit Price</th>
                      <th>Subtotal</th>
                    </tr>
                  </thead>

                  <tbody>

                    {selectedInvoice.items.map((item) => (

                      <tr key={item.id}>

                        <td>
                          {item.productName}
                        </td>

                        <td>
                          {item.sku}
                        </td>

                        <td>
                          {item.quantity}
                        </td>

                        <td>
                          {formatAmount(item.unitPrice)}
                        </td>

                        <td>
                          {formatAmount(item.subtotal)}
                        </td>

                      </tr>

                    ))}

                  </tbody>

                </table>
              ) : (
                <p>No invoice items available.</p>
              )}

            </div>

            {/* Totals */}
            <div className="invoice-totals">

              <div>
                <span>Subtotal</span>
                <strong>
                  {formatAmount(
                    selectedInvoice.subtotal
                  )}
                </strong>
              </div>

              <div>
                <span>Tax</span>
                <strong>
                  {formatAmount(selectedInvoice.tax)}
                </strong>
              </div>

              <div>
                <span>Discount</span>
                <strong>
                  {formatAmount(
                    selectedInvoice.discount
                  )}
                </strong>
              </div>

              <div className="grand-total">
                <span>Grand Total</span>
                <strong>
                  {formatAmount(
                    selectedInvoice.grandTotal
                  )}
                </strong>
              </div>

            </div>

          </div>

        </div>
      )}

    </div>
  );
};

export default Invoices;