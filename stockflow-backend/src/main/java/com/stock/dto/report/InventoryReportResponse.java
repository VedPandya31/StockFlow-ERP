package com.stock.dto.report;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class InventoryReportResponse {

    private long totalInventoryRecords;

    private long totalStockQuantity;

    private long lowStockRecords;

    private long outOfStockRecords;
}