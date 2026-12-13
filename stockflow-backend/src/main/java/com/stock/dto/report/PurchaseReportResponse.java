package com.stock.dto.report;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PurchaseReportResponse {

    private long totalPurchaseOrders;
}