import api from "./api";

export const getStockMovements = async () => {
  const response = await api.get("/api/stock-movements");
  return response.data;
};

export const getStockMovementById = async (id) => {
  const response = await api.get(
    `/api/stock-movements/${id}`
  );

  return response.data;
};