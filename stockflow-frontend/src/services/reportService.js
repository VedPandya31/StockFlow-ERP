import api from "./api";

// Sales Report
export const getSalesReport = async (fromDate, toDate) => {
  const response = await api.get("/api/reports/sales", {
    params: {
      fromDate,
      toDate,
    },
  });

  return response.data;
};

// Inventory Report
export const getInventoryReport = async () => {
  const response = await api.get("/api/reports/inventory");

  return response.data;
};

// Purchase Report
export const getPurchaseReport = async () => {
  const response = await api.get("/api/reports/purchase");

  return response.data;
};

// Revenue Report
export const getRevenueReport = async () => {
  const response = await api.get("/api/reports/revenue");

  return response.data;
};