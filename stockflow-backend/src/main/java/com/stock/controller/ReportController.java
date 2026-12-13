package com.stock.controller;

import com.stock.dto.report.InventoryReportResponse;
import com.stock.dto.report.PurchaseReportResponse;
import com.stock.dto.report.RevenueReportResponse;
import com.stock.dto.report.SalesReportResponse;
import com.stock.service.ReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/reports")
@RequiredArgsConstructor
public class ReportController {

    private final ReportService reportService;


    // =========================================================
    // SALES REPORT
    // =========================================================

    @GetMapping("/sales")
    public ResponseEntity<SalesReportResponse> getSalesReport(

            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate fromDate,

            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate toDate) {

        return ResponseEntity.ok(
                reportService.getSalesReport(
                        fromDate,
                        toDate
                )
        );
    }


    // =========================================================
    // INVENTORY REPORT
    // =========================================================

    @GetMapping("/inventory")
    public ResponseEntity<InventoryReportResponse> getInventoryReport() {

        return ResponseEntity.ok(
                reportService.getInventoryReport()
        );
    }


    // =========================================================
    // PURCHASE REPORT
    // =========================================================

    @GetMapping("/purchase")
    public ResponseEntity<PurchaseReportResponse> getPurchaseReport() {

        return ResponseEntity.ok(
                reportService.getPurchaseReport()
        );
    }


    // =========================================================
    // REVENUE REPORT
    // =========================================================

    @GetMapping("/revenue")
    public ResponseEntity<RevenueReportResponse> getRevenueReport() {

        return ResponseEntity.ok(
                reportService.getRevenueReport()
        );
    }
}