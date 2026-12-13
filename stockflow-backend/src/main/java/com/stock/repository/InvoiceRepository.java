package com.stock.repository;

import com.stock.entity.Invoice;
import com.stock.enums.InvoiceStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface InvoiceRepository extends JpaRepository<Invoice, Long> {

    // =========================================================
    // FIND BY INVOICE NUMBER
    // =========================================================

    Optional<Invoice> findByInvoiceNumber(String invoiceNumber);


    // =========================================================
    // CHECK DUPLICATE INVOICE NUMBER
    // =========================================================

    boolean existsByInvoiceNumber(String invoiceNumber);


    // =========================================================
    // FIND BY SALES ORDER
    // =========================================================

    Optional<Invoice> findBySalesOrderId(Long salesOrderId);


    // =========================================================
    // CHECK INVOICE FOR SALES ORDER
    // =========================================================

    boolean existsBySalesOrderId(Long salesOrderId);


    // =========================================================
    // FIND INVOICES BY STATUS
    // =========================================================

    Page<Invoice> findByStatus(
            InvoiceStatus status,
            Pageable pageable
    );


    // =========================================================
    // COUNT INVOICES BY STATUS
    // =========================================================

    long countByStatus(InvoiceStatus status);


    // =========================================================
    // FIND INVOICES BY CUSTOMER
    // =========================================================

    Page<Invoice> findByCustomerId(
            Long customerId,
            Pageable pageable
    );


    // =========================================================
    // FIND INVOICES BY WAREHOUSE
    // =========================================================

    Page<Invoice> findByWarehouseId(
            Long warehouseId,
            Pageable pageable
    );


    // =========================================================
    // TOTAL REVENUE
    // Excludes cancelled invoices
    // =========================================================

    @Query("""
            SELECT COALESCE(SUM(i.grandTotal), 0)
            FROM Invoice i
            WHERE i.status <> :cancelledStatus
            """)
    BigDecimal getTotalRevenue(
            @Param("cancelledStatus") InvoiceStatus cancelledStatus
    );


    // =========================================================
    // PAID REVENUE
    // =========================================================

    @Query("""
            SELECT COALESCE(SUM(i.grandTotal), 0)
            FROM Invoice i
            WHERE i.status = :paidStatus
            """)
    BigDecimal getPaidRevenue(
            @Param("paidStatus") InvoiceStatus paidStatus
    );


    // =========================================================
    // FIND INVOICES BETWEEN TWO DATES
    // Used by Sales Reports
    // =========================================================

    List<Invoice> findByIssuedAtBetween(
            LocalDateTime start,
            LocalDateTime end
    );
}