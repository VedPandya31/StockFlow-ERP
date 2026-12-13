package com.stock.service.impl;

import com.stock.dto.report.InventoryReportResponse;
import com.stock.dto.report.PurchaseReportResponse;
import com.stock.dto.report.RevenueReportResponse;
import com.stock.dto.report.SalesReportResponse;
import com.stock.entity.Inventory;
import com.stock.entity.Invoice;
import com.stock.enums.InvoiceStatus;
import com.stock.exception.BadRequestException;
import com.stock.repository.InventoryRepository;
import com.stock.repository.InvoiceRepository;
import com.stock.repository.PurchaseOrderRepository;
import com.stock.service.ReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ReportServiceImpl implements ReportService {

    private static final int LOW_STOCK_THRESHOLD = 10;

    private final InvoiceRepository invoiceRepository;
    private final InventoryRepository inventoryRepository;
    private final PurchaseOrderRepository purchaseOrderRepository;


    // =========================================================
    // SALES REPORT
    // =========================================================

    @Override
    @Transactional(readOnly = true)
    public SalesReportResponse getSalesReport(
            LocalDate fromDate,
            LocalDate toDate) {

        if (fromDate == null || toDate == null) {
            throw new BadRequestException(
                    "From date and to date are required"
            );
        }

        if (fromDate.isAfter(toDate)) {
            throw new BadRequestException(
                    "From date cannot be after to date"
            );
        }

        LocalDateTime startDateTime =
                fromDate.atStartOfDay();

        LocalDateTime endDateTime =
                toDate.atTime(LocalTime.MAX);

        List<Invoice> invoices =
                invoiceRepository.findByIssuedAtBetween(
                        startDateTime,
                        endDateTime
                );

        long totalInvoices = invoices.size();

        long paidInvoices = invoices.stream()
                .filter(invoice ->
                        invoice.getStatus() == InvoiceStatus.PAID
                )
                .count();

        long cancelledInvoices = invoices.stream()
                .filter(invoice ->
                        invoice.getStatus() == InvoiceStatus.CANCELLED
                )
                .count();

        BigDecimal totalSales = invoices.stream()
                .filter(invoice ->
                        invoice.getStatus() != InvoiceStatus.CANCELLED
                )
                .map(Invoice::getGrandTotal)
                .reduce(
                        BigDecimal.ZERO,
                        BigDecimal::add
                );

        BigDecimal paidSales = invoices.stream()
                .filter(invoice ->
                        invoice.getStatus() == InvoiceStatus.PAID
                )
                .map(Invoice::getGrandTotal)
                .reduce(
                        BigDecimal.ZERO,
                        BigDecimal::add
                );

        BigDecimal outstandingSales =
                totalSales.subtract(paidSales);

        BigDecimal averageInvoiceValue;

        if (totalInvoices == 0) {

            averageInvoiceValue = BigDecimal.ZERO;

        } else {

            averageInvoiceValue =
                    totalSales.divide(
                            BigDecimal.valueOf(totalInvoices),
                            2,
                            RoundingMode.HALF_UP
                    );
        }

        return SalesReportResponse.builder()
                .fromDate(fromDate)
                .toDate(toDate)
                .totalInvoices(totalInvoices)
                .paidInvoices(paidInvoices)
                .cancelledInvoices(cancelledInvoices)
                .totalSales(totalSales)
                .paidSales(paidSales)
                .outstandingSales(outstandingSales)
                .averageInvoiceValue(averageInvoiceValue)
                .build();
    }


    // =========================================================
    // INVENTORY REPORT
    // =========================================================

    @Override
    @Transactional(readOnly = true)
    public InventoryReportResponse getInventoryReport() {

        List<Inventory> inventories =
                inventoryRepository.findAll();

        long totalInventoryRecords =
                inventories.size();

        long totalStockQuantity = inventories.stream()
                .map(Inventory::getQuantity)
                .filter(quantity -> quantity != null)
                .mapToLong(Integer::longValue)
                .sum();

        long lowStockRecords = inventories.stream()
                .filter(inventory -> {

                    Integer quantity =
                            inventory.getQuantity();

                    return quantity != null
                            && quantity > 0
                            && quantity <= LOW_STOCK_THRESHOLD;
                })
                .count();

        long outOfStockRecords = inventories.stream()
                .filter(inventory -> {

                    Integer quantity =
                            inventory.getQuantity();

                    return quantity == null
                            || quantity <= 0;
                })
                .count();

        return InventoryReportResponse.builder()
                .totalInventoryRecords(totalInventoryRecords)
                .totalStockQuantity(totalStockQuantity)
                .lowStockRecords(lowStockRecords)
                .outOfStockRecords(outOfStockRecords)
                .build();
    }


    // =========================================================
    // PURCHASE REPORT
    // =========================================================

    @Override
    @Transactional(readOnly = true)
    public PurchaseReportResponse getPurchaseReport() {

        long totalPurchaseOrders =
                purchaseOrderRepository.count();

        return PurchaseReportResponse.builder()
                .totalPurchaseOrders(totalPurchaseOrders)
                .build();
    }


    // =========================================================
    // REVENUE REPORT
    // =========================================================

    @Override
    @Transactional(readOnly = true)
    public RevenueReportResponse getRevenueReport() {

        BigDecimal totalRevenue =
                invoiceRepository.getTotalRevenue(
                        InvoiceStatus.CANCELLED
                );

        BigDecimal paidRevenue =
                invoiceRepository.getPaidRevenue(
                        InvoiceStatus.PAID
                );

        if (totalRevenue == null) {
            totalRevenue = BigDecimal.ZERO;
        }

        if (paidRevenue == null) {
            paidRevenue = BigDecimal.ZERO;
        }

        BigDecimal outstandingRevenue =
                totalRevenue.subtract(paidRevenue);

        return RevenueReportResponse.builder()
                .totalRevenue(totalRevenue)
                .paidRevenue(paidRevenue)
                .outstandingRevenue(outstandingRevenue)
                .build();
    }
}