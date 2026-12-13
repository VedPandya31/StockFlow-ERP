import { useEffect, useState } from "react";

import {
  createTransfer,
  getTransfers,
  getTransfersByStatus,
  approveTransfer,
  rejectTransfer,
  completeTransfer,
  cancelTransfer,
} from "../services/warehouseTransferService";

import { getProducts } from "../services/productService";
import { getWarehouses } from "../services/warehouseService";

import "./WarehouseTransfers.css";

const WarehouseTransfers = () => {
  const [transfers, setTransfers] = useState([]);
  const [products, setProducts] = useState([]);
  const [warehouses, setWarehouses] = useState([]);

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const [statusFilter, setStatusFilter] = useState("");

  const [showCreateModal, setShowCreateModal] =
    useState(false);

  const [selectedTransfer, setSelectedTransfer] =
    useState(null);

  const [sourceWarehouseId, setSourceWarehouseId] =
    useState("");

  const [destinationWarehouseId, setDestinationWarehouseId] =
    useState("");

  const [reason, setReason] = useState("");

  const [items, setItems] = useState([
    {
      productId: "",
      quantity: "",
    },
  ]);

  const clearMessages = () => {
    setError("");
    setSuccess("");
  };

  const loadProductsAndWarehouses = async () => {
    try {
      const [productData, warehouseData] =
        await Promise.all([
          getProducts(0, 100),
          getWarehouses(0, 100),
        ]);

      setProducts(productData.content || []);
      setWarehouses(warehouseData.content || []);
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
          "Unable to load products and warehouses"
      );
    }
  };

  const loadTransfers = async (
    selectedPage = 0,
    selectedStatus = ""
  ) => {
    try {
      setLoading(true);
      setError("");

      const data = selectedStatus
        ? await getTransfersByStatus(
            selectedStatus,
            selectedPage,
            10
          )
        : await getTransfers(
            selectedPage,
            10
          );

      setTransfers(data.content || []);
      setPage(data.number || 0);
      setTotalPages(data.totalPages || 0);
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
          "Unable to load warehouse transfers"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProductsAndWarehouses();
    loadTransfers();
  }, []);

  const resetForm = () => {
    setSourceWarehouseId("");
    setDestinationWarehouseId("");
    setReason("");

    setItems([
      {
        productId: "",
        quantity: "",
      },
    ]);
  };

  const openCreateModal = () => {
    clearMessages();
    resetForm();
    setShowCreateModal(true);
  };

  const closeCreateModal = () => {
    if (!actionLoading) {
      setShowCreateModal(false);
    }
  };

  const addItem = () => {
    setItems([
      ...items,
      {
        productId: "",
        quantity: "",
      },
    ]);
  };

  const removeItem = (index) => {
    if (items.length === 1) {
      return;
    }

    setItems(
      items.filter((_, itemIndex) => itemIndex !== index)
    );
  };

  const updateItem = (index, field, value) => {
    setItems(
      items.map((item, itemIndex) =>
        itemIndex === index
          ? {
              ...item,
              [field]: value,
            }
          : item
      )
    );
  };

  const handleCreateTransfer = async (event) => {
    event.preventDefault();

    clearMessages();

    if (!sourceWarehouseId) {
      setError("Please select source warehouse.");
      return;
    }

    if (!destinationWarehouseId) {
      setError("Please select destination warehouse.");
      return;
    }

    if (
      sourceWarehouseId === destinationWarehouseId
    ) {
      setError(
        "Source and destination warehouses must be different."
      );
      return;
    }

    if (!items.length) {
      setError("At least one transfer item is required.");
      return;
    }

    for (const item of items) {
      if (!item.productId) {
        setError("Please select a product for every item.");
        return;
      }

      if (
        !item.quantity ||
        Number(item.quantity) < 1
      ) {
        setError(
          "Quantity must be greater than 0."
        );
        return;
      }
    }

    try {
      setActionLoading(true);

      const transferData = {
        sourceWarehouseId: Number(
          sourceWarehouseId
        ),
        destinationWarehouseId: Number(
          destinationWarehouseId
        ),
        reason: reason.trim() || null,
        items: items.map((item) => ({
          productId: Number(item.productId),
          quantity: Number(item.quantity),
        })),
      };

      await createTransfer(transferData);

      setSuccess(
        "Warehouse transfer created successfully."
      );

      setShowCreateModal(false);
      resetForm();

      await loadTransfers(page, statusFilter);
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
          "Unable to create warehouse transfer"
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleStatusFilter = async (status) => {
    setStatusFilter(status);
    setPage(0);

    await loadTransfers(0, status);
  };

  const handleTransferAction = async (
    action,
    id
  ) => {
    clearMessages();

    try {
      setActionLoading(true);

      if (action === "approve") {
        await approveTransfer(id);
        setSuccess("Transfer approved successfully.");
      }

      if (action === "reject") {
        await rejectTransfer(id);
        setSuccess("Transfer rejected successfully.");
      }

      if (action === "complete") {
        await completeTransfer(id);
        setSuccess(
          "Transfer completed successfully."
        );
      }

      if (action === "cancel") {
        await cancelTransfer(id);
        setSuccess(
          "Transfer cancelled successfully."
        );
      }

      await loadTransfers(page, statusFilter);
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
          "Unable to update transfer"
      );
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusClass = (status) => {
    switch (String(status || "").toUpperCase()) {
      case "PENDING":
        return "status-pending";

      case "APPROVED":
        return "status-approved";

      case "COMPLETED":
        return "status-completed";

      case "REJECTED":
        return "status-rejected";

      case "CANCELLED":
        return "status-cancelled";

      default:
        return "status-default";
    }
  };

  const formatStatus = (status) => {
    if (!status) {
      return "-";
    }

    return String(status)
      .replaceAll("_", " ")
      .replace(/\b\w/g, (char) =>
        char.toUpperCase()
      );
  };

  const formatDate = (date) => {
    if (!date) {
      return "-";
    }

    return new Date(date).toLocaleString("en-IN");
  };

  const getWarehouseName = (warehouseId) => {
    const warehouse = warehouses.find(
      (item) => item.id === Number(warehouseId)
    );

    return (
      warehouse?.name ||
      `Warehouse #${warehouseId}`
    );
  };

  const getProductName = (productId) => {
    const product = products.find(
      (item) => item.id === Number(productId)
    );

    return (
      product?.name ||
      `Product #${productId}`
    );
  };

  return (
    <div className="warehouse-transfers-page">

      <div className="warehouse-transfers-header">
        <div>
          <h1>Warehouse Transfers</h1>

          <p>
            Manage stock transfers between warehouses
          </p>
        </div>

        <button
          className="create-transfer-btn"
          onClick={openCreateModal}
        >
          ＋ Create Transfer
        </button>
      </div>

      {error && (
        <div className="transfer-message error">
          {error}
        </div>
      )}

      {success && (
        <div className="transfer-message success">
          {success}
        </div>
      )}

      <div className="transfer-filter-card">

        <div>
          <h3>Transfer Status</h3>

          <p>
            Filter warehouse transfers by status
          </p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) =>
            handleStatusFilter(e.target.value)
          }
        >
          <option value="">
            All Transfers
          </option>

          <option value="PENDING">
            Pending
          </option>

          <option value="APPROVED">
            Approved
          </option>

          <option value="COMPLETED">
            Completed
          </option>

          <option value="REJECTED">
            Rejected
          </option>

          <option value="CANCELLED">
            Cancelled
          </option>
        </select>
      </div>

      <div className="warehouse-transfers-card">

        {loading ? (
          <div className="transfer-loading">
            Loading warehouse transfers...
          </div>
        ) : transfers.length === 0 ? (
          <div className="transfer-empty">

            <div className="transfer-empty-icon">
              🔄
            </div>

            <h3>No Warehouse Transfers</h3>

            <p>
              Create a transfer to move stock between
              warehouses.
            </p>

          </div>
        ) : (
          <div className="transfer-table-wrapper">

            <table className="transfer-table">

              <thead>
                <tr>
                  <th>Transfer</th>
                  <th>Source</th>
                  <th>Destination</th>
                  <th>Items</th>
                  <th>Status</th>
                  <th>Requested By</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>

                {transfers.map((transfer) => (
                  <tr key={transfer.id}>

                    <td>
                      <div className="transfer-number">
                        {transfer.transferNumber ||
                          `#${transfer.id}`}
                      </div>

                      <span className="transfer-id">
                        ID #{transfer.id}
                      </span>
                    </td>

                    <td>
                      <strong>
                        {transfer.sourceWarehouseName ||
                          getWarehouseName(
                            transfer.sourceWarehouseId
                          )}
                      </strong>
                    </td>

                    <td>
                      <strong>
                        {transfer.destinationWarehouseName ||
                          getWarehouseName(
                            transfer.destinationWarehouseId
                          )}
                      </strong>
                    </td>

                    <td>
                      <span className="items-count">
                        {transfer.items?.length || 0}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`transfer-status ${getStatusClass(
                          transfer.status
                        )}`}
                      >
                        {formatStatus(
                          transfer.status
                        )}
                      </span>
                    </td>

                    <td>
                      {transfer.requestedBy || "-"}
                    </td>

                    <td>
                      {formatDate(
                        transfer.createdAt
                      )}
                    </td>

                    <td>

                      <div className="transfer-actions">

                        <button
                          className="view-transfer-btn"
                          onClick={() =>
                            setSelectedTransfer(
                              transfer
                            )
                          }
                        >
                          View
                        </button>

                        {String(
                          transfer.status
                        ).toUpperCase() ===
                          "PENDING" && (
                          <>
                            <button
                              className="approve-transfer-btn"
                              disabled={actionLoading}
                              onClick={() =>
                                handleTransferAction(
                                  "approve",
                                  transfer.id
                                )
                              }
                            >
                              Approve
                            </button>

                            <button
                              className="reject-transfer-btn"
                              disabled={actionLoading}
                              onClick={() =>
                                handleTransferAction(
                                  "reject",
                                  transfer.id
                                )
                              }
                            >
                              Reject
                            </button>

                            <button
                              className="cancel-transfer-btn"
                              disabled={actionLoading}
                              onClick={() =>
                                handleTransferAction(
                                  "cancel",
                                  transfer.id
                                )
                              }
                            >
                              Cancel
                            </button>
                          </>
                        )}

                        {String(
                          transfer.status
                        ).toUpperCase() ===
                          "APPROVED" && (
                          <button
                            className="complete-transfer-btn"
                            disabled={actionLoading}
                            onClick={() =>
                              handleTransferAction(
                                "complete",
                                transfer.id
                              )
                            }
                          >
                            Complete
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

        {totalPages > 1 && (
          <div className="transfer-pagination">

            <button
              disabled={page === 0}
              onClick={() =>
                loadTransfers(
                  page - 1,
                  statusFilter
                )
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
                loadTransfers(
                  page + 1,
                  statusFilter
                )
              }
            >
              Next →
            </button>

          </div>
        )}

      </div>

      {showCreateModal && (
        <div
          className="transfer-modal-overlay"
          onClick={closeCreateModal}
        >
          <div
            className="transfer-modal"
            onClick={(e) =>
              e.stopPropagation()
            }
          >

            <div className="transfer-modal-header">

              <div>
                <h2>Create Warehouse Transfer</h2>

                <p>
                  Move products from one warehouse
                  to another
                </p>
              </div>

              <button
                className="transfer-modal-close"
                onClick={closeCreateModal}
              >
                ×
              </button>

            </div>

            <form
              onSubmit={handleCreateTransfer}
              className="transfer-form"
            >

              <div className="transfer-form-row">

                <div className="transfer-field">
                  <label>
                    Source Warehouse
                  </label>

                  <select
                    value={sourceWarehouseId}
                    onChange={(e) =>
                      setSourceWarehouseId(
                        e.target.value
                      )
                    }
                  >
                    <option value="">
                      Select Source Warehouse
                    </option>

                    {warehouses.map(
                      (warehouse) => (
                        <option
                          key={warehouse.id}
                          value={warehouse.id}
                        >
                          {warehouse.name ||
                            `Warehouse #${warehouse.id}`}
                        </option>
                      )
                    )}

                  </select>
                </div>

                <div className="transfer-field">
                  <label>
                    Destination Warehouse
                  </label>

                  <select
                    value={
                      destinationWarehouseId
                    }
                    onChange={(e) =>
                      setDestinationWarehouseId(
                        e.target.value
                      )
                    }
                  >
                    <option value="">
                      Select Destination Warehouse
                    </option>

                    {warehouses.map(
                      (warehouse) => (
                        <option
                          key={warehouse.id}
                          value={warehouse.id}
                        >
                          {warehouse.name ||
                            `Warehouse #${warehouse.id}`}
                        </option>
                      )
                    )}

                  </select>
                </div>

              </div>

              <div className="transfer-field">

                <label>
                  Reason
                </label>

                <input
                  type="text"
                  placeholder="Optional transfer reason"
                  value={reason}
                  onChange={(e) =>
                    setReason(e.target.value)
                  }
                />

              </div>

              <div className="transfer-items-section">

                <div className="transfer-items-header">

                  <div>
                    <h3>Transfer Items</h3>

                    <p>
                      Select products and quantities
                    </p>
                  </div>

                  <button
                    type="button"
                    className="add-item-btn"
                    onClick={addItem}
                  >
                    ＋ Add Item
                  </button>

                </div>

                {items.map((item, index) => (
                  <div
                    className="transfer-item-row"
                    key={index}
                  >

                    <div className="transfer-field">
                      <label>
                        Product
                      </label>

                      <select
                        value={item.productId}
                        onChange={(e) =>
                          updateItem(
                            index,
                            "productId",
                            e.target.value
                          )
                        }
                      >
                        <option value="">
                          Select Product
                        </option>

                        {products.map(
                          (product) => (
                            <option
                              key={product.id}
                              value={product.id}
                            >
                              {product.name ||
                                `Product #${product.id}`}
                            </option>
                          )
                        )}

                      </select>
                    </div>

                    <div className="transfer-field">
                      <label>
                        Quantity
                      </label>

                      <input
                        type="number"
                        min="1"
                        placeholder="Quantity"
                        value={item.quantity}
                        onChange={(e) =>
                          updateItem(
                            index,
                            "quantity",
                            e.target.value
                          )
                        }
                      />
                    </div>

                    <button
                      type="button"
                      className="remove-item-btn"
                      disabled={items.length === 1}
                      onClick={() =>
                        removeItem(index)
                      }
                    >
                      ×
                    </button>

                  </div>
                ))}

              </div>

              <div className="transfer-form-actions">

                <button
                  type="button"
                  className="transfer-secondary-btn"
                  onClick={closeCreateModal}
                  disabled={actionLoading}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="transfer-primary-btn"
                  disabled={actionLoading}
                >
                  {actionLoading
                    ? "Creating..."
                    : "Create Transfer"}
                </button>

              </div>

            </form>

          </div>
        </div>
      )}

      {selectedTransfer && (
        <div
          className="transfer-modal-overlay"
          onClick={() =>
            setSelectedTransfer(null)
          }
        >
          <div
            className="transfer-modal transfer-details-modal"
            onClick={(e) =>
              e.stopPropagation()
            }
          >

            <div className="transfer-modal-header">

              <div>
                <h2>Transfer Details</h2>

                <p>
                  {selectedTransfer.transferNumber ||
                    `Transfer #${selectedTransfer.id}`}
                </p>
              </div>

              <button
                className="transfer-modal-close"
                onClick={() =>
                  setSelectedTransfer(null)
                }
              >
                ×
              </button>

            </div>

            <div className="transfer-details">

              <div className="transfer-detail-grid">

                <div className="transfer-detail-item">
                  <span>Transfer Number</span>
                  <strong>
                    {selectedTransfer.transferNumber ||
                      `#${selectedTransfer.id}`}
                  </strong>
                </div>

                <div className="transfer-detail-item">
                  <span>Status</span>
                  <strong>
                    {formatStatus(
                      selectedTransfer.status
                    )}
                  </strong>
                </div>

                <div className="transfer-detail-item">
                  <span>Source Warehouse</span>
                  <strong>
                    {selectedTransfer.sourceWarehouseName ||
                      getWarehouseName(
                        selectedTransfer.sourceWarehouseId
                      )}
                  </strong>
                </div>

                <div className="transfer-detail-item">
                  <span>Destination Warehouse</span>
                  <strong>
                    {selectedTransfer.destinationWarehouseName ||
                      getWarehouseName(
                        selectedTransfer.destinationWarehouseId
                      )}
                  </strong>
                </div>

                <div className="transfer-detail-item">
                  <span>Requested By</span>
                  <strong>
                    {selectedTransfer.requestedBy ||
                      "-"}
                  </strong>
                </div>

                <div className="transfer-detail-item">
                  <span>Approved By</span>
                  <strong>
                    {selectedTransfer.approvedBy ||
                      "-"}
                  </strong>
                </div>

                <div className="transfer-detail-item">
                  <span>Created At</span>
                  <strong>
                    {formatDate(
                      selectedTransfer.createdAt
                    )}
                  </strong>
                </div>

                <div className="transfer-detail-item">
                  <span>Approved At</span>
                  <strong>
                    {formatDate(
                      selectedTransfer.approvedAt
                    )}
                  </strong>
                </div>

                <div className="transfer-detail-item">
                  <span>Completed At</span>
                  <strong>
                    {formatDate(
                      selectedTransfer.completedAt
                    )}
                  </strong>
                </div>

              </div>

              <div className="transfer-reason-box">

                <span>Reason</span>

                <p>
                  {selectedTransfer.reason ||
                    "No reason provided"}
                </p>

              </div>

              <div className="transfer-products">

                <h3>Transfer Items</h3>

                <div className="transfer-products-table-wrapper">

                  <table className="transfer-products-table">

                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Product</th>
                        <th>Product ID</th>
                        <th>Quantity</th>
                      </tr>
                    </thead>

                    <tbody>

                      {(selectedTransfer.items || []).map(
                        (item) => (
                          <tr key={item.id}>

                            <td>
                              #{item.id}
                            </td>

                            <td>
                              <strong>
                                {item.productName ||
                                  getProductName(
                                    item.productId
                                  )}
                              </strong>
                            </td>

                            <td>
                              #{item.productId}
                            </td>

                            <td>
                              <strong>
                                {item.quantity}
                              </strong>
                            </td>

                          </tr>
                        )
                      )}

                    </tbody>

                  </table>

                </div>

              </div>

            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default WarehouseTransfers;