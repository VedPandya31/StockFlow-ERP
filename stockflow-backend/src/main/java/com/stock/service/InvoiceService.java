package com.stock.service;

import com.stock.dto.invoice.InvoiceRequest;
import com.stock.dto.invoice.InvoiceResponse;
import com.stock.enums.InvoiceStatus;
import org.springframework.data.domain.Page;

public interface InvoiceService {

    InvoiceResponse createInvoice(
            Long salesOrderId,
            InvoiceRequest request,
            String createdBy
    );

    InvoiceResponse getInvoiceById(Long id);

    InvoiceResponse getInvoiceByNumber(String invoiceNumber);

    InvoiceResponse getInvoiceBySalesOrder(Long salesOrderId);

    Page<InvoiceResponse> getAllInvoices(int page, int size);

    Page<InvoiceResponse> getInvoicesByStatus(
            InvoiceStatus status,
            int page,
            int size
    );

    Page<InvoiceResponse> getInvoicesByCustomer(
            Long customerId,
            int page,
            int size
    );

    Page<InvoiceResponse> getInvoicesByWarehouse(
            Long warehouseId,
            int page,
            int size
    );

    InvoiceResponse markAsPaid(Long id);

    InvoiceResponse cancelInvoice(Long id);
}