import { useEffect, useState } from "react";
import {
  getCustomers,
  searchCustomers,
  createCustomer,
  updateCustomer,
  deactivateCustomer,
  activateCustomer,
} from "../services/customerService";

import "./Customers.css";

const initialFormData = {
  fullName: "",
  phone: "",
  email: "",
  address: "",
  city: "",
  state: "",
  pincode: "",
};

const Customers = () => {
  const [customers, setCustomers] = useState([]);

  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingCustomer, setEditingCustomer] =
    useState(null);

  const [formData, setFormData] =
    useState(initialFormData);

  // ==============================
  // LOAD CUSTOMERS
  // ==============================

  const loadCustomers = async (
    selectedPage = page,
    selectedSearch = search
  ) => {
    try {
      setLoading(true);
      setError("");

      let data;

      if (selectedSearch.trim()) {
        data = await searchCustomers(
          selectedSearch.trim(),
          selectedPage,
          10
        );
      } else {
        data = await getCustomers(
          selectedPage,
          10,
          "fullName",
          "asc"
        );
      }

      setCustomers(data.content || []);
      setPage(data.number || 0);
      setTotalPages(data.totalPages || 0);
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
          "Failed to load customers"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers(0, "");
  }, []);

  // ==============================
  // SEARCH
  // ==============================

  const handleSearch = (e) => {
    e.preventDefault();

    setPage(0);
    loadCustomers(0, search);
  };

  const handleClearSearch = () => {
    setSearch("");
    setPage(0);
    loadCustomers(0, "");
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
    setEditingCustomer(null);
  };

  // ==============================
  // ADD CUSTOMER
  // ==============================

  const handleAddCustomer = () => {
    resetForm();
    setShowForm(true);
  };

  // ==============================
  // EDIT CUSTOMER
  // ==============================

  const handleEditCustomer = (customer) => {
    setEditingCustomer(customer);

    setFormData({
      fullName: customer.fullName || "",
      phone: customer.phone || "",
      email: customer.email || "",
      address: customer.address || "",
      city: customer.city || "",
      state: customer.state || "",
      pincode: customer.pincode || "",
    });

    setShowForm(true);
  };

  // ==============================
  // SAVE / UPDATE
  // ==============================

  const handleSaveCustomer = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      if (editingCustomer) {
        await updateCustomer(
          editingCustomer.id,
          formData
        );
      } else {
        await createCustomer(formData);
      }

      setShowForm(false);
      resetForm();

      await loadCustomers(page, search);
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
          "Failed to save customer"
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
      "Are you sure you want to deactivate this customer?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");

      await deactivateCustomer(id);

      await loadCustomers(page, search);
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
          "Failed to deactivate customer"
      );
    }
  };

  // ==============================
  // ACTIVATE
  // ==============================

  const handleActivate = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to activate this customer?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");

      await activateCustomer(id);

      await loadCustomers(page, search);
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
          "Failed to activate customer"
      );
    }
  };

  // ==============================
  // PAGINATION
  // ==============================

  const handlePrevious = () => {
    if (page > 0) {
      loadCustomers(page - 1, search);
    }
  };

  const handleNext = () => {
    if (page < totalPages - 1) {
      loadCustomers(page + 1, search);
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
    <div className="customers-page">

      {/* ================= HEADER ================= */}

      <div className="customer-header">

        <div>
          <h1>Customers</h1>
          <p>
            Manage your customers and contact
            information
          </p>
        </div>

        <button
          className="add-customer-btn"
          onClick={handleAddCustomer}
        >
          + Add Customer
        </button>

      </div>

      {/* ================= ERROR ================= */}

      {error && (
        <div className="customer-error">
          {error}
        </div>
      )}

      {/* ================= SEARCH ================= */}

      <div className="customer-toolbar">

        <form
          className="customer-search"
          onSubmit={handleSearch}
        >
          <input
            type="text"
            placeholder="Search by customer name, phone or email..."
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
        <div className="customer-form-card">

          <div className="form-card-header">

            <div>
              <h2>
                {editingCustomer
                  ? "Edit Customer"
                  : "Add Customer"}
              </h2>

              <p>
                {editingCustomer
                  ? "Update customer information"
                  : "Enter customer information"}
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
            onSubmit={handleSaveCustomer}
            className="customer-form"
          >

            {/* Full Name */}

            <div className="form-group">
              <label>
                Full Name *
              </label>

              <input
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                placeholder="Enter customer name"
                required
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

            {/* Address */}

            <div className="form-group full-width">
              <label>Address</label>

              <textarea
                name="address"
                value={formData.address}
                onChange={handleChange}
                placeholder="Enter customer address"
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
                  : editingCustomer
                  ? "Update Customer"
                  : "Create Customer"}
              </button>

            </div>

          </form>
        </div>
      )}

      {/* ================= TABLE ================= */}

      <div className="customer-table-card">

        <div className="table-header">
          <div>
            <h2>Customer List</h2>

            <span>
              {customers.length} customer
              {customers.length !== 1
                ? "s"
                : ""}
            </span>
          </div>
        </div>

        {loading ? (
          <div className="customer-loading">
            Loading customers...
          </div>
        ) : customers.length === 0 ? (
          <div className="customer-empty">
            No customers found.
          </div>
        ) : (
          <div className="table-wrapper">

            <table className="customer-table">

              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Phone</th>
                  <th>Email</th>
                  <th>Location</th>
                  <th>Pincode</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>

                {customers.map((customer) => (
                  <tr key={customer.id}>

                    <td>
                      #{customer.id}
                    </td>

                    <td>
                      <strong>
                        {customer.fullName}
                      </strong>
                    </td>

                    <td>
                      {customer.phone || "-"}
                    </td>

                    <td>
                      {customer.email || "-"}
                    </td>

                    <td>
                      <div className="location-cell">

                        {customer.city && (
                          <span>
                            {customer.city}
                          </span>
                        )}

                        {customer.state && (
                          <small>
                            {customer.state}
                          </small>
                        )}

                        {!customer.city &&
                          !customer.state && (
                            <span>-</span>
                          )}

                      </div>
                    </td>

                    <td>
                      {customer.pincode || "-"}
                    </td>

                    <td>
                      <span
                        className={
                          customer.active
                            ? "status-badge active"
                            : "status-badge inactive"
                        }
                      >
                        {customer.active
                          ? "Active"
                          : "Inactive"}
                      </span>
                    </td>

                    <td>

                      <div className="action-buttons">

                        <button
                          type="button"
                          className="edit-btn"
                          onClick={() =>
                            handleEditCustomer(
                              customer
                            )
                          }
                        >
                          Edit
                        </button>

                        {customer.active ? (
                          <button
                            type="button"
                            className="deactivate-btn"
                            onClick={() =>
                              handleDeactivate(
                                customer.id
                              )
                            }
                          >
                            Deactivate
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="activate-btn"
                            onClick={() =>
                              handleActivate(
                                customer.id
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
          <div className="customer-pagination">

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

export default Customers;
