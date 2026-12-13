import api from "./api";

export const getWarehouses = async (
  page = 0,
  size = 10,
  sortBy = "id",
  direction = "asc"
) => {
  const response = await api.get("/api/warehouses", {
    params: {
      page,
      size,
      sortBy,
      direction,
    },
  });

  return response.data;
};

export const searchWarehouses = async (
  keyword,
  page = 0,
  size = 10
) => {
  const response = await api.get("/api/warehouses/search", {
    params: {
      keyword,
      page,
      size,
    },
  });

  return response.data;
};

export const getWarehouseById = async (id) => {
  const response = await api.get(
    `/api/warehouses/${id}`
  );

  return response.data;
};

export const createWarehouse = async (warehouseData) => {
  const response = await api.post(
    "/api/warehouses",
    warehouseData
  );

  return response.data;
};

export const updateWarehouse = async (
  id,
  warehouseData
) => {
  const response = await api.put(
    `/api/warehouses/${id}`,
    warehouseData
  );

  return response.data;
};

export const deactivateWarehouse = async (id) => {
  await api.patch(
    `/api/warehouses/${id}/deactivate`
  );
};

export const activateWarehouse = async (id) => {
  await api.patch(
    `/api/warehouses/${id}/activate`
  );
};