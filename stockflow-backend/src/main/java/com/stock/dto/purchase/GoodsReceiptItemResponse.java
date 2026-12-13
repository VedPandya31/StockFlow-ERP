package com.stock.dto.purchase;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class GoodsReceiptItemResponse {

    private Long id;

    private Long productId;

    private String productName;

    private String sku;

    private Integer quantity;
}