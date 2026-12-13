import { useEffect, useState } from "react";

import {
  getPurchaseOrders,
  getPurchaseOrderById,
  getPurchaseOrdersByStatus,
  createPurchaseOrder,
  approvePurchaseOrder,
  cancelPurchaseOrder,
} from "../services/purchaseService";

import { getSuppliers } from "../services/supplierService";
import { getWarehouses } from "../services/warehouseService";
import { getProducts } from "../services/productService";

import "./Purchases.css";

const Purchases = () => {
  // =========================
  // Data States
  // =========================

  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [products, setProducts] = useState([]);

  // =========================
  // UI States
  // =========================

  const [loading, setLoading] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  const [selectedOrder, setSelectedOrder] = useState(null);

  // =========================
  // Pagination
  // =========================

  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const size = 10;

  // =========================
  // Status Filter
  // =========================

  const [statusFilter, setStatusFilter] = useState("");

  // Backend enum:
  // DRAFT
  // APPROVED
  // RECEIVED
  // CANCELLED

  const statusOptions = [
    "DRAFT",
    "APPROVED",
    "RECEIVED",
    "CANCELLED",
  ];

  // =========================
  // Purchase Order Form
  // =========================

  const [formData, setFormData] = useState({
    supplierId: "",
    warehouseId: "",
    notes: "",
  });

  const [items, setItems] = useState([
    {
      productId: "",
      quantity: 1,
      unitPrice: "",
    },
  ]);

  // =========================
  // Load Initial Data
  // =========================

  useEffect(() => {
    loadSuppliers();
    loadWarehouses();
    loadProducts();
    loadPurchaseOrders(0, "");
  }, []);

  // =========================
  // Load Purchase Orders
  // =========================

  const loadPurchaseOrders = async (
    currentPage = 0,
    status = statusFilter
  ) => {
    try {
      setLoading(true);
      setError("");

      let data;

      if (status) {
        data = await getPurchaseOrdersByStatus(
          status,
          currentPage,
          size
        );
      } else {
        data = await getPurchaseOrders(
          currentPage,
          size
        );
      }

      setPurchaseOrders(data.content || []);
      setPage(data.number || 0);
      setTotalPages(data.totalPages || 0);
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
          "Failed to load purchase orders"
      );
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // Load Suppliers
  // =========================

  const loadSuppliers = async () => {
    try {
      const data = await getSuppliers(0, 100);

      setSuppliers(data.content || []);
    } catch (err) {
      console.error(err);
    }
  };

  // =========================
  // Load Warehouses
  // =========================

  const loadWarehouses = async () => {
    try {
      const data = await getWarehouses(0, 100);

      setWarehouses(data.content || []);
    } catch (err) {
      console.error(err);
    }
  };

  // =========================
  // Load Products
  // =========================

  const loadProducts = async () => {
    try {
      const data = await getProducts(0, 100);

      setProducts(data.content || []);
    } catch (err) {
      console.error(err);
    }
  };

  // =========================
  // Form Input Change
  // =========================

  const handleFormChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // =========================
  // Item Change
  // =========================

  const handleItemChange = (index, field, value) => {
    setItems((prev) => {
      const updated = [...prev];

      updated[index] = {
        ...updated[index],
        [field]: value,
      };

      return updated;
    });
  };

  // =========================
  // Add Item
  // =========================

  const addItem = () => {
    setItems((prev) => [
      ...prev,
      {
        productId: "",
        quantity: 1,
        unitPrice: "",
      },
    ]);
  };

  // =========================
  // Remove Item
  // =========================

  const removeItem = (index) => {
    if (items.length === 1) {
      return;
    }

    setItems((prev) =>
      prev.filter((_, itemIndex) => itemIndex !== index)
    );
  };

  // =========================
  // Calculate Item Subtotal
  // =========================

  const calculateSubtotal = (item) => {
    const quantity = Number(item.quantity) || 0;
    const unitPrice = Number(item.unitPrice) || 0;

    return quantity * unitPrice;
  };

  // =========================
  // Calculate Total
  // =========================

  const calculateTotal = () => {
    return items.reduce(
      (total, item) =>
        total + calculateSubtotal(item),
      0
    );
  };

  // =========================
  // Reset Form
  // =========================

  const resetForm = () => {
    setFormData({
      supplierId: "",
      warehouseId: "",
      notes: "",
    });

    setItems([
      {
        productId: "",
        quantity: 1,
        unitPrice: "",
      },
    ]);
  };

  // =========================
  // Create Purchase Order
  // =========================

  const handleCreatePurchaseOrder = async (e) => {
    e.preventDefault();

    try {
      setFormLoading(true);
      setError("");
      setSuccess("");

      if (!formData.supplierId) {
        setError("Please select a supplier");
        return;
      }

      if (!formData.warehouseId) {
        setError("Please select a warehouse");
        return;
      }

      const invalidItem = items.some(
        (item) =>
          !item.productId ||
          Number(item.quantity) < 1 ||
          item.unitPrice === "" ||
          Number(item.unitPrice) < 0
      );

      if (invalidItem) {
        setError(
          "Please enter valid product, quantity and unit price"
        );
        return;
      }

      const purchaseOrderData = {
        supplierId: Number(formData.supplierId),
        warehouseId: Number(formData.warehouseId),
        notes: formData.notes,
        items: items.map((item) => ({
          productId: Number(item.productId),
          quantity: Number(item.quantity),
          unitPrice: Number(item.unitPrice),
        })),
      };

      await createPurchaseOrder(
        purchaseOrderData
      );

      setSuccess(
        "Purchase order created successfully"
      );

      resetForm();
      setShowForm(false);

      await loadPurchaseOrders(0, statusFilter);
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
          "Failed to create purchase order"
      );
    } finally {
      setFormLoading(false);
    }
  };

  // =========================
  // View Details
  // =========================

  const handleViewDetails = async (id) => {
    try {
      setError("");

      const data =
        await getPurchaseOrderById(id);

      setSelectedOrder(data);
      setShowDetails(true);
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
          "Failed to load purchase order details"
      );
    }
  };

  // =========================
  // Approve Purchase Order
  // =========================

  const handleApprove = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to approve this purchase order?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");
      setSuccess("");

      await approvePurchaseOrder(id);

      setSuccess(
        "Purchase order approved successfully"
      );

      await loadPurchaseOrders(
        page,
        statusFilter
      );
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
          "Failed to approve purchase order"
      );
    }
  };

  // =========================
  // Cancel Purchase Order
  // =========================

  const handleCancel = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this purchase order?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");
      setSuccess("");

      await cancelPurchaseOrder(id);

      setSuccess(
        "Purchase order cancelled successfully"
      );

      await loadPurchaseOrders(
        page,
        statusFilter
      );
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
          "Failed to cancel purchase order"
      );
    }
  };

  // =========================
  // Status Filter
  // =========================

  const handleStatusFilter = (e) => {
    const status = e.target.value;

    setStatusFilter(status);

    loadPurchaseOrders(0, status);
  };

  // =========================
  // Pagination
  // =========================

  const handlePrevious = () => {
    if (page > 0) {
      loadPurchaseOrders(
        page - 1,
        statusFilter
      );
    }
  };

  const handleNext = () => {
    if (page < totalPages - 1) {
      loadPurchaseOrders(
        page + 1,
        statusFilter
      );
    }
  };

  // =========================
  // Format Currency
  // =========================

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(amount || 0);
  };

  // =========================
  // Format Date
  // =========================

  const formatDate = (date) => {
    if (!date) {
      return "-";
    }

    return new Date(date).toLocaleString("en-IN");
  };

  // =========================
  // Status Class
  // =========================

  const getStatusClass = (status) => {
    switch (status) {
      case "DRAFT":
        return "status-draft";

      case "APPROVED":
        return "status-approved";

      case "RECEIVED":
        return "status-received";

      case "CANCELLED":
        return "status-cancelled";

      default:
        return "";
    }
  };

  // =========================
  // Product Name
  // =========================

  const getProductName = (productId) => {
    const product = products.find(
      (item) =>
        String(item.id) === String(productId)
    );

    return product
      ? `${product.name} (${product.sku})`
      : "Select Product";
  };

  return (
    <div className="purchases-page">

      {/* =========================
          Page Header
      ========================= */}

      <div className="page-header">

        <div>
          <h1>Purchase Orders</h1>

          <p>
            Manage supplier purchases and incoming stock
          </p>
        </div>

        <button
          className="primary-btn"
          onClick={() => {
            setShowForm(true);
            setError("");
            setSuccess("");
          }}
        >
          + Create Purchase Order
        </button>

      </div>

      {/* =========================
          Alerts
      ========================= */}

      {error && (
        <div className="alert error-alert">
          {error}
        </div>
      )}

      {success && (
        <div className="alert success-alert">
          {success}
        </div>
      )}

      {/* =========================
          Filter
      ========================= */}

      <div className="filter-card">

        <div className="filter-group">

          <label>
            Filter by Status
          </label>

          <select
            value={statusFilter}
            onChange={handleStatusFilter}
          >
            <option value="">
              All Statuses
            </option>

            {statusOptions.map((status) => (
              <option
                key={status}
                value={status}
              >
                {status}
              </option>
            ))}
          </select>

        </div>

      </div>

      {/* =========================
          Purchase Order Table
      ========================= */}

      <div className="table-card">

        {loading ? (
          <div className="loading-state">
            Loading purchase orders...
          </div>
        ) : purchaseOrders.length === 0 ? (
          <div className="empty-state">
            No purchase orders found.
          </div>
        ) : (
          <div className="table-wrapper">

            <table>

              <thead>
                <tr>
                  <th>Order No.</th>
                  <th>Supplier</th>
                  <th>Warehouse</th>
                  <th>Status</th>
                  <th>Total Amount</th>
                  <th>Created At</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>

                {purchaseOrders.map((order) => (
                  <tr key={order.id}>

                    <td>
                      <strong>
                        {order.orderNumber}
                      </strong>
                    </td>

                    <td>
                      {order.supplierName ||
                        "-"}
                    </td>

                    <td>
                      {order.warehouseName ||
                        "-"}
                    </td>

                    <td>
                      <span
                        className={`status-badge ${getStatusClass(
                          order.status
                        )}`}
                      >
                        {order.status}
                      </span>
                    </td>

                    <td>
                      {formatCurrency(
                        order.totalAmount
                      )}
                    </td>

                    <td>
                      {formatDate(
                        order.createdAt
                      )}
                    </td>

                    <td>

                      <div className="action-buttons">

                        <button
                          className="view-btn"
                          onClick={() =>
                            handleViewDetails(
                              order.id
                            )
                          }
                        >
                          View
                        </button>

                        {order.status ===
                          "DRAFT" && (
                          <button
                            className="approve-btn"
                            onClick={() =>
                              handleApprove(
                                order.id
                              )
                            }
                          >
                            Approve
                          </button>
                        )}

                        {order.status !==
                          "CANCELLED" &&
                          order.status !==
                            "RECEIVED" && (
                            <button
                              className="cancel-btn"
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

      </div>

      {/* =========================
          Pagination
      ========================= */}

      {totalPages > 0 && (
        <div className="pagination">

          <button
            onClick={handlePrevious}
            disabled={page === 0}
          >
            Previous
          </button>

          <span>
            Page {page + 1} of {totalPages}
          </span>

          <button
            onClick={handleNext}
            disabled={
              page >= totalPages - 1
            }
          >
            Next
          </button>

        </div>
      )}

      {/* =========================
          Create Purchase Order Modal
      ========================= */}

      {showForm && (
        <div className="modal-overlay">

          <div className="modal large-modal">

            <div className="modal-header">

              <div>
                <h2>
                  Create Purchase Order
                </h2>

                <p>
                  Create a new supplier purchase
                </p>
              </div>

              <button
                className="close-btn"
                onClick={() =>
                  setShowForm(false)
                }
              >
                ×
              </button>

            </div>

            <form
              onSubmit={
                handleCreatePurchaseOrder
              }
            >

              {/* Supplier / Warehouse */}

              <div className="form-grid">

                <div className="form-group">

                  <label>
                    Supplier *
                  </label>

                  <select
                    name="supplierId"
                    value={
                      formData.supplierId
                    }
                    onChange={
                      handleFormChange
                    }
                    required
                  >

                    <option value="">
                      Select Supplier
                    </option>

                    {suppliers.map(
                      (supplier) => (
                        <option
                          key={supplier.id}
                          value={supplier.id}
                        >
                          {supplier.name}
                        </option>
                      )
                    )}

                  </select>

                </div>

                <div className="form-group">

                  <label>
                    Warehouse *
                  </label>

                  <select
                    name="warehouseId"
                    value={
                      formData.warehouseId
                    }
                    onChange={
                      handleFormChange
                    }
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
                          {
                            warehouse.warehouseName
                          }
                        </option>
                      )
                    )}

                  </select>

                </div>

              </div>

              {/* Items */}

              <div className="items-section">

                <div className="section-title-row">

                  <h3>
                    Purchase Items
                  </h3>

                  <button
                    type="button"
                    className="add-item-btn"
                    onClick={addItem}
                  >
                    + Add Item
                  </button>

                </div>

                {items.map(
                  (item, index) => (
                    <div
                      className="item-row"
                      key={index}
                    >

                      <div className="item-field product-field">

                        <label>
                          Product
                        </label>

                        <select
                          value={
                            item.productId
                          }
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

                          {products.map(
                            (product) => (
                              <option
                                key={
                                  product.id
                                }
                                value={
                                  product.id
                                }
                              >
                                {
                                  product.name
                                }{" "}
                                (
                                {
                                  product.sku
                                }
                                )
                              </option>
                            )
                          )}

                        </select>

                      </div>

                      <div className="item-field">

                        <label>
                          Quantity
                        </label>

                        <input
                          type="number"
                          min="1"
                          value={
                            item.quantity
                          }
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

                      <div className="item-field">

                        <label>
                          Unit Price
                        </label>

                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={
                            item.unitPrice
                          }
                          onChange={(e) =>
                            handleItemChange(
                              index,
                              "unitPrice",
                              e.target.value
                            )
                          }
                          required
                        />

                      </div>

                      <div className="item-field subtotal-field">

                        <label>
                          Subtotal
                        </label>

                        <div className="subtotal-value">
                          {formatCurrency(
                            calculateSubtotal(
                              item
                            )
                          )}
                        </div>

                      </div>

                      <button
                        type="button"
                        className="remove-item-btn"
                        onClick={() =>
                          removeItem(index)
                        }
                        disabled={
                          items.length === 1
                        }
                      >
                        ×
                      </button>

                    </div>
                  )
                )}

              </div>

              {/* Notes */}

              <div className="form-group">

                <label>
                  Notes
                </label>

                <textarea
                  name="notes"
                  rows="4"
                  placeholder="Enter purchase order notes..."
                  value={
                    formData.notes
                  }
                  onChange={
                    handleFormChange
                  }
                />

              </div>

              {/* Total */}

              <div className="total-section">

                <span>
                  Total Amount
                </span>

                <strong>
                  {formatCurrency(
                    calculateTotal()
                  )}
                </strong>

              </div>

              {/* Buttons */}

              <div className="modal-actions">

                <button
                  type="button"
                  className="secondary-btn"
                  onClick={() =>
                    setShowForm(false)
                  }
                  disabled={formLoading}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-btn"
                  disabled={formLoading}
                >
                  {formLoading
                    ? "Creating..."
                    : "Create Purchase Order"}
                </button>

              </div>

            </form>

          </div>

        </div>
      )}

      {/* =========================
          Details Modal
      ========================= */}

      {showDetails &&
        selectedOrder && (
          <div className="modal-overlay">

            <div className="modal details-modal">

              <div className="modal-header">

                <div>
                  <h2>
                    Purchase Order Details
                  </h2>

                  <p>
                    {
                      selectedOrder.orderNumber
                    }
                  </p>
                </div>

                <button
                  className="close-btn"
                  onClick={() => {
                    setShowDetails(false);
                    setSelectedOrder(null);
                  }}
                >
                  ×
                </button>

              </div>

              {/* Order Information */}

              <div className="details-grid">

                <div>
                  <span>
                    Order Number
                  </span>

                  <strong>
                    {
                      selectedOrder.orderNumber
                    }
                  </strong>
                </div>

                <div>
                  <span>
                    Supplier
                  </span>

                  <strong>
                    {
                      selectedOrder.supplierName ||
                      "-"
                    }
                  </strong>
                </div>

                <div>
                  <span>
                    Warehouse
                  </span>

                  <strong>
                    {
                      selectedOrder.warehouseName ||
                      "-"
                    }
                  </strong>
                </div>

                <div>
                  <span>
                    Status
                  </span>

                  <span
                    className={`status-badge ${getStatusClass(
                      selectedOrder.status
                    )}`}
                  >
                    {
                      selectedOrder.status
                    }
                  </span>
                </div>

                <div>
                  <span>
                    Created At
                  </span>

                  <strong>
                    {formatDate(
                      selectedOrder.createdAt
                    )}
                  </strong>
                </div>

                <div>
                  <span>
                    Updated At
                  </span>

                  <strong>
                    {formatDate(
                      selectedOrder.updatedAt
                    )}
                  </strong>
                </div>

              </div>

              {/* Items */}

              <div className="details-items">

                <h3>
                  Items
                </h3>

                <div className="table-wrapper">

                  <table>

                    <thead>
                      <tr>
                        <th>
                          Product
                        </th>

                        <th>
                          SKU
                        </th>

                        <th>
                          Quantity
                        </th>

                        <th>
                          Unit Price
                        </th>

                        <th>
                          Subtotal
                        </th>
                      </tr>
                    </thead>

                    <tbody>

                      {(
                        selectedOrder.items ||
                        []
                      ).map((item) => (
                        <tr key={item.id}>

                          <td>
                            {
                              item.productName ||
                              "-"
                            }
                          </td>

                          <td>
                            {item.sku || "-"}
                          </td>

                          <td>
                            {item.quantity}
                          </td>

                          <td>
                            {formatCurrency(
                              item.unitPrice
                            )}
                          </td>

                          <td>
                            {formatCurrency(
                              item.subtotal
                            )}
                          </td>

                        </tr>
                      ))}

                    </tbody>

                  </table>

                </div>

              </div>

              {/* Notes */}

              {selectedOrder.notes && (
                <div className="notes-box">

                  <h3>
                    Notes
                  </h3>

                  <p>
                    {selectedOrder.notes}
                  </p>

                </div>
              )}

              {/* Total */}

              <div className="details-total">

                <span>
                  Total Amount
                </span>

                <strong>
                  {formatCurrency(
                    selectedOrder.totalAmount
                  )}
                </strong>

              </div>

              {/* Actions */}

              <div className="modal-actions">

                {selectedOrder.status ===
                  "DRAFT" && (
                  <button
                    className="approve-btn"
                    onClick={async () => {
                      await handleApprove(
                        selectedOrder.id
                      );

                      setShowDetails(false);
                      setSelectedOrder(null);
                    }}
                  >
                    Approve
                  </button>
                )}

                {selectedOrder.status !==
                  "CANCELLED" &&
                  selectedOrder.status !==
                    "RECEIVED" && (
                    <button
                      className="cancel-btn"
                      onClick={async () => {
                        await handleCancel(
                          selectedOrder.id
                        );

                        setShowDetails(false);
                        setSelectedOrder(null);
                      }}
                    >
                      Cancel
                    </button>
                  )}

                <button
                  className="secondary-btn"
                  onClick={() => {
                    setShowDetails(false);
                    setSelectedOrder(null);
                  }}
                >
                  Close
                </button>

              </div>

            </div>

          </div>
        )}

    </div>
  );
};

export default Purchases;