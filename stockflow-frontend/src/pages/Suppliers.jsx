import { useEffect, useState } from "react";
import {
  getSuppliers,
  searchSuppliers,
  createSupplier,
  updateSupplier,
  deactivateSupplier,
  activateSupplier,
} from "../services/supplierService";

import "./Suppliers.css";

const emptyForm = {
  name: "",
  address: "",
  city: "",
  state: "",
  country: "",
  pincode: "",
  contactPerson: "",
  phone: "",
  email: "",
};

const Suppliers = () => {
  const [suppliers, setSuppliers] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);

  const loadSuppliers = async () => {
    try {
      setLoading(true);
      setError("");

      const data = search.trim()
        ? await searchSuppliers(search, page, 10)
        : await getSuppliers(page, 10, "id", "asc");

      setSuppliers(data.content || []);
      setTotalPages(data.totalPages || 0);
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
          "Failed to load suppliers"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSuppliers();
  }, [page, search]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");

      if (editingId) {
        await updateSupplier(editingId, form);
      } else {
        await createSupplier(form);
      }

      setForm(emptyForm);
      setEditingId(null);
      setShowForm(false);
      setPage(0);

      await loadSuppliers();
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
          "Failed to save supplier"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (supplier) => {
    setEditingId(supplier.id);

    setForm({
      name: supplier.name || "",
      address: supplier.address || "",
      city: supplier.city || "",
      state: supplier.state || "",
      country: supplier.country || "",
      pincode: supplier.pincode || "",
      contactPerson: supplier.contactPerson || "",
      phone: supplier.phone || "",
      email: supplier.email || "",
    });

    setShowForm(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleDeactivate = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to deactivate this supplier?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setLoading(true);
      setError("");

      await deactivateSupplier(id);

      await loadSuppliers();
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
          "Failed to deactivate supplier"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleActivate = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to activate this supplier?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setLoading(true);
      setError("");

      await activateSupplier(id);

      await loadSuppliers();
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
          "Failed to activate supplier"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
    setError("");
  };

  const handleSearch = (e) => {
    setSearch(e.target.value);
    setPage(0);
  };

  return (
    <div className="suppliers-page">

      {/* Header */}
      <div className="suppliers-header">
        <div>
          <h1>Suppliers</h1>
          <p>
            Manage your supplier information and contacts
          </p>
        </div>

        <button
          className="supplier-add-btn"
          onClick={() => {
            setShowForm(true);
            setEditingId(null);
            setForm(emptyForm);
          }}
        >
          + Add Supplier
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="supplier-error">
          {error}
        </div>
      )}

      {/* Form */}
      {showForm && (
        <div className="supplier-form-card">

          <div className="supplier-form-header">
            <div>
              <h2>
                {editingId
                  ? "Edit Supplier"
                  : "Add New Supplier"}
              </h2>

              <p>
                Enter supplier details below
              </p>
            </div>

            <button
              className="supplier-close-btn"
              onClick={handleCancel}
              type="button"
            >
              ×
            </button>
          </div>

          <form onSubmit={handleSubmit}>

            <div className="supplier-form-grid">

              {/* Name */}
              <div className="supplier-form-group">
                <label>
                  Supplier Name <span>*</span>
                </label>

                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter supplier name"
                  required
                />
              </div>

              {/* Contact Person */}
              <div className="supplier-form-group">
                <label>Contact Person</label>

                <input
                  type="text"
                  name="contactPerson"
                  value={form.contactPerson}
                  onChange={handleChange}
                  placeholder="Enter contact person"
                />
              </div>

              {/* Phone */}
              <div className="supplier-form-group">
                <label>Phone</label>

                <input
                  type="text"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="Enter phone number"
                />
              </div>

              {/* Email */}
              <div className="supplier-form-group">
                <label>Email</label>

                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="Enter email"
                />
              </div>

              {/* Address */}
              <div className="supplier-form-group supplier-full-width">
                <label>Address</label>

                <input
                  type="text"
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  placeholder="Enter address"
                />
              </div>

              {/* City */}
              <div className="supplier-form-group">
                <label>City</label>

                <input
                  type="text"
                  name="city"
                  value={form.city}
                  onChange={handleChange}
                  placeholder="Enter city"
                />
              </div>

              {/* State */}
              <div className="supplier-form-group">
                <label>State</label>

                <input
                  type="text"
                  name="state"
                  value={form.state}
                  onChange={handleChange}
                  placeholder="Enter state"
                />
              </div>

              {/* Country */}
              <div className="supplier-form-group">
                <label>Country</label>

                <input
                  type="text"
                  name="country"
                  value={form.country}
                  onChange={handleChange}
                  placeholder="Enter country"
                />
              </div>

              {/* Pincode */}
              <div className="supplier-form-group">
                <label>Pincode</label>

                <input
                  type="text"
                  name="pincode"
                  value={form.pincode}
                  onChange={handleChange}
                  placeholder="Enter pincode"
                />
              </div>

            </div>

            <div className="supplier-form-actions">

              <button
                type="button"
                className="supplier-cancel-btn"
                onClick={handleCancel}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="supplier-save-btn"
                disabled={loading}
              >
                {loading
                  ? "Saving..."
                  : editingId
                  ? "Update Supplier"
                  : "Create Supplier"}
              </button>

            </div>

          </form>
        </div>
      )}

      {/* Supplier List */}
      <div className="supplier-list-card">

        <div className="supplier-list-header">

          <div>
            <h2>Supplier List</h2>
            <p>
              {suppliers.length} supplier
              {suppliers.length !== 1 ? "s" : ""} found
            </p>
          </div>

          <div className="supplier-search">
            <span>⌕</span>

            <input
              type="text"
              placeholder="Search suppliers..."
              value={search}
              onChange={handleSearch}
            />
          </div>

        </div>

        {loading && suppliers.length === 0 ? (
          <div className="supplier-loading">
            Loading suppliers...
          </div>
        ) : suppliers.length === 0 ? (
          <div className="supplier-empty">
            <div className="supplier-empty-icon">
              👥
            </div>

            <h3>No Suppliers Found</h3>

            <p>
              Add your first supplier to get started.
            </p>
          </div>
        ) : (
          <div className="supplier-table-wrapper">

            <table className="supplier-table">

              <thead>
                <tr>
                  <th>ID</th>
                  <th>Supplier</th>
                  <th>Contact Person</th>
                  <th>Phone</th>
                  <th>Email</th>
                  <th>Location</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {suppliers.map((supplier) => (
                  <tr key={supplier.id}>

                    <td>
                      #{supplier.id}
                    </td>

                    <td>
                      <div className="supplier-name-cell">
                        <div className="supplier-avatar">
                          {supplier.name
                            ?.charAt(0)
                            ?.toUpperCase()}
                        </div>

                        <div>
                          <strong>
                            {supplier.name}
                          </strong>

                          <small>
                            {supplier.country || "—"}
                          </small>
                        </div>
                      </div>
                    </td>

                    <td>
                      {supplier.contactPerson || "—"}
                    </td>

                    <td>
                      {supplier.phone || "—"}
                    </td>

                    <td>
                      {supplier.email || "—"}
                    </td>

                    <td>
                      <div className="supplier-location">
                        {supplier.city || "—"}

                        {supplier.state && (
                          <small>
                            {supplier.state}
                          </small>
                        )}
                      </div>
                    </td>

                    <td>
                      <span
                        className={
                          supplier.active
                            ? "supplier-status active"
                            : "supplier-status inactive"
                        }
                      >
                        {supplier.active
                          ? "Active"
                          : "Inactive"}
                      </span>
                    </td>

                    <td>
                      <div className="supplier-actions">

                        <button
                          className="supplier-edit-btn"
                          onClick={() =>
                            handleEdit(supplier)
                          }
                        >
                          Edit
                        </button>

                        {supplier.active ? (
                          <button
                            className="supplier-delete-btn"
                            onClick={() =>
                              handleDeactivate(
                                supplier.id
                              )
                            }
                          >
                            Deactivate
                          </button>
                        ) : (
                          <button
                            className="supplier-activate-btn"
                            onClick={() =>
                              handleActivate(
                                supplier.id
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

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="supplier-pagination">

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
              disabled={page >= totalPages - 1}
              onClick={() =>
                setPage((prev) => prev + 1)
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

export default Suppliers;