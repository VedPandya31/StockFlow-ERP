import api from "./api";

export const getCustomers = async (
  page = 0,
  size = 10,
  sortBy = "fullName",
  direction = "asc"
) => {
  const response = await api.get("/api/customers", {
    params: {
      page,
      size,
      sortBy,
      direction,
    },
  });

  return response.data;
};

export const searchCustomers = async (
  keyword,
  page = 0,
  size = 10
) => {
  const response = await api.get("/api/customers/search", {
    params: {
      keyword,
      page,
      size,
    },
  });

  return response.data;
};

export const getCustomerById = async (id) => {
  const response = await api.get(
    `/api/customers/${id}`
  );

  return response.data;
};

export const createCustomer = async (customerData) => {
  const response = await api.post(
    "/api/customers",
    customerData
  );

  return response.data;
};

export const updateCustomer = async (
  id,
  customerData
) => {
  const response = await api.put(
    `/api/customers/${id}`,
    customerData
  );

  return response.data;
};

export const deactivateCustomer = async (id) => {
  const response = await api.patch(
    `/api/customers/${id}/deactivate`
  );

  return response.data;
};
export const activateCustomer = async (id) => {
  await api.patch(`/api/customers/${id}/activate`);
};