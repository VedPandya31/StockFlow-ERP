import api from "./api";

export const getProducts = async (
  page = 0,
  size = 10,
  sortBy = "id",
  direction = "asc"
) => {
  const response = await api.get("/api/products", {
    params: {
      page,
      size,
      sortBy,
      direction,
    },
  });

  return response.data;
};

export const searchProducts = async (
  keyword,
  page = 0,
  size = 10
) => {
  const response = await api.get("/api/products/search", {
    params: {
      keyword,
      page,
      size,
    },
  });

  return response.data;
};

export const getProductById = async (id) => {
  const response = await api.get(`/api/products/${id}`);
  return response.data;
};

export const createProduct = async (productData) => {
  const response = await api.post(
    "/api/products",
    productData
  );

  return response.data;
};

export const updateProduct = async (id, productData) => {
  const response = await api.put(
    `/api/products/${id}`,
    productData
  );

  return response.data;
};

export const deactivateProduct = async (id) => {
  await api.patch(
    `/api/products/${id}/deactivate`
  );
};
export const activateProduct = async (id) => {
  await api.patch(`/api/products/${id}/activate`);
};