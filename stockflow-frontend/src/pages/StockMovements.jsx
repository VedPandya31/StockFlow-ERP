import { useEffect, useState } from "react";
import {
  getStockMovements,
  getStockMovementById,
} from "../services/stockMovementService";
import "./StockMovements.css";

const StockMovements = () => {
  const [movements, setMovements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedMovement, setSelectedMovement] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const loadMovements = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getStockMovements();

      setMovements(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message ||
          "Unable to load stock movements"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMovements();
  }, []);

  const handleViewDetails = async (id) => {
    try {
      setDetailsLoading(true);
      setError("");

      const data = await getStockMovementById(id);

      setSelectedMovement(data);
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message ||
          "Unable to load movement details"
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const closeDetails = () => {
    setSelectedMovement(null);
  };

  const getMovementLabel = (type) => {
    if (!type) {
      return "Unknown";
    }

    return String(type)
      .replaceAll("_", " ")
      .replace(/\b\w/g, (char) => char.toUpperCase());
  };

  const getMovementClass = (type) => {
    const value = String(type || "").toUpperCase();

    if (
      value.includes("IN") ||
      value.includes("RECEIPT") ||
      value.includes("TRANSFER_IN")
    ) {
      return "movement-in";
    }

    if (
      value.includes("OUT") ||
      value.includes("ISSUE") ||
      value.includes("TRANSFER_OUT")
    ) {
      return "movement-out";
    }

    return "movement-neutral";
  };

  const formatDate = (date) => {
    if (!date) {
      return "-";
    }

    return new Date(date).toLocaleString("en-IN");
  };

  return (
    <div className="stock-movements-page">

      <div className="stock-movements-header">
        <div>
          <h1>Stock Movements</h1>
          <p>
            Track inventory stock movement and quantity changes
          </p>
        </div>

        <button
          className="refresh-movement-btn"
          onClick={loadMovements}
          disabled={loading}
        >
          ↻ Refresh
        </button>
      </div>

      {error && (
        <div className="movement-error">
          {error}
        </div>
      )}

      <div className="stock-movements-card">

        {loading ? (
          <div className="movement-loading">
            Loading stock movements...
          </div>
        ) : movements.length === 0 ? (
          <div className="movement-empty">
            <div className="movement-empty-icon">
              📊
            </div>

            <h3>No Stock Movements</h3>

            <p>
              Stock movement history will appear here.
            </p>
          </div>
        ) : (
          <div className="movement-table-wrapper">

            <table className="movement-table">

              <thead>
                <tr>
                  <th>ID</th>
                  <th>Date</th>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Warehouse</th>
                  <th>Movement</th>
                  <th>Quantity</th>
                  <th>Stock Change</th>
                  <th>Performed By</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>

                {movements.map((movement) => (
                  <tr key={movement.id}>

                    <td>
                      <span className="movement-id">
                        #{movement.id}
                      </span>
                    </td>

                    <td>
                      <span className="movement-date">
                        {formatDate(
                          movement.createdAt
                        )}
                      </span>
                    </td>

                    <td>
                      <strong className="product-name">
                        {movement.productName ||
                          `Product #${movement.productId}`}
                      </strong>
                    </td>

                    <td>
                      <span className="sku-badge">
                        {movement.sku || "-"}
                      </span>
                    </td>

                    <td>
                      {movement.warehouseName ||
                        `Warehouse #${movement.warehouseId}`}
                    </td>

                    <td>
                      <span
                        className={`movement-badge ${getMovementClass(
                          movement.movementType
                        )}`}
                      >
                        {getMovementLabel(
                          movement.movementType
                        )}
                      </span>
                    </td>

                    <td>
                      <strong>
                        {movement.quantity ?? 0}
                      </strong>
                    </td>

                    <td>
                      <div className="stock-change">

                        <span className="old-stock">
                          {movement.oldQuantity ?? 0}
                        </span>

                        <span className="change-arrow">
                          →
                        </span>

                        <span className="new-stock">
                          {movement.newQuantity ?? 0}
                        </span>

                      </div>
                    </td>

                    <td>
                      {movement.performedBy || "-"}
                    </td>

                    <td>
                      <button
                        className="view-movement-btn"
                        onClick={() =>
                          handleViewDetails(
                            movement.id
                          )
                        }
                      >
                        View
                      </button>
                    </td>

                  </tr>
                ))}

              </tbody>

            </table>

          </div>
        )}

      </div>

      {selectedMovement && (
        <div
          className="movement-modal-overlay"
          onClick={closeDetails}
        >
          <div
            className="movement-modal"
            onClick={(e) =>
              e.stopPropagation()
            }
          >

            <div className="movement-modal-header">

              <div>
                <h2>Movement Details</h2>

                <p>
                  Stock Movement #
                  {selectedMovement.id}
                </p>
              </div>

              <button
                className="movement-modal-close"
                onClick={closeDetails}
              >
                ×
              </button>

            </div>

            {detailsLoading ? (
              <div className="movement-modal-loading">
                Loading details...
              </div>
            ) : (
              <div className="movement-details">

                <div className="movement-detail-grid">

                  <div className="detail-item">
                    <span>Movement ID</span>
                    <strong>
                      #{selectedMovement.id}
                    </strong>
                  </div>

                  <div className="detail-item">
                    <span>Inventory ID</span>
                    <strong>
                      #{selectedMovement.inventoryId}
                    </strong>
                  </div>

                  <div className="detail-item">
                    <span>Warehouse</span>
                    <strong>
                      {selectedMovement.warehouseName ||
                        `Warehouse #${selectedMovement.warehouseId}`}
                    </strong>
                  </div>

                  <div className="detail-item">
                    <span>Product</span>
                    <strong>
                      {selectedMovement.productName ||
                        `Product #${selectedMovement.productId}`}
                    </strong>
                  </div>

                  <div className="detail-item">
                    <span>SKU</span>
                    <strong>
                      {selectedMovement.sku || "-"}
                    </strong>
                  </div>

                  <div className="detail-item">
                    <span>Movement Type</span>
                    <strong>
                      {getMovementLabel(
                        selectedMovement.movementType
                      )}
                    </strong>
                  </div>

                  <div className="detail-item">
                    <span>Quantity</span>
                    <strong>
                      {selectedMovement.quantity ?? 0}
                    </strong>
                  </div>

                  <div className="detail-item">
                    <span>Old Quantity</span>
                    <strong>
                      {selectedMovement.oldQuantity ?? 0}
                    </strong>
                  </div>

                  <div className="detail-item">
                    <span>New Quantity</span>
                    <strong>
                      {selectedMovement.newQuantity ?? 0}
                    </strong>
                  </div>

                  <div className="detail-item">
                    <span>Performed By</span>
                    <strong>
                      {selectedMovement.performedBy ||
                        "-"}
                    </strong>
                  </div>

                  <div className="detail-item">
                    <span>Date</span>
                    <strong>
                      {formatDate(
                        selectedMovement.createdAt
                      )}
                    </strong>
                  </div>

                </div>

                <div className="reason-box">
                  <span>Reason</span>

                  <p>
                    {selectedMovement.reason ||
                      "No reason provided"}
                  </p>
                </div>

              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
};

export default StockMovements;