package com.stock.mapper;

import com.stock.dto.invoice.InvoiceItemResponse;
import com.stock.dto.invoice.InvoiceResponse;
import com.stock.entity.Invoice;
import com.stock.entity.InvoiceItem;
import org.springframework.stereotype.Component;

import java.util.Collections;
import java.util.List;

@Component
public class InvoiceMapper {

    public InvoiceResponse toResponse(Invoice invoice) {

        if (invoice == null) {
            return null;
        }

        return InvoiceResponse.builder()
                .id(invoice.getId())
                .invoiceNumber(invoice.getInvoiceNumber())

                .salesOrderId(
                        invoice.getSalesOrder() != null
                                ? invoice.getSalesOrder().getId()
                                : null
                )

                .salesOrderNumber(
                        invoice.getSalesOrder() != null
                                ? invoice.getSalesOrder().getOrderNumber()
                                : null
                )

                .customerId(
                        invoice.getCustomer() != null
                                ? invoice.getCustomer().getId()
                                : null
                )

                .customerName(
                        invoice.getCustomer() != null
                                ? invoice.getCustomer().getFullName()
                                : null
                )

                .warehouseId(
                        invoice.getWarehouse() != null
                                ? invoice.getWarehouse().getId()
                                : null
                )

                .warehouseName(
                        invoice.getWarehouse() != null
                                ? invoice.getWarehouse().getWarehouseName()
                                : null
                )

                .status(invoice.getStatus())
                .subtotal(invoice.getSubtotal())
                .tax(invoice.getTax())
                .discount(invoice.getDiscount())
                .grandTotal(invoice.getGrandTotal())
                .issuedAt(invoice.getIssuedAt())
                .paidAt(invoice.getPaidAt())
                .cancelledAt(invoice.getCancelledAt())
                .createdAt(invoice.getCreatedAt())
                .updatedAt(invoice.getUpdatedAt())
                .items(toItemResponses(invoice.getItems()))
                .build();
    }

    private List<InvoiceItemResponse> toItemResponses(
            List<InvoiceItem> items) {

        if (items == null || items.isEmpty()) {
            return Collections.emptyList();
        }

        return items.stream()
                .map(this::toItemResponse)
                .toList();
    }

    private InvoiceItemResponse toItemResponse(
            InvoiceItem item) {

        return InvoiceItemResponse.builder()
                .id(item.getId())

                .productId(
                        item.getProduct() != null
                                ? item.getProduct().getId()
                                : null
                )

                .sku(
                        item.getProduct() != null
                                ? item.getProduct().getSku()
                                : null
                )

                .productName(
                        item.getProduct() != null
                                ? item.getProduct().getName()
                                : null
                )

                .quantity(item.getQuantity())
                .unitPrice(item.getUnitPrice())
                .subtotal(item.getSubtotal())
                .build();
    }
}