package com.stock.dto.invoice;

import com.stock.enums.InvoiceStatus;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class InvoiceResponse {

    private Long id;

    private String invoiceNumber;

    private Long salesOrderId;

    private String salesOrderNumber;

    private Long customerId;

    private String customerName;

    private Long warehouseId;

    private String warehouseName;

    private InvoiceStatus status;

    private BigDecimal subtotal;

    private BigDecimal tax;

    private BigDecimal discount;

    private BigDecimal grandTotal;

    private LocalDateTime issuedAt;

    private LocalDateTime paidAt;

    private LocalDateTime cancelledAt;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    private List<InvoiceItemResponse> items;
}