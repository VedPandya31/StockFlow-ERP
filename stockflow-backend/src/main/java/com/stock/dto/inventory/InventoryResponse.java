package com.stock.dto.inventory;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class InventoryResponse {

    private Long id;

    private Long warehouseId;
    private String warehouseName;

    private Long productId;
    private String productName;
    private String sku;

    private Integer quantity;
    private Integer reservedQuantity;
    private Integer availableQuantity;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}