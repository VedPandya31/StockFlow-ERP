package com.stock.dto.report;

import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SalesReportResponse {

    private LocalDate fromDate;

    private LocalDate toDate;

    private long totalInvoices;

    private long paidInvoices;

    private long cancelledInvoices;

    private BigDecimal totalSales;

    private BigDecimal paidSales;

    private BigDecimal outstandingSales;

    private BigDecimal averageInvoiceValue;
}