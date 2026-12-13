import { useEffect, useState } from "react";

import {
  getProducts,
  searchProducts,
  createProduct,
  updateProduct,
  deactivateProduct,
  activateProduct,
} from "../services/productService";

import "./Products.css";

const Products = () => {
  const [products, setProducts] = useState([]);

  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);

  // null = Add Product
  // product object = Edit Product
  const [editingProduct, setEditingProduct] = useState(null);

  const [formData, setFormData] = useState({
    sku: "",
    name: "",
    description: "",
    price: "",
    costPrice: "",
    quantity: "",
    category: "",
    brand: "",
  });

  // ==============================
  // LOAD PRODUCTS
  // ==============================

  const loadProducts = async (
    selectedPage = page,
    selectedSearch = search
  ) => {
    try {
      setLoading(true);
      setError("");

      const data = selectedSearch.trim()
        ? await searchProducts(
            selectedSearch,
            selectedPage,
            10
          )
        : await getProducts(
            selectedPage,
            10,
            "id",
            "asc"
          );

      setProducts(data.content || []);
      setTotalPages(data.totalPages || 0);

    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
          "Products load thai shakya nahi."
      );

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, [page]);

  // ==============================
  // SEARCH
  // ==============================

  const handleSearch = async (e) => {
    e.preventDefault();

    setPage(0);

    await loadProducts(0, search);
  };

  // ==============================
  // FORM INPUT
  // ==============================

  const handleInputChange = (e) => {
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
    setFormData({
      sku: "",
      name: "",
      description: "",
      price: "",
      costPrice: "",
      quantity: "",
      category: "",
      brand: "",
    });

    setEditingProduct(null);
  };

  // ==============================
  // OPEN ADD FORM
  // ==============================

  const handleAddProduct = () => {
    resetForm();

    setError("");
    setShowForm(true);
  };

  // ==============================
  // OPEN EDIT FORM
  // ==============================

  const handleEditProduct = (product) => {
    setError("");

    setEditingProduct(product);

    setFormData({
      sku: product.sku || "",

      name: product.name || "",

      description: product.description || "",

      price: product.price ?? "",

      costPrice: product.costPrice ?? "",

      quantity: product.quantity ?? "",

      category:
        product.categoryName ||
        product.category?.name ||
        product.category ||
        "",

      brand:
        product.brandName ||
        product.brand?.name ||
        product.brand ||
        "",
    });

    setShowForm(true);
  };

  // ==============================
  // SAVE / UPDATE PRODUCT
  // ==============================

  const handleSaveProduct = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      const productData = {
        sku: formData.sku.trim(),

        name: formData.name.trim(),

        description: formData.description.trim(),

        price: Number(formData.price),

        costPrice: Number(formData.costPrice),

        quantity: Number(formData.quantity),

        category: formData.category.trim(),

        brand: formData.brand.trim(),
      };

      // EDIT
      if (editingProduct) {
        await updateProduct(
          editingProduct.id,
          productData
        );
      }

      // ADD
      else {
        await createProduct(productData);
      }

      // Close form
      setShowForm(false);

      // Reset form
      resetForm();

      // Reload first page
      setPage(0);

      await loadProducts(0, search);

    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
          `Product ${
            editingProduct
              ? "update"
              : "create"
          } thai shakyo nahi.`
      );

    } finally {
      setSaving(false);
    }
  };

  // ==============================
  // CLOSE FORM
  // ==============================

  const handleCloseForm = () => {
    if (saving) return;

    setShowForm(false);

    resetForm();

    setError("");
  };

  // ==============================
  // DEACTIVATE PRODUCT
  // ==============================

  const handleDeactivate = async (id) => {
    const confirmed = window.confirm(
      "Aa product deactivate karvo chhe?"
    );

    if (!confirmed) return;

    try {
      setError("");

      await deactivateProduct(id);

      await loadProducts();

    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
          "Product deactivate thai shakyo nahi."
      );
    }
  };

  // ==============================
  // ACTIVATE PRODUCT
  // ==============================

  const handleActivate = async (id) => {
    const confirmed = window.confirm(
      "Aa product activate karvo chhe?"
    );

    if (!confirmed) return;

    try {
      setError("");

      await activateProduct(id);

      await loadProducts();

    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
          "Product activate thai shakyo nahi."
      );
    }
  };

  // ==============================
  // UI
  // ==============================

  return (
    <div className="products-page">

      {/* ==========================
          HEADER
      =========================== */}

      <div className="products-header">

        <div>
          <h1>Products</h1>

          <p>
            Manage your inventory products
          </p>
        </div>

        <button
          className="add-product-btn"
          onClick={handleAddProduct}
        >
          + Add Product
        </button>

      </div>

      {/* ==========================
          ADD / EDIT FORM
      =========================== */}

      {showForm && (
        <div className="product-form-card">

          <div className="product-form-header">

            <div>

              <h2>
                {editingProduct
                  ? "Edit Product"
                  : "Add New Product"}
              </h2>

              <p>
                {editingProduct
                  ? "Update product information"
                  : "Enter product information"}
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

          <form onSubmit={handleSaveProduct}>

            <div className="product-form-grid">

              {/* SKU */}

              <div className="product-form-group">

                <label>
                  SKU *
                </label>

                <input
                  type="text"
                  name="sku"
                  placeholder="Enter SKU"
                  value={formData.sku}
                  onChange={handleInputChange}
                  required
                />

              </div>

              {/* PRODUCT NAME */}

              <div className="product-form-group">

                <label>
                  Product Name *
                </label>

                <input
                  type="text"
                  name="name"
                  placeholder="Enter product name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                />

              </div>

              {/* SELLING PRICE */}

              <div className="product-form-group">

                <label>
                  Selling Price *
                </label>

                <input
                  type="number"
                  name="price"
                  placeholder="Enter selling price"
                  min="0"
                  step="0.01"
                  value={formData.price}
                  onChange={handleInputChange}
                  required
                />

              </div>

              {/* COST PRICE */}

              <div className="product-form-group">

                <label>
                  Cost Price *
                </label>

                <input
                  type="number"
                  name="costPrice"
                  placeholder="Enter cost price"
                  min="0"
                  step="0.01"
                  value={formData.costPrice}
                  onChange={handleInputChange}
                  required
                />

              </div>

              {/* QUANTITY */}

              <div className="product-form-group">

                <label>
                  Quantity *
                </label>

                <input
                  type="number"
                  name="quantity"
                  placeholder="Enter quantity"
                  min="0"
                  value={formData.quantity}
                  onChange={handleInputChange}
                  required
                />

              </div>

              {/* CATEGORY */}

              <div className="product-form-group">

                <label>
                  Category *
                </label>

                <input
                  type="text"
                  name="category"
                  placeholder="Enter category"
                  value={formData.category}
                  onChange={handleInputChange}
                  required
                />

              </div>

              {/* BRAND */}

              <div className="product-form-group">

                <label>
                  Brand *
                </label>

                <input
                  type="text"
                  name="brand"
                  placeholder="Enter brand"
                  value={formData.brand}
                  onChange={handleInputChange}
                  required
                />

              </div>

              {/* DESCRIPTION */}

              <div className="product-form-group full-width">

                <label>
                  Description
                </label>

                <textarea
                  name="description"
                  placeholder="Enter product description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows="4"
                />

              </div>

            </div>

            {/* FORM ACTIONS */}

            <div className="product-form-actions">

              <button
                type="button"
                className="cancel-product-btn"
                onClick={handleCloseForm}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="save-product-btn"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : editingProduct
                  ? "Update Product"
                  : "Save Product"}
              </button>

            </div>

          </form>

        </div>
      )}

      {/* ==========================
          SEARCH
      =========================== */}

      <div className="products-toolbar">

        <form
          className="product-search"
          onSubmit={handleSearch}
        >

          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
          />

          <button type="submit">
            Search
          </button>

        </form>

      </div>

      {/* ==========================
          ERROR
      =========================== */}

      {error && (
        <div className="products-error">
          {error}
        </div>
      )}

      {/* ==========================
          PRODUCTS
      =========================== */}

      {loading ? (

        <div className="products-loading">
          Loading products...
        </div>

      ) : (

        <>

          <div className="products-table-container">

            <table className="products-table">

              <thead>

                <tr>

                  <th>ID</th>

                  <th>Product</th>

                  <th>SKU</th>

                  <th>Price</th>

                  <th>Category</th>

                  <th>Brand</th>

                  <th>Status</th>

                  <th>Action</th>

                </tr>

              </thead>

              <tbody>

                {products.length === 0 ? (

                  <tr>

                    <td
                      colSpan="8"
                      className="no-products"
                    >
                      No products found
                    </td>

                  </tr>

                ) : (

                  products.map((product) => (

                    <tr key={product.id}>

                      <td>
                        #{product.id}
                      </td>

                      <td>

                        <div className="product-name">
                          {product.name || "-"}
                        </div>

                      </td>

                      <td>
                        {product.sku || "-"}
                      </td>

                      <td>
                        ₹
                        {Number(
                          product.price || 0
                        ).toLocaleString("en-IN")}
                      </td>

                      <td>
                        {product.categoryName ||
                          product.category?.name ||
                          product.category ||
                          "-"}
                      </td>

                      <td>
                        {product.brandName ||
                          product.brand?.name ||
                          product.brand ||
                          "-"}
                      </td>

                      <td>

                        <span
                          className={
                            product.active === false
                              ? "status inactive"
                              : "status active"
                          }
                        >
                          {product.active === false
                            ? "Inactive"
                            : "Active"}
                        </span>

                      </td>

                      <td>

                        <div className="product-actions">

                          {/* EDIT */}

                          <button
                            type="button"
                            className="edit-btn"
                            onClick={() =>
                              handleEditProduct(product)
                            }
                          >
                            Edit
                          </button>

                          {/* ACTIVE / INACTIVE ACTION */}

                          {product.active !== false ? (

                            <button
                              type="button"
                              className="deactivate-btn"
                              onClick={() =>
                                handleDeactivate(
                                  product.id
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
                                  product.id
                                )
                              }
                            >
                              Activate
                            </button>

                          )}

                        </div>

                      </td>

                    </tr>

                  ))

                )}

              </tbody>

            </table>

          </div>

          {/* ==========================
              PAGINATION
          =========================== */}

          {totalPages > 1 && (

            <div className="pagination">

              <button
                disabled={page === 0}
                onClick={() =>
                  setPage(
                    (prev) => prev - 1
                  )
                }
              >
                ← Previous
              </button>

              <span>
                Page {page + 1} of{" "}
                {totalPages}
              </span>

              <button
                disabled={
                  page >= totalPages - 1
                }
                onClick={() =>
                  setPage(
                    (prev) => prev + 1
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
  );
};

export default Products;