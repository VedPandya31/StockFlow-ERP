import { useEffect, useState } from "react";
import {
  getWarehouses,
  searchWarehouses,
  createWarehouse,
  updateWarehouse,
  deactivateWarehouse,
  activateWarehouse,
} from "../services/warehouseService";

import "./Warehouses.css";

const initialFormData = {
  warehouseCode: "",
  warehouseName: "",
  address: "",
  city: "",
  state: "",
  country: "",
  pincode: "",
  contactPerson: "",
  phone: "",
  email: "",
  capacity: "",
};

const Warehouses = () => {
  const [warehouses, setWarehouses] = useState([]);

  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingWarehouse, setEditingWarehouse] =
    useState(null);

  const [formData, setFormData] =
    useState(initialFormData);

  // ==============================
  // LOAD WAREHOUSES
  // ==============================

  const loadWarehouses = async (
    selectedPage = page,
    selectedSearch = search
  ) => {
    try {
      setLoading(true);
      setError("");

      let data;

      if (selectedSearch.trim()) {
        data = await searchWarehouses(
          selectedSearch.trim(),
          selectedPage,
          10
        );
      } else {
        data = await getWarehouses(
          selectedPage,
          10,
          "id",
          "asc"
        );
      }

      setWarehouses(data.content || []);
      setPage(data.number || 0);
      setTotalPages(data.totalPages || 0);
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
          "Failed to load warehouses"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWarehouses(0, "");
  }, []);

  // ==============================
  // SEARCH
  // ==============================

  const handleSearch = (e) => {
    e.preventDefault();

    setPage(0);
    loadWarehouses(0, search);
  };

  const handleClearSearch = () => {
    setSearch("");
    setPage(0);
    loadWarehouses(0, "");
  };

  // ==============================
  // FORM INPUT
  // ==============================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ==============================
  // RESET FORM
  // ==============================

  const resetForm = () => {
    setFormData(initialFormData);
    setEditingWarehouse(null);
  };

  // ==============================
  // ADD WAREHOUSE
  // ==============================

  const handleAddWarehouse = () => {
    resetForm();
    setShowForm(true);
  };

  // ==============================
  // EDIT WAREHOUSE
  // ==============================

  const handleEditWarehouse = (warehouse) => {
    setEditingWarehouse(warehouse);

    setFormData({
      warehouseCode: warehouse.warehouseCode || "",
      warehouseName: warehouse.warehouseName || "",
      address: warehouse.address || "",
      city: warehouse.city || "",
      state: warehouse.state || "",
      country: warehouse.country || "",
      pincode: warehouse.pincode || "",
      contactPerson:
        warehouse.contactPerson || "",
      phone: warehouse.phone || "",
      email: warehouse.email || "",
      capacity:
        warehouse.capacity !== null &&
        warehouse.capacity !== undefined
          ? warehouse.capacity
          : "",
    });

    setShowForm(true);
  };

  // ==============================
  // SAVE / UPDATE
  // ==============================

  const handleSaveWarehouse = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      const warehouseData = {
        ...formData,
        capacity: Number(formData.capacity),
      };

      if (editingWarehouse) {
        await updateWarehouse(
          editingWarehouse.id,
          warehouseData
        );
      } else {
        await createWarehouse(warehouseData);
      }

      setShowForm(false);
      resetForm();

      await loadWarehouses(page, search);
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
          "Failed to save warehouse"
      );
    } finally {
      setSaving(false);
    }
  };

  // ==============================
  // DEACTIVATE
  // ==============================

  const handleDeactivate = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to deactivate this warehouse?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");

      await deactivateWarehouse(id);

      await loadWarehouses(page, search);
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
          "Failed to deactivate warehouse"
      );
    }
  };

  // ==============================
  // ACTIVATE
  // ==============================

  const handleActivate = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to activate this warehouse?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");

      await activateWarehouse(id);

      await loadWarehouses(page, search);
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
          "Failed to activate warehouse"
      );
    }
  };

  // ==============================
  // PAGINATION
  // ==============================

  const handlePrevious = () => {
    if (page > 0) {
      loadWarehouses(page - 1, search);
    }
  };

  const handleNext = () => {
    if (page < totalPages - 1) {
      loadWarehouses(page + 1, search);
    }
  };

  // ==============================
  // CLOSE FORM
  // ==============================

  const handleCloseForm = () => {
    setShowForm(false);
    resetForm();
  };

  return (
    <div className="warehouses-page">

      {/* ================= HEADER ================= */}

      <div className="warehouse-header">

        <div>
          <h1>Warehouses</h1>
          <p>
            Manage your warehouses and storage
            locations
          </p>
        </div>

        <button
          className="add-warehouse-btn"
          onClick={handleAddWarehouse}
        >
          + Add Warehouse
        </button>

      </div>

      {/* ================= ERROR ================= */}

      {error && (
        <div className="warehouse-error">
          {error}
        </div>
      )}

      {/* ================= SEARCH ================= */}

      <div className="warehouse-toolbar">

        <form
          className="warehouse-search"
          onSubmit={handleSearch}
        >
          <input
            type="text"
            placeholder="Search by warehouse code or name..."
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
          />

          <button type="submit">
            Search
          </button>

          {search && (
            <button
              type="button"
              className="clear-search-btn"
              onClick={handleClearSearch}
            >
              Clear
            </button>
          )}
        </form>

      </div>

      {/* ================= FORM ================= */}

      {showForm && (
        <div className="warehouse-form-card">

          <div className="form-card-header">

            <div>
              <h2>
                {editingWarehouse
                  ? "Edit Warehouse"
                  : "Add Warehouse"}
              </h2>

              <p>
                {editingWarehouse
                  ? "Update warehouse information"
                  : "Enter warehouse information"}
              </p>
            </div>

            <button
              type="button"
              className="close-form-btn"
              onClick={handleCloseForm}
            >
              ×
            </button>

          </div>

          <form
            onSubmit={handleSaveWarehouse}
            className="warehouse-form"
          >

            {/* Warehouse Code */}

            <div className="form-group">
              <label>
                Warehouse Code *
              </label>

              <input
                type="text"
                name="warehouseCode"
                value={formData.warehouseCode}
                onChange={handleChange}
                placeholder="e.g. WH-001"
                required
              />
            </div>

            {/* Warehouse Name */}

            <div className="form-group">
              <label>
                Warehouse Name *
              </label>

              <input
                type="text"
                name="warehouseName"
                value={formData.warehouseName}
                onChange={handleChange}
                placeholder="Enter warehouse name"
                required
              />
            </div>

            {/* Address */}

            <div className="form-group full-width">
              <label>Address</label>

              <textarea
                name="address"
                value={formData.address}
                onChange={handleChange}
                placeholder="Enter warehouse address"
                rows="3"
              />
            </div>

            {/* City */}

            <div className="form-group">
              <label>City</label>

              <input
                type="text"
                name="city"
                value={formData.city}
                onChange={handleChange}
                placeholder="Enter city"
              />
            </div>

            {/* State */}

            <div className="form-group">
              <label>State</label>

              <input
                type="text"
                name="state"
                value={formData.state}
                onChange={handleChange}
                placeholder="Enter state"
              />
            </div>

            {/* Country */}

            <div className="form-group">
              <label>Country</label>

              <input
                type="text"
                name="country"
                value={formData.country}
                onChange={handleChange}
                placeholder="Enter country"
              />
            </div>

            {/* Pincode */}

            <div className="form-group">
              <label>Pincode</label>

              <input
                type="text"
                name="pincode"
                value={formData.pincode}
                onChange={handleChange}
                placeholder="Enter pincode"
              />
            </div>

            {/* Contact Person */}

            <div className="form-group">
              <label>Contact Person</label>

              <input
                type="text"
                name="contactPerson"
                value={formData.contactPerson}
                onChange={handleChange}
                placeholder="Enter contact person"
              />
            </div>

            {/* Phone */}

            <div className="form-group">
              <label>Phone</label>

              <input
                type="text"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="Enter phone number"
              />
            </div>

            {/* Email */}

            <div className="form-group">
              <label>Email</label>

              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter email"
              />
            </div>

            {/* Capacity */}

            <div className="form-group">
              <label>
                Capacity *
              </label>

              <input
                type="number"
                name="capacity"
                value={formData.capacity}
                onChange={handleChange}
                placeholder="Enter capacity"
                min="1"
                required
              />
            </div>

            {/* FORM ACTIONS */}

            <div className="form-actions">

              <button
                type="button"
                className="cancel-btn"
                onClick={handleCloseForm}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="save-btn"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : editingWarehouse
                  ? "Update Warehouse"
                  : "Create Warehouse"}
              </button>

            </div>

          </form>
        </div>
      )}

      {/* ================= TABLE ================= */}

      <div className="warehouse-table-card">

        <div className="table-header">
          <div>
            <h2>Warehouse List</h2>

            <span>
              {warehouses.length} warehouse
              {warehouses.length !== 1
                ? "s"
                : ""}
            </span>
          </div>
        </div>

        {loading ? (
          <div className="warehouse-loading">
            Loading warehouses...
          </div>
        ) : warehouses.length === 0 ? (
          <div className="warehouse-empty">
            No warehouses found.
          </div>
        ) : (
          <div className="table-wrapper">

            <table className="warehouse-table">

              <thead>
                <tr>
                  <th>ID</th>
                  <th>Code</th>
                  <th>Name</th>
                  <th>Location</th>
                  <th>Contact Person</th>
                  <th>Phone</th>
                  <th>Email</th>
                  <th>Capacity</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>

                {warehouses.map((warehouse) => (
                  <tr key={warehouse.id}>

                    <td>
                      #{warehouse.id}
                    </td>

                    <td>
                      <strong>
                        {warehouse.warehouseCode}
                      </strong>
                    </td>

                    <td>
                      {warehouse.warehouseName}
                    </td>

                    <td>
                      <div className="location-cell">
                        {warehouse.city && (
                          <span>
                            {warehouse.city}
                          </span>
                        )}

                        {warehouse.state && (
                          <small>
                            {warehouse.state}
                          </small>
                        )}

                        {!warehouse.city &&
                          !warehouse.state && (
                            <span>
                              -
                            </span>
                          )}
                      </div>
                    </td>

                    <td>
                      {warehouse.contactPerson ||
                        "-"}
                    </td>

                    <td>
                      {warehouse.phone || "-"}
                    </td>

                    <td>
                      {warehouse.email || "-"}
                    </td>

                    <td>
                      {warehouse.capacity}
                    </td>

                    <td>
                      <span
                        className={
                          warehouse.active
                            ? "status-badge active"
                            : "status-badge inactive"
                        }
                      >
                        {warehouse.active
                          ? "Active"
                          : "Inactive"}
                      </span>
                    </td>

                    <td>

                      <div className="action-buttons">

                        <button
                          className="edit-btn"
                          onClick={() =>
                            handleEditWarehouse(
                              warehouse
                            )
                          }
                        >
                          Edit
                        </button>

                        {warehouse.active ? (
                          <button
                            className="deactivate-btn"
                            onClick={() =>
                              handleDeactivate(
                                warehouse.id
                              )
                            }
                          >
                            Deactivate
                          </button>
                        ) : (
                          <button
                            className="activate-btn"
                            onClick={() =>
                              handleActivate(
                                warehouse.id
                              )
                            }
                          >
                            Activate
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

        {/* ================= PAGINATION ================= */}

        {totalPages > 1 && (
          <div className="warehouse-pagination">

            <button
              onClick={handlePrevious}
              disabled={page === 0}
            >
              ← Previous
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
              Next →
            </button>

          </div>
        )}

      </div>

    </div>
  );
};

export default Warehouses;