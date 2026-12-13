import api from "./api";

export const getSalesOrders = async (
  page = 0,
  size = 10
) => {
  const response = await api.get(
    "/api/sales-orders",
    {
      params: {
        page,
        size,
      },
    }
  );

  return response.data;
};

export const getSalesOrderById = async (id) => {
  const response = await api.get(
    `/api/sales-orders/${id}`
  );

  return response.data;
};

export const getSalesOrderByNumber = async (
  orderNumber
) => {
  const response = await api.get(
    `/api/sales-orders/number/${orderNumber}`
  );

  return response.data;
};

export const getSalesOrdersByStatus = async (
  status,
  page = 0,
  size = 10
) => {
  const response = await api.get(
    `/api/sales-orders/status/${status}`,
    {
      params: {
        page,
        size,
      },
    }
  );

  return response.data;
};

export const getSalesOrdersByCustomer = async (
  customerId,
  page = 0,
  size = 10
) => {
  const response = await api.get(
    `/api/sales-orders/customer/${customerId}`,
    {
      params: {
        page,
        size,
      },
    }
  );

  return response.data;
};

export const getSalesOrdersByWarehouse = async (
  warehouseId,
  page = 0,
  size = 10
) => {
  const response = await api.get(
    `/api/sales-orders/warehouse/${warehouseId}`,
    {
      params: {
        page,
        size,
      },
    }
  );

  return response.data;
};

export const createSalesOrder = async (
  salesOrderData
) => {
  const response = await api.post(
    "/api/sales-orders",
    salesOrderData
  );

  return response.data;
};

export const confirmSalesOrder = async (id) => {
  const response = await api.patch(
    `/api/sales-orders/${id}/confirm`
  );

  return response.data;
};

export const cancelSalesOrder = async (id) => {
  const response = await api.patch(
    `/api/sales-orders/${id}/cancel`
  );

  return response.data;
};

export const completeSalesOrder = async (id) => {
  const response = await api.patch(
    `/api/sales-orders/${id}/complete`
  );

  return response.data;
};