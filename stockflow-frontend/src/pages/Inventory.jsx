import { useEffect, useState } from "react";

import {
  stockIn,
  stockOut,
  getWarehouseInventory,
} from "../services/inventoryService";

import { getProducts } from "../services/productService";
import { getWarehouses } from "../services/warehouseService";

import "./Inventory.css";

const Inventory = () => {
  const [products, setProducts] = useState([]);
  const [warehouses, setWarehouses] = useState([]);

  const [inventory, setInventory] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const [warehouseId, setWarehouseId] = useState("");
  const [productId, setProductId] = useState("");
  const [quantity, setQuantity] = useState("");
  const [reason, setReason] = useState("");

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadProductsAndWarehouses = async () => {
    try {
      const [productData, warehouseData] = await Promise.all([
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

  const loadInventory = async (selectedWarehouseId, currentPage = 0) => {
    if (!selectedWarehouseId) {
      setInventory([]);
      setTotalPages(0);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const data = await getWarehouseInventory(
        selectedWarehouseId,
        currentPage,
        10
      );

      setInventory(data.content || []);
      setPage(data.number || 0);
      setTotalPages(data.totalPages || 0);
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message ||
          "Unable to load inventory"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProductsAndWarehouses();
  }, []);

  useEffect(() => {
    if (warehouseId) {
      loadInventory(warehouseId, 0);
    } else {
      setInventory([]);
      setTotalPages(0);
      setLoading(false);
    }
  }, [warehouseId]);

  const clearMessages = () => {
    setError("");
    setSuccess("");
  };

  const handleStockAction = async (type) => {
    clearMessages();

    if (!warehouseId) {
      setError("Please select a warehouse.");
      return;
    }

    if (!productId) {
      setError("Please select a product.");
      return;
    }

    if (!quantity || Number(quantity) <= 0) {
      setError("Please enter a valid quantity.");
      return;
    }

    try {
      setActionLoading(true);

      if (type === "IN") {
        await stockIn(
          Number(warehouseId),
          Number(productId),
          Number(quantity),
          reason
        );

        setSuccess("Stock added successfully.");
      } else {
        await stockOut(
          Number(warehouseId),
          Number(productId),
          Number(quantity),
          reason
        );

        setSuccess("Stock removed successfully.");
      }

      setQuantity("");
      setReason("");

      await loadInventory(warehouseId, page);
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
          "Unable to update stock"
      );
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="inventory-page">

      <div className="inventory-header">
        <div>
          <h1>Inventory</h1>
          <p>
            Manage warehouse stock and inventory movement
          </p>
        </div>
      </div>

      {error && (
        <div className="inventory-message error">
          {error}
        </div>
      )}

      {success && (
        <div className="inventory-message success">
          {success}
        </div>
      )}

      <div className="inventory-action-card">

        <div className="section-title">
          <div className="section-icon">📦</div>
          <div>
            <h2>Stock Movement</h2>
            <p>Add or remove product stock</p>
          </div>
        </div>

        <div className="inventory-form">

          <div className="inventory-field">
            <label>Warehouse</label>

            <select
              value={warehouseId}
              onChange={(e) =>
                setWarehouseId(e.target.value)
              }
            >
              <option value="">
                Select Warehouse
              </option>

              {warehouses.map((warehouse) => (
                <option
                  key={warehouse.id}
                  value={warehouse.id}
                >
                  Warehouse #{warehouse.id}
                </option>
              ))}
            </select>
          </div>

          <div className="inventory-field">
            <label>Product</label>

            <select
              value={productId}
              onChange={(e) =>
                setProductId(e.target.value)
              }
            >
              <option value="">
                Select Product
              </option>

              {products.map((product) => (
                <option
                  key={product.id}
                  value={product.id}
                >
                  Product #{product.id}
                </option>
              ))}
            </select>
          </div>

          <div className="inventory-field">
            <label>Quantity</label>

            <input
              type="number"
              min="1"
              placeholder="Enter quantity"
              value={quantity}
              onChange={(e) =>
                setQuantity(e.target.value)
              }
            />
          </div>

          <div className="inventory-field">
            <label>Reason</label>

            <input
              type="text"
              placeholder="Optional reason"
              value={reason}
              onChange={(e) =>
                setReason(e.target.value)
              }
            />
          </div>

          <div className="inventory-actions">

            <button
              className="stock-in-btn"
              onClick={() =>
                handleStockAction("IN")
              }
              disabled={actionLoading}
            >
              {actionLoading
                ? "Processing..."
                : "＋ Stock In"}
            </button>

            <button
              className="stock-out-btn"
              onClick={() =>
                handleStockAction("OUT")
              }
              disabled={actionLoading}
            >
              {actionLoading
                ? "Processing..."
                : "− Stock Out"}
            </button>

          </div>

        </div>
      </div>

      <div className="inventory-table-card">

        <div className="table-header">
          <div>
            <h2>Inventory Stock</h2>
            <p>
              {warehouseId
                ? `Inventory for Warehouse #${warehouseId}`
                : "Select a warehouse to view inventory"}
            </p>
          </div>
        </div>

        {!warehouseId ? (
          <div className="inventory-empty">
            <div className="empty-icon">🏭</div>
            <h3>Select a Warehouse</h3>
            <p>
              Choose a warehouse above to view its
              inventory.
            </p>
          </div>
        ) : loading ? (
          <div className="inventory-loading">
            Loading inventory...
          </div>
        ) : inventory.length === 0 ? (
          <div className="inventory-empty">
            <div className="empty-icon">📦</div>
            <h3>No Inventory Found</h3>
            <p>
              There is no inventory available for this
              warehouse.
            </p>
          </div>
        ) : (
          <>
            <div className="inventory-table-wrapper">
              <table className="inventory-table">

                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Product</th>
                    <th>SKU</th>
                    <th>Quantity</th>
                    <th>Reserved</th>
                    <th>Available</th>
                    <th>Updated</th>
                  </tr>
                </thead>

                <tbody>
                  {inventory.map((item) => (
                    <tr key={item.id}>

                      <td>
                        #{item.id}
                      </td>

                      <td>
                        <strong>
                          {item.productName ||
                            `Product #${item.productId}`}
                        </strong>
                      </td>

                      <td>
                        <span className="sku-badge">
                          {item.sku || "-"}
                        </span>
                      </td>

                      <td>
                        <strong>
                          {item.quantity ?? 0}
                        </strong>
                      </td>

                      <td>
                        {item.reservedQuantity ?? 0}
                      </td>

                      <td>
                        <span
                          className={
                            Number(
                              item.availableQuantity
                            ) > 0
                              ? "available-badge"
                              : "out-badge"
                          }
                        >
                          {item.availableQuantity ?? 0}
                        </span>
                      </td>

                      <td>
                        {item.updatedAt
                          ? new Date(
                              item.updatedAt
                            ).toLocaleString()
                          : "-"}
                      </td>

                    </tr>
                  ))}
                </tbody>

              </table>
            </div>

            {totalPages > 1 && (
              <div className="inventory-pagination">

                <button
                  disabled={page === 0}
                  onClick={() =>
                    loadInventory(
                      warehouseId,
                      page - 1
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
                    loadInventory(
                      warehouseId,
                      page + 1
                    )
                  }
                >
                  Next →
                </button>

              </div>
            )}
          </>
        )}

      </div>

    </div>
  );
};

export default Inventory;