package com.stock.dto.purchase;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.List;

@Data
public class GoodsReceiptRequest {

    @NotNull(message = "Purchase order ID is required")
    private Long purchaseOrderId;

    private String notes;

    @NotEmpty(message = "At least one item is required")
    @Valid
    private List<GoodsReceiptItemRequest> items;
}