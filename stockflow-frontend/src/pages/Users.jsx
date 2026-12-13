import { useEffect, useState } from "react";
import {
  getUsers,
  searchUsers,
  createUser,
  disableUser,
  enableUser,
} from "../services/userService";
import "./Users.css";

const Users = () => {
  const [users, setUsers] = useState([]);
  const [keyword, setKeyword] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const [showModal, setShowModal] = useState(false);

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    role: "SALES_EXECUTIVE",
    enabled: true,
  });

  const loadUsers = async (currentPage = 0) => {
    try {
      setLoading(true);
      setError("");

      const data = keyword.trim()
        ? await searchUsers(keyword.trim(), currentPage, 10)
        : await getUsers(currentPage, 10);

      setUsers(data.content || []);
      setPage(data.number || 0);
      setTotalPages(data.totalPages || 0);
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
          "Unable to load users"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers(0);
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    await loadUsers(0);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      await createUser({
        fullName: form.fullName,
        email: form.email,
        password: form.password,
        role: form.role,
        enabled: true,
      });

      setForm({
        fullName: "",
        email: "",
        password: "",
        role: "SALES_EXECUTIVE",
        enabled: true,
      });

      setShowModal(false);

      await loadUsers(page);
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
          "Unable to create user"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDisable = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to disable this user?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");

      await disableUser(id);

      await loadUsers(page);
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
          "Unable to disable user"
      );
    }
  };

  const handleEnable = async (id) => {
    try {
      setError("");

      await enableUser(id);

      await loadUsers(page);
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
          "Unable to enable user"
      );
    }
  };

  const getRoleLabel = (role) => {
    switch (role) {
      case "ADMIN":
        return "Administrator";

      case "INVENTORY_MANAGER":
        return "Inventory Manager";

      case "SALES_EXECUTIVE":
        return "Sales Executive";

      case "SUPPLIER":
        return "Supplier";

      default:
        return role;
    }
  };

  return (
    <div className="users-page">

      <div className="users-header">
        <div>
          <h1>User Management</h1>
          <p>
            Manage StockFlow users, roles and account access
          </p>
        </div>

        <button
          className="add-user-btn"
          onClick={() => setShowModal(true)}
        >
          + Add User
        </button>
      </div>

      {error && (
        <div className="users-error">
          {error}
        </div>
      )}

      <div className="users-toolbar">

        <form
          className="user-search"
          onSubmit={handleSearch}
        >
          <input
            type="text"
            placeholder="Search by name or email..."
            value={keyword}
            onChange={(e) =>
              setKeyword(e.target.value)
            }
          />

          <button type="submit">
            Search
          </button>
        </form>

      </div>

      <div className="users-card">

        {loading ? (
          <div className="users-loading">
            Loading users...
          </div>
        ) : users.length === 0 ? (
          <div className="users-empty">
            No users found.
          </div>
        ) : (
          <div className="users-table-wrapper">

            <table className="users-table">

              <thead>
                <tr>
                  <th>ID</th>
                  <th>Full Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>

                {users.map((user) => (
                  <tr key={user.id}>

                    <td>
                      #{user.id}
                    </td>

                    <td>
                      <strong>
                        {user.fullName}
                      </strong>
                    </td>

                    <td>
                      {user.email}
                    </td>

                    <td>
                      <span className="role-badge">
                        {getRoleLabel(user.role)}
                      </span>
                    </td>

                    <td>
                      {user.enabled ? (
                        <span className="status-badge active">
                          Active
                        </span>
                      ) : (
                        <span className="status-badge disabled">
                          Disabled
                        </span>
                      )}
                    </td>

                    <td>

                      {user.enabled ? (
                        <button
                          className="disable-btn"
                          onClick={() =>
                            handleDisable(user.id)
                          }
                        >
                          Disable
                        </button>
                      ) : (
                        <button
                          className="enable-btn"
                          onClick={() =>
                            handleEnable(user.id)
                          }
                        >
                          Enable
                        </button>
                      )}

                    </td>

                  </tr>
                ))}

              </tbody>

            </table>

          </div>
        )}

      </div>

      {totalPages > 1 && (
        <div className="users-pagination">

          <button
            disabled={page === 0}
            onClick={() =>
              loadUsers(page - 1)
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
              loadUsers(page + 1)
            }
          >
            Next →
          </button>

        </div>
      )}

      {showModal && (
        <div className="user-modal-overlay">

          <div className="user-modal">

            <div className="modal-header">

              <div>
                <h2>Add New User</h2>
                <p>
                  Create an employee account
                </p>
              </div>

              <button
                className="modal-close"
                onClick={() =>
                  setShowModal(false)
                }
              >
                ×
              </button>

            </div>

            <form
              onSubmit={handleCreateUser}
              className="user-form"
            >

              <div className="form-group">
                <label>Full Name</label>

                <input
                  type="text"
                  name="fullName"
                  placeholder="Enter full name"
                  value={form.fullName}
                  onChange={handleFormChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Email</label>

                <input
                  type="email"
                  name="email"
                  placeholder="Enter email"
                  value={form.email}
                  onChange={handleFormChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Password</label>

                <input
                  type="password"
                  name="password"
                  placeholder="Enter temporary password"
                  value={form.password}
                  onChange={handleFormChange}
                  minLength={6}
                  required
                />
              </div>

              <div className="form-group">
                <label>Role</label>

                <select
                  name="role"
                  value={form.role}
                  onChange={handleFormChange}
                  required
                >
                  <option value="SALES_EXECUTIVE">
                    Sales Executive
                  </option>

                  <option value="INVENTORY_MANAGER">
                    Inventory Manager
                  </option>

                  <option value="SUPPLIER">
                    Supplier
                  </option>

                  <option value="ADMIN">
                    Administrator
                  </option>
                </select>
              </div>

              <div className="modal-actions">

                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() =>
                    setShowModal(false)
                  }
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-user-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Creating..."
                    : "Create User"}
                </button>

              </div>

            </form>

          </div>

        </div>
      )}

    </div>
  );
};

export default Users;