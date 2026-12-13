import api from "./api";

// Get all invoices
export const getInvoices = async (page = 0, size = 10) => {
  const response = await api.get("/api/invoices", {
    params: { page, size },
  });

  return response.data;
};

// Get invoice by ID
export const getInvoiceById = async (id) => {
  const response = await api.get(`/api/invoices/${id}`);

  return response.data;
};

// Get invoice by invoice number
export const getInvoiceByNumber = async (invoiceNumber) => {
  const response = await api.get(
    `/api/invoices/number/${invoiceNumber}`
  );

  return response.data;
};

// Get invoice by Sales Order
export const getInvoiceBySalesOrder = async (salesOrderId) => {
  const response = await api.get(
    `/api/invoices/sales-order/${salesOrderId}`
  );

  return response.data;
};

// Get invoices by status
export const getInvoicesByStatus = async (
  status,
  page = 0,
  size = 10
) => {
  const response = await api.get(
    `/api/invoices/status/${status}`,
    {
      params: { page, size },
    }
  );

  return response.data;
};

// Get invoices by customer
export const getInvoicesByCustomer = async (
  customerId,
  page = 0,
  size = 10
) => {
  const response = await api.get(
    `/api/invoices/customer/${customerId}`,
    {
      params: { page, size },
    }
  );

  return response.data;
};

// Get invoices by warehouse
export const getInvoicesByWarehouse = async (
  warehouseId,
  page = 0,
  size = 10
) => {
  const response = await api.get(
    `/api/invoices/warehouse/${warehouseId}`,
    {
      params: { page, size },
    }
  );

  return response.data;
};

// Create invoice from Sales Order
export const createInvoice = async (
  salesOrderId,
  tax = 0,
  discount = 0
) => {
  const response = await api.post(
    `/api/invoices/sales-order/${salesOrderId}`,
    {
      tax,
      discount,
    }
  );

  return response.data;
};

// Mark invoice as paid
export const markInvoiceAsPaid = async (id) => {
  const response = await api.patch(
    `/api/invoices/${id}/pay`
  );

  return response.data;
};

// Cancel invoice
export const cancelInvoice = async (id) => {
  const response = await api.patch(
    `/api/invoices/${id}/cancel`
  );

  return response.data;
};