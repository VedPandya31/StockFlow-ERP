package com.stock.dto.transfer;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class WarehouseTransferItemResponse {

    private Long id;

    private Long productId;

    private String productName;

    private Integer quantity;
}