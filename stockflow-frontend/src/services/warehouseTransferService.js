import api from "./api";

// Create Warehouse Transfer
export const createTransfer = async (transferData) => {
  const response = await api.post(
    "/api/warehouse-transfers",
    transferData
  );

  return response.data;
};

// Get All Transfers
export const getTransfers = async (
  page = 0,
  size = 10
) => {
  const response = await api.get(
    "/api/warehouse-transfers",
    {
      params: {
        page,
        size,
      },
    }
  );

  return response.data;
};

// Get Transfers By Status
export const getTransfersByStatus = async (
  status,
  page = 0,
  size = 10
) => {
  const response = await api.get(
    `/api/warehouse-transfers/status/${status}`,
    {
      params: {
        page,
        size,
      },
    }
  );

  return response.data;
};

// Get Transfer By ID
export const getTransferById = async (id) => {
  const response = await api.get(
    `/api/warehouse-transfers/${id}`
  );

  return response.data;
};

// Approve Transfer
export const approveTransfer = async (id) => {
  const response = await api.patch(
    `/api/warehouse-transfers/${id}/approve`
  );

  return response.data;
};

// Reject Transfer
export const rejectTransfer = async (id) => {
  const response = await api.patch(
    `/api/warehouse-transfers/${id}/reject`
  );

  return response.data;
};

// Complete Transfer
export const completeTransfer = async (id) => {
  const response = await api.patch(
    `/api/warehouse-transfers/${id}/complete`
  );

  return response.data;
};

// Cancel Transfer
export const cancelTransfer = async (id) => {
  const response = await api.patch(
    `/api/warehouse-transfers/${id}/cancel`
  );

  return response.data;
};