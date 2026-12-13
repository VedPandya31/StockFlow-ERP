import { useEffect, useState } from "react";
import { getMyPurchaseOrders } from "../services/purchaseService";
import "./MyPurchaseOrders.css";

const MyPurchaseOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    loadOrders();
  }, [page]);

  const loadOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getMyPurchaseOrders(page, 10);

      setOrders(data.content || []);
      setTotalPages(data.totalPages || 0);
    } catch (err) {
      console.error("Unable to load purchase orders", err);

      setError(
        "Purchase orders load thai shakya nahi."
      );
    } finally {
      setLoading(false);
    }
  };

  // View details using already loaded purchase order
  const handleViewDetails = (order) => {
    setSelectedOrder(order);
  };

  const closeModal = () => {
    setSelectedOrder(null);
  };

  const getStatusClass = (status) => {
    switch (status) {
      case "DRAFT":
        return "po-status draft";

      case "APPROVED":
        return "po-status approved";

      case "RECEIVED":
        return "po-status received";

      case "CANCELLED":
        return "po-status cancelled";

      default:
        return "po-status";
    }
  };

  if (loading) {
    return (
      <div className="my-purchase-page">
        <div className="page-loading">
          Loading purchase orders...
        </div>
      </div>
    );
  }

  return (
    <div className="my-purchase-page">

      {/* Header */}
      <div className="purchase-page-header">
        <div>
          <h1>My Purchase Orders</h1>

          <p>
            View purchase orders created for your supplier account
          </p>
        </div>

        <div className="purchase-summary">
          <span>Total Orders</span>
          <strong>{orders.length}</strong>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="purchase-error">
          {error}
        </div>
      )}

      {/* Table */}
      <div className="purchase-table-card">

        <div className="purchase-table-header">
          <h2>Purchase Orders</h2>
        </div>

        {orders.length === 0 ? (
          <div className="empty-purchase">

            <div className="empty-icon">
              📋
            </div>

            <h3>
              No Purchase Orders Found
            </h3>

            <p>
              There are no purchase orders available for your supplier account.
            </p>

          </div>
        ) : (
          <div className="table-wrapper">

            <table className="purchase-table">

              <thead>
                <tr>
                  <th>Order Number</th>
                  <th>Warehouse</th>
                  <th>Status</th>
                  <th>Total Amount</th>
                  <th>Created Date</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>

                {orders.map((order) => (
                  <tr key={order.id}>

                    <td>
                      <strong className="order-number">
                        {order.orderNumber}
                      </strong>
                    </td>

                    <td>
                      {order.warehouseName || "-"}
                    </td>

                    <td>
                      <span
                        className={getStatusClass(order.status)}
                      >
                        {order.status}
                      </span>
                    </td>

                    <td>
                      ₹
                      {Number(
                        order.totalAmount || 0
                      ).toLocaleString("en-IN", {
                        minimumFractionDigits: 2,
                      })}
                    </td>

                    <td>
                      {order.createdAt
                        ? new Date(
                            order.createdAt
                          ).toLocaleDateString("en-IN")
                        : "-"}
                    </td>

                    <td>
                      <button
                        className="view-order-btn"
                        onClick={() =>
                          handleViewDetails(order)
                        }
                      >
                        View Details
                      </button>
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
        <div className="purchase-pagination">

          <button
            disabled={page === 0}
            onClick={() =>
              setPage(
                (previous) => previous - 1
              )
            }
          >
            ← Previous
          </button>

          <span>
            Page {page + 1} of {totalPages}
          </span>

          <button
            disabled={page >= totalPages - 1}
            onClick={() =>
              setPage(
                (previous) => previous + 1
              )
            }
          >
            Next →
          </button>

        </div>
      )}

      {/* Details Modal */}
      {selectedOrder && (
        <div className="purchase-modal-overlay">

          <div className="purchase-modal">

            <div className="purchase-modal-header">

              <div>
                <h2>
                  Purchase Order Details
                </h2>

                <span>
                  {selectedOrder.orderNumber}
                </span>
              </div>

              <button
                className="close-modal-btn"
                onClick={closeModal}
              >
                ×
              </button>

            </div>

            {/* Order Information */}
            <div className="purchase-detail-grid">

              <div>
                <span>Supplier</span>

                <strong>
                  {selectedOrder.supplierName || "-"}
                </strong>
              </div>

              <div>
                <span>Warehouse</span>

                <strong>
                  {selectedOrder.warehouseName || "-"}
                </strong>
              </div>

              <div>
                <span>Status</span>

                <strong>
                  {selectedOrder.status}
                </strong>
              </div>

              <div>
                <span>Total Amount</span>

                <strong>
                  ₹
                  {Number(
                    selectedOrder.totalAmount || 0
                  ).toLocaleString("en-IN", {
                    minimumFractionDigits: 2,
                  })}
                </strong>
              </div>

            </div>

            {/* Order Items */}
            <div className="order-items-section">

              <h3>
                Order Items
              </h3>

              {selectedOrder.items?.length > 0 ? (
                <div className="table-wrapper">

                  <table className="items-table">

                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>SKU</th>
                        <th>Quantity</th>
                        <th>Unit Price</th>
                        <th>Subtotal</th>
                      </tr>
                    </thead>

                    <tbody>

                      {selectedOrder.items.map(
                        (item) => (
                          <tr key={item.id}>

                            <td>
                              {item.productName || "-"}
                            </td>

                            <td>
                              {item.sku || "-"}
                            </td>

                            <td>
                              {item.quantity}
                            </td>

                            <td>
                              ₹
                              {Number(
                                item.unitPrice || 0
                              ).toLocaleString("en-IN", {
                                minimumFractionDigits: 2,
                              })}
                            </td>

                            <td>
                              ₹
                              {Number(
                                item.subtotal || 0
                              ).toLocaleString("en-IN", {
                                minimumFractionDigits: 2,
                              })}
                            </td>

                          </tr>
                        )
                      )}

                    </tbody>

                  </table>

                </div>
              ) : (
                <p className="no-items">
                  No items available.
                </p>
              )}

            </div>

            {/* Notes */}
            {selectedOrder.notes && (
              <div className="order-notes">

                <strong>
                  Notes
                </strong>

                <p>
                  {selectedOrder.notes}
                </p>

              </div>
            )}

          </div>

        </div>
      )}

    </div>
  );
};

export default MyPurchaseOrders;