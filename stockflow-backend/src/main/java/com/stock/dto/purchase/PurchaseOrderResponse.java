package com.stock.dto.purchase;

import com.stock.entity.PurchaseOrderStatus;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class PurchaseOrderResponse {

    private Long id;

    private String orderNumber;

    private Long supplierId;

    private String supplierName;

    private Long warehouseId;

    private String warehouseName;

    private PurchaseOrderStatus status;

    private BigDecimal totalAmount;

    private String notes;

    private List<PurchaseOrderItemResponse> items;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}