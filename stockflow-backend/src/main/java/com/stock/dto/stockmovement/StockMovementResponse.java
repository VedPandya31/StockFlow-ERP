package com.stock.dto.stockmovement;

import com.stock.enums.MovementType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StockMovementResponse {

    private Long id;

    private Long inventoryId;

    private Long warehouseId;
    private String warehouseName;

    private Long productId;
    private String productName;
    private String sku;

    private MovementType movementType;

    private Integer quantity;

    private Integer oldQuantity;

    private Integer newQuantity;

    private String reason;

    private String performedBy;

    private LocalDateTime createdAt;
}