import api from "./api";

export const getPurchaseOrders = async (page = 0, size = 10) => {
  const response = await api.get("/api/purchase-orders", {
    params: {
      page,
      size,
    },
  });

  return response.data;
};

export const getPurchaseOrderById = async (id) => {
  const response = await api.get(`/api/purchase-orders/${id}`);
  return response.data;
};

export const getPurchaseOrdersByStatus = async (
  status,
  page = 0,
  size = 10
) => {
  const response = await api.get(
    `/api/purchase-orders/status/${status}`,
    {
      params: {
        page,
        size,
      },
    }
  );

  return response.data;
};

export const createPurchaseOrder = async (purchaseOrderData) => {
  const response = await api.post(
    "/api/purchase-orders",
    purchaseOrderData
  );

  return response.data;
};

export const approvePurchaseOrder = async (id) => {
  const response = await api.patch(
    `/api/purchase-orders/${id}/approve`
  );

  return response.data;
};

export const cancelPurchaseOrder = async (id) => {
  const response = await api.patch(
    `/api/purchase-orders/${id}/cancel`
  );

  return response.data;
};

export const getMyPurchaseOrders = async (
  page = 0,
  size = 10
) => {
  const response = await api.get(
    "/api/purchase-orders/supplier/my-orders",
    {
      params: {
        page,
        size,
      },
    }
  );

  return response.data;
};