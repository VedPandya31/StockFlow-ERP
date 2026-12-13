package com.stock.dto.purchase;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class GoodsReceiptItemRequest {

    @NotNull(message = "Product ID is required")
    private Long productId;

    @NotNull(message = "Received quantity is required")
    @Min(value = 1, message = "Received quantity must be greater than 0")
    private Integer quantity;
}