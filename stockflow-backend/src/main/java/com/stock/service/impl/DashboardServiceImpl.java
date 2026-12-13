package com.stock.service.impl;

import com.stock.dto.dashboard.DashboardResponse;
import com.stock.entity.Inventory;
import com.stock.enums.InvoiceStatus;
import com.stock.enums.SalesOrderStatus;
import com.stock.repository.CustomerRepository;
import com.stock.repository.InventoryRepository;
import com.stock.repository.InvoiceRepository;
import com.stock.repository.ProductRepository;
import com.stock.repository.PurchaseOrderRepository;
import com.stock.repository.SalesOrderRepository;
import com.stock.repository.SupplierRepository;
import com.stock.repository.WarehouseRepository;
import com.stock.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

@Service
@RequiredArgsConstructor
public class DashboardServiceImpl implements DashboardService {

    private static final int LOW_STOCK_THRESHOLD = 10;

    private final ProductRepository productRepository;
    private final CustomerRepository customerRepository;
    private final SupplierRepository supplierRepository;
    private final WarehouseRepository warehouseRepository;

    private final SalesOrderRepository salesOrderRepository;
    private final PurchaseOrderRepository purchaseOrderRepository;
    private final InvoiceRepository invoiceRepository;
    private final InventoryRepository inventoryRepository;

    @Override
    @Transactional(readOnly = true)
    public DashboardResponse getDashboard() {

        // =========================================================
        // MASTER DATA
        // =========================================================

        long totalProducts = productRepository.count();

        long totalCustomers = customerRepository.count();

        long totalSuppliers = supplierRepository.count();

        long totalWarehouses = warehouseRepository.count();


        // =========================================================
        // SALES ORDERS
        // =========================================================

        long totalSalesOrders =
                salesOrderRepository.count();

        long pendingSalesOrders =
                salesOrderRepository.countByStatus(
                        SalesOrderStatus.PENDING
                );

        long confirmedSalesOrders =
                salesOrderRepository.countByStatus(
                        SalesOrderStatus.CONFIRMED
                );

        long completedSalesOrders =
                salesOrderRepository.countByStatus(
                        SalesOrderStatus.COMPLETED
                );

        long cancelledSalesOrders =
                salesOrderRepository.countByStatus(
                        SalesOrderStatus.CANCELLED
                );


        // =========================================================
        // INVOICES
        // =========================================================

        long totalInvoices =
                invoiceRepository.count();

        long issuedInvoices =
                invoiceRepository.countByStatus(
                        InvoiceStatus.ISSUED
                );

        long paidInvoices =
                invoiceRepository.countByStatus(
                        InvoiceStatus.PAID
                );

        long cancelledInvoices =
                invoiceRepository.countByStatus(
                        InvoiceStatus.CANCELLED
                );


        // =========================================================
        // REVENUE
        // =========================================================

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


        // =========================================================
        // PURCHASE ORDERS
        // =========================================================

        long totalPurchaseOrders =
                purchaseOrderRepository.count();

        /*
         * Purchase Order status-specific dashboard
         * statistics will be added after the exact status
         * model of the existing Purchase Order module is finalized.
         */
        long pendingPurchaseOrders = 0;


        // =========================================================
        // INVENTORY
        // =========================================================

        long totalInventoryRecords =
                inventoryRepository.count();

        long lowStockProducts = 0;

        long outOfStockProducts = 0;

        for (Inventory inventory : inventoryRepository.findAll()) {

            Integer quantity = inventory.getQuantity();

            if (quantity == null || quantity <= 0) {

                outOfStockProducts++;

            } else if (quantity <= LOW_STOCK_THRESHOLD) {

                lowStockProducts++;
            }
        }


        // =========================================================
        // BUILD RESPONSE
        // =========================================================

        return DashboardResponse.builder()

                // Master Data
                .totalProducts(totalProducts)
                .totalCustomers(totalCustomers)
                .totalSuppliers(totalSuppliers)
                .totalWarehouses(totalWarehouses)

                // Sales Orders
                .totalSalesOrders(totalSalesOrders)
                .pendingSalesOrders(pendingSalesOrders)
                .confirmedSalesOrders(confirmedSalesOrders)
                .completedSalesOrders(completedSalesOrders)
                .cancelledSalesOrders(cancelledSalesOrders)

                // Invoices
                .totalInvoices(totalInvoices)
                .issuedInvoices(issuedInvoices)
                .paidInvoices(paidInvoices)
                .cancelledInvoices(cancelledInvoices)

                // Purchase Orders
                .totalPurchaseOrders(totalPurchaseOrders)
                .pendingPurchaseOrders(pendingPurchaseOrders)

                // Inventory
                .totalInventoryRecords(totalInventoryRecords)
                .lowStockProducts(lowStockProducts)
                .outOfStockProducts(outOfStockProducts)

                // Revenue
                .totalRevenue(totalRevenue)
                .paidRevenue(paidRevenue)

                .build();
    }
}