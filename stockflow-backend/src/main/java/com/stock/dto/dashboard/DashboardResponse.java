package com.stock.dto.dashboard;

import lombok.*;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DashboardResponse {

    // Master Data
    private long totalProducts;
    private long totalCustomers;
    private long totalSuppliers;
    private long totalWarehouses;

    // Sales
    private long totalSalesOrders;
    private long pendingSalesOrders;
    private long confirmedSalesOrders;
    private long completedSalesOrders;
    private long cancelledSalesOrders;

    // Invoices
    private long totalInvoices;
    private long issuedInvoices;
    private long paidInvoices;
    private long cancelledInvoices;

    // Purchase
    private long totalPurchaseOrders;
    private long pendingPurchaseOrders;

    // Inventory
    private long totalInventoryRecords;
    private long lowStockProducts;
    private long outOfStockProducts;

    // Revenue
    private BigDecimal totalRevenue;
    private BigDecimal paidRevenue;
}