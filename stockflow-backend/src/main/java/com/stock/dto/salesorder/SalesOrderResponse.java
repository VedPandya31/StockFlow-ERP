package com.stock.dto.salesorder;

import com.stock.enums.SalesOrderStatus;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class SalesOrderResponse {

    private Long id;

    private String orderNumber;

    private Long customerId;

    private String customerName;

    private Long warehouseId;

    private String warehouseName;

    private SalesOrderStatus status;

    private BigDecimal totalAmount;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    private List<SalesOrderItemResponse> items;
}