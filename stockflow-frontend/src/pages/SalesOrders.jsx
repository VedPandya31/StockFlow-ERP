import { useEffect, useState } from "react";
import {
  getSalesOrders,
  getSalesOrderById,
  createSalesOrder,
  confirmSalesOrder,
  cancelSalesOrder,
  completeSalesOrder,
  getSalesOrdersByStatus,
} from "../services/salesOrderService";

import { getCustomers } from "../services/customerService";
import { getWarehouses } from "../services/warehouseService";
import { getProducts } from "../services/productService";

import "./SalesOrders.css";

const SalesOrders = () => {
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [products, setProducts] = useState([]);

  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const [statusFilter, setStatusFilter] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  const [selectedOrder, setSelectedOrder] = useState(null);

  const [formData, setFormData] = useState({
    customerId: "",
    warehouseId: "",
    items: [
      {
        productId: "",
        quantity: 1,
      },
    ],
  });

  const loadOrders = async () => {
    try {
      setLoading(true);
      setError("");

      let data;

      if (statusFilter) {
        data = await getSalesOrdersByStatus(
          statusFilter,
          page,
          10
        );
      } else {
        data = await getSalesOrders(page, 10);
      }

      setOrders(data.content || []);
      setTotalPages(data.totalPages || 0);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load sales orders"
      );
    } finally {
      setLoading(false);
    }
  };

  const loadFormData = async () => {
    try {
      const [customerData, warehouseData, productData] =
        await Promise.all([
          getCustomers(0, 100),
          getWarehouses(0, 100),
          getProducts(0, 100),
        ]);

      setCustomers(customerData.content || []);
      setWarehouses(warehouseData.content || []);
      setProducts(productData.content || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load form data"
      );
    }
  };

  useEffect(() => {
    loadOrders();
  }, [page, statusFilter]);

  useEffect(() => {
    loadFormData();
  }, []);

  const resetForm = () => {
    setFormData({
      customerId: "",
      warehouseId: "",
      items: [
        {
          productId: "",
          quantity: 1,
        },
      ],
    });
  };

  const handleOpenForm = () => {
    setError("");
    setSuccess("");
    resetForm();
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    resetForm();
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleItemChange = (index, field, value) => {
    setFormData((prev) => {
      const updatedItems = [...prev.items];

      updatedItems[index] = {
        ...updatedItems[index],
        [field]: value,
      };

      return {
        ...prev,
        items: updatedItems,
      };
    });
  };

  const addItem = () => {
    setFormData((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          productId: "",
          quantity: 1,
        },
      ],
    }));
  };

  const removeItem = (index) => {
    if (formData.items.length === 1) {
      return;
    }

    setFormData((prev) => ({
      ...prev,
      items: prev.items.filter(
        (_, itemIndex) => itemIndex !== index
      ),
    }));
  };

  const getProduct = (productId) => {
    return products.find(
      (product) => String(product.id) === String(productId)
    );
  };

  const getItemPrice = (productId) => {
    const product = getProduct(productId);

    return product?.price || 0;
  };

  const calculateSubtotal = (item) => {
    const price = Number(
      getItemPrice(item.productId)
    );

    const quantity = Number(item.quantity || 0);

    return price * quantity;
  };

  const calculateTotal = () => {
    return formData.items.reduce(
      (total, item) =>
        total + calculateSubtotal(item),
      0
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    try {
      const invalidItem = formData.items.some(
        (item) =>
          !item.productId ||
          Number(item.quantity) < 1
      );

      if (
        !formData.customerId ||
        !formData.warehouseId
      ) {
        setError(
          "Please select customer and warehouse"
        );
        return;
      }

      if (invalidItem) {
        setError(
          "Please select a product and valid quantity for every item"
        );
        return;
      }

      const productIds = formData.items.map(
        (item) => String(item.productId)
      );

      const hasDuplicateProducts =
        new Set(productIds).size !== productIds.length;

      if (hasDuplicateProducts) {
        setError(
          "Same product cannot be added multiple times"
        );
        return;
      }

      await createSalesOrder({
        customerId: Number(formData.customerId),
        warehouseId: Number(formData.warehouseId),
        items: formData.items.map((item) => ({
          productId: Number(item.productId),
          quantity: Number(item.quantity),
        })),
      });

      setSuccess(
        "Sales order created successfully"
      );

      setShowForm(false);
      resetForm();

      setPage(0);
      await loadOrders();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to create sales order"
      );
    }
  };

  const handleView = async (id) => {
    try {
      setError("");

      const data = await getSalesOrderById(id);

      setSelectedOrder(data);
      setShowDetails(true);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load sales order details"
      );
    }
  };

  const handleConfirm = async (id) => {
    try {
      setError("");
      setSuccess("");

      await confirmSalesOrder(id);

      setSuccess(
        "Sales order confirmed successfully"
      );

      await loadOrders();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to confirm sales order"
      );
    }
  };

  const handleCancel = async (id) => {
    try {
      setError("");
      setSuccess("");

      await cancelSalesOrder(id);

      setSuccess(
        "Sales order cancelled successfully"
      );

      await loadOrders();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to cancel sales order"
      );
    }
  };

  const handleComplete = async (id) => {
    try {
      setError("");
      setSuccess("");

      await completeSalesOrder(id);

      setSuccess(
        "Sales order completed successfully"
      );

      await loadOrders();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to complete sales order"
      );
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case "PENDING":
        return "sales-status pending";

      case "CONFIRMED":
        return "sales-status confirmed";

      case "COMPLETED":
        return "sales-status completed";

      case "CANCELLED":
        return "sales-status cancelled";

      default:
        return "sales-status";
    }
  };

  const formatCurrency = (value) => {
    return `₹${Number(value || 0).toLocaleString(
      "en-IN",
      {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }
    )}`;
  };

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleString("en-IN");
  };

  const getAvailableProducts = (currentIndex) => {
    const selectedIds = formData.items
      .filter((_, index) => index !== currentIndex)
      .map((item) => String(item.productId));

    return products.filter(
      (product) =>
        !selectedIds.includes(String(product.id))
    );
  };

  return (
    <div className="sales-orders-page">

      <div className="sales-orders-header">
        <div>
          <h1>Sales Orders</h1>
          <p>
            Manage customer sales orders and order
            fulfillment
          </p>
        </div>

        <button
          className="sales-add-btn"
          onClick={handleOpenForm}
        >
          + Create Sales Order
        </button>
      </div>

      {error && (
        <div className="sales-error">
          {error}
        </div>
      )}

      {success && (
        <div className="sales-success">
          {success}
        </div>
      )}

      <div className="sales-filter-card">
        <div className="sales-filter-group">
          <label>Status</label>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(0);
            }}
          >
            <option value="">All Orders</option>

            <option value="PENDING">
              Pending
            </option>

            <option value="CONFIRMED">
              Confirmed
            </option>

            <option value="COMPLETED">
              Completed
            </option>

            <option value="CANCELLED">
              Cancelled
            </option>
          </select>
        </div>
      </div>

      <div className="sales-list-card">

        <div className="sales-list-header">
          <div>
            <h2>Sales Order List</h2>
            <span>
              {orders.length} order
              {orders.length !== 1 ? "s" : ""}
            </span>
          </div>
        </div>

        {loading ? (
          <div className="sales-loading">
            Loading sales orders...
          </div>
        ) : orders.length === 0 ? (
          <div className="sales-empty">
            <div className="sales-empty-icon">
              📦
            </div>

            <h3>No Sales Orders Found</h3>

            <p>
              Create your first sales order to get
              started.
            </p>
          </div>
        ) : (
          <div className="sales-table-wrapper">
            <table className="sales-table">

              <thead>
                <tr>
                  <th>Order No.</th>
                  <th>Customer</th>
                  <th>Warehouse</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>

                    <td>
                      <span className="sales-order-number">
                        {order.orderNumber}
                      </span>
                    </td>

                    <td>
                      {order.customerName || "-"}
                    </td>

                    <td>
                      {order.warehouseName || "-"}
                    </td>

                    <td>
                      {order.items?.length || 0}
                    </td>

                    <td className="sales-total">
                      {formatCurrency(
                        order.totalAmount
                      )}
                    </td>

                    <td>
                      <span
                        className={getStatusClass(
                          order.status
                        )}
                      >
                        {order.status}
                      </span>
                    </td>

                    <td>
                      {formatDate(order.createdAt)}
                    </td>

                    <td>
                      <div className="sales-actions">

                        <button
                          className="sales-view-btn"
                          onClick={() =>
                            handleView(order.id)
                          }
                        >
                          View
                        </button>

                        {order.status === "PENDING" && (
                          <button
                            className="sales-confirm-btn"
                            onClick={() =>
                              handleConfirm(order.id)
                            }
                          >
                            Confirm
                          </button>
                        )}

                        {order.status === "CONFIRMED" && (
                          <button
                            className="sales-complete-btn"
                            onClick={() =>
                              handleComplete(
                                order.id
                              )
                            }
                          >
                            Complete
                          </button>
                        )}

                        {order.status !==
                          "CANCELLED" &&
                          order.status !==
                            "COMPLETED" && (
                            <button
                              className="sales-cancel-btn"
                              onClick={() =>
                                handleCancel(
                                  order.id
                                )
                              }
                            >
                              Cancel
                            </button>
                          )}

                      </div>
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        )}

        {!loading && totalPages > 1 && (
          <div className="sales-pagination">

            <button
              disabled={page === 0}
              onClick={() =>
                setPage((prev) => prev - 1)
              }
            >
              ← Previous
            </button>

            <span>
              Page {page + 1} of {totalPages}
            </span>

            <button
              disabled={
                page >= totalPages - 1
              }
              onClick={() =>
                setPage((prev) => prev + 1)
              }
            >
              Next →
            </button>

          </div>
        )}
      </div>

      {/* CREATE SALES ORDER MODAL */}

      {showForm && (
        <div className="sales-modal-overlay">

          <div className="sales-modal sales-large-modal">

            <div className="sales-modal-header">
              <div>
                <h2>Create Sales Order</h2>
                <p>
                  Add customer, warehouse and
                  products
                </p>
              </div>

              <button
                className="sales-close-btn"
                onClick={handleCloseForm}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>

              <div className="sales-form-grid">

                <div className="sales-form-group">
                  <label>
                    Customer *
                  </label>

                  <select
                    name="customerId"
                    value={formData.customerId}
                    onChange={handleChange}
                    required
                  >
                    <option value="">
                      Select Customer
                    </option>

                    {customers.map((customer) => (
                      <option
                        key={customer.id}
                        value={customer.id}
                      >
                        {customer.fullName}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sales-form-group">
                  <label>
                    Warehouse *
                  </label>

                  <select
                    name="warehouseId"
                    value={formData.warehouseId}
                    onChange={handleChange}
                    required
                  >
                    <option value="">
                      Select Warehouse
                    </option>

                    {warehouses.map(
                      (warehouse) => (
                        <option
                          key={warehouse.id}
                          value={warehouse.id}
                        >
                          {warehouse.warehouseName}
                        </option>
                      )
                    )}
                  </select>
                </div>

              </div>

              <div className="sales-items-section">

                <div className="sales-items-header">
                  <div>
                    <h3>Order Items</h3>
                    <p>
                      Select products and quantities
                    </p>
                  </div>

                  <button
                    type="button"
                    className="sales-add-item-btn"
                    onClick={addItem}
                  >
                    + Add Item
                  </button>
                </div>

                {formData.items.map(
                  (item, index) => {

                    const price = getItemPrice(
                      item.productId
                    );

                    const subtotal =
                      calculateSubtotal(item);

                    return (
                      <div
                        className="sales-item-row"
                        key={index}
                      >

                        <div className="sales-item-number">
                          {index + 1}
                        </div>

                        <div className="sales-item-field">
                          <label>
                            Product *
                          </label>

                          <select
                            value={item.productId}
                            onChange={(e) =>
                              handleItemChange(
                                index,
                                "productId",
                                e.target.value
                              )
                            }
                            required
                          >
                            <option value="">
                              Select Product
                            </option>

                            {getAvailableProducts(
                              index
                            ).map((product) => (
                              <option
                                key={product.id}
                                value={product.id}
                              >
                                {product.name} —{" "}
                                {product.sku}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="sales-item-field small">
                          <label>
                            Quantity *
                          </label>

                          <input
                            type="number"
                            min="1"
                            value={item.quantity}
                            onChange={(e) =>
                              handleItemChange(
                                index,
                                "quantity",
                                e.target.value
                              )
                            }
                            required
                          />
                        </div>

                        <div className="sales-item-field">
                          <label>
                            Unit Price
                          </label>

                          <div className="sales-readonly-price">
                            {price
                              ? formatCurrency(price)
                              : "—"}
                          </div>
                        </div>

                        <div className="sales-item-field">
                          <label>
                            Subtotal
                          </label>

                          <div className="sales-readonly-price sales-subtotal">
                            {formatCurrency(
                              subtotal
                            )}
                          </div>
                        </div>

                        <button
                          type="button"
                          className="sales-remove-item-btn"
                          onClick={() =>
                            removeItem(index)
                          }
                          disabled={
                            formData.items.length ===
                            1
                          }
                        >
                          ×
                        </button>

                      </div>
                    );
                  }
                )}

              </div>

              <div className="sales-total-box">
                <span>
                  Order Total
                </span>

                <strong>
                  {formatCurrency(
                    calculateTotal()
                  )}
                </strong>
              </div>

              <div className="sales-form-actions">

                <button
                  type="button"
                  className="sales-form-cancel-btn"
                  onClick={handleCloseForm}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="sales-save-btn"
                >
                  Create Sales Order
                </button>

              </div>

            </form>

          </div>
        </div>
      )}

      {/* DETAILS MODAL */}

      {showDetails && selectedOrder && (
        <div className="sales-modal-overlay">

          <div className="sales-modal sales-details-modal">

            <div className="sales-modal-header">

              <div>
                <h2>
                  Sales Order Details
                </h2>

                <p>
                  {selectedOrder.orderNumber}
                </p>
              </div>

              <button
                className="sales-close-btn"
                onClick={() =>
                  setShowDetails(false)
                }
              >
                ×
              </button>

            </div>

            <div className="sales-detail-grid">

              <div>
                <span>Order Number</span>
                <strong>
                  {selectedOrder.orderNumber}
                </strong>
              </div>

              <div>
                <span>Customer</span>
                <strong>
                  {selectedOrder.customerName ||
                    "-"}
                </strong>
              </div>

              <div>
                <span>Warehouse</span>
                <strong>
                  {selectedOrder.warehouseName ||
                    "-"}
                </strong>
              </div>

              <div>
                <span>Status</span>
                <strong>
                  <span
                    className={getStatusClass(
                      selectedOrder.status
                    )}
                  >
                    {selectedOrder.status}
                  </span>
                </strong>
              </div>

              <div>
                <span>Created At</span>
                <strong>
                  {formatDate(
                    selectedOrder.createdAt
                  )}
                </strong>
              </div>

              <div>
                <span>Updated At</span>
                <strong>
                  {formatDate(
                    selectedOrder.updatedAt
                  )}
                </strong>
              </div>

            </div>

            <div className="sales-modal-items">

              <h3>Order Items</h3>

              {selectedOrder.items?.map(
                (item) => (
                  <div
                    className="sales-detail-item"
                    key={item.id}
                  >

                    <div>
                      <strong>
                        {item.productName}
                      </strong>

                      <span>
                        Product ID:{" "}
                        {item.productId}
                      </span>
                    </div>

                    <div>
                      <span>
                        Qty: {item.quantity}
                      </span>
                    </div>

                    <div>
                      <span>
                        Unit Price
                      </span>

                      <strong>
                        {formatCurrency(
                          item.unitPrice
                        )}
                      </strong>
                    </div>

                    <div>
                      <span>
                        Total
                      </span>

                      <strong>
                        {formatCurrency(
                          item.totalPrice
                        )}
                      </strong>
                    </div>

                  </div>
                )
              )}

            </div>

            <div className="sales-modal-footer">

              <span>
                Total Amount
              </span>

              <strong>
                {formatCurrency(
                  selectedOrder.totalAmount
                )}
              </strong>

            </div>

          </div>

        </div>
      )}

    </div>
  );
};

export default SalesOrders;