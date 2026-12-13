import api from "./api";

// Stock In
export const stockIn = async (
  warehouseId,
  productId,
  quantity,
  reason = ""
) => {
  const response = await api.post(
    "/api/inventory/stock-in",
    null,
    {
      params: {
        warehouseId,
        productId,
        quantity,
        reason: reason || undefined,
      },
    }
  );

  return response.data;
};

// Stock Out
export const stockOut = async (
  warehouseId,
  productId,
  quantity,
  reason = ""
) => {
  const response = await api.post(
    "/api/inventory/stock-out",
    null,
    {
      params: {
        warehouseId,
        productId,
        quantity,
        reason: reason || undefined,
      },
    }
  );

  return response.data;
};

// Get specific inventory
export const getInventory = async (
  warehouseId,
  productId
) => {
  const response = await api.get("/api/inventory", {
    params: {
      warehouseId,
      productId,
    },
  });

  return response.data;
};

// Get inventory by warehouse
export const getWarehouseInventory = async (
  warehouseId,
  page = 0,
  size = 10
) => {
  const response = await api.get(
    `/api/inventory/warehouse/${warehouseId}`,
    {
      params: {
        page,
        size,
      },
    }
  );

  return response.data;
};

// Get inventory by product
export const getProductInventory = async (
  productId,
  page = 0,
  size = 10
) => {
  const response = await api.get(
    `/api/inventory/product/${productId}`,
    {
      params: {
        page,
        size,
      },
    }
  );

  return response.data;
};