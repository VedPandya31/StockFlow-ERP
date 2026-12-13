package com.stock.dto.purchase;

import com.stock.entity.GoodsReceiptStatus;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class GoodsReceiptResponse {

    private Long id;

    private String receiptNumber;

    private Long purchaseOrderId;

    private String purchaseOrderNumber;

    private Long supplierId;

    private String supplierName;

    private Long warehouseId;

    private String warehouseName;

    private GoodsReceiptStatus status;

    private String notes;

    private LocalDateTime receivedAt;

    private List<GoodsReceiptItemResponse> items;
}