package com.stock.dto.report;

import lombok.*;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RevenueReportResponse {

    private BigDecimal totalRevenue;

    private BigDecimal paidRevenue;

    private BigDecimal outstandingRevenue;
}