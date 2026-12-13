import api from "./api";

export const getSuppliers = async (
  page = 0,
  size = 10,
  sortBy = "id",
  direction = "asc"
) => {
  const response = await api.get("/api/suppliers", {
    params: {
      page,
      size,
      sortBy,
      direction,
    },
  });

  return response.data;
};

export const searchSuppliers = async (
  keyword,
  page = 0,
  size = 10
) => {
  const response = await api.get("/api/suppliers/search", {
    params: {
      keyword,
      page,
      size,
    },
  });

  return response.data;
};

export const getSupplierById = async (id) => {
  const response = await api.get(
    `/api/suppliers/${id}`
  );

  return response.data;
};

export const createSupplier = async (supplierData) => {
  const response = await api.post(
    "/api/suppliers",
    supplierData
  );

  return response.data;
};

export const updateSupplier = async (
  id,
  supplierData
) => {
  const response = await api.put(
    `/api/suppliers/${id}`,
    supplierData
  );

  return response.data;
};

export const deactivateSupplier = async (id) => {
  await api.patch(
    `/api/suppliers/${id}/deactivate`
  );
};
export const activateSupplier = async (id) => {
  await api.patch(`/api/suppliers/${id}/activate`);
};