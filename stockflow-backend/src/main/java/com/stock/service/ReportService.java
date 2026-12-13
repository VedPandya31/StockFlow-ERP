package com.stock.service;

import com.stock.dto.report.InventoryReportResponse;
import com.stock.dto.report.PurchaseReportResponse;
import com.stock.dto.report.RevenueReportResponse;
import com.stock.dto.report.SalesReportResponse;

import java.time.LocalDate;

public interface ReportService {

    SalesReportResponse getSalesReport(
            LocalDate fromDate,
            LocalDate toDate
    );

    InventoryReportResponse getInventoryReport();

    PurchaseReportResponse getPurchaseReport();

    RevenueReportResponse getRevenueReport();
}