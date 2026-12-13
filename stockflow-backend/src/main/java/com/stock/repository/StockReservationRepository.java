package com.stock.repository;

import com.stock.entity.StockReservation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface StockReservationRepository
        extends JpaRepository<StockReservation, Long> {

    @Query("""
            SELECT COALESCE(SUM(r.quantity), 0)
            FROM StockReservation r
            WHERE r.warehouse.id = :warehouseId
              AND r.product.id = :productId
              AND r.active = true
            """)
    Integer getReservedQuantity(
            @Param("warehouseId") Long warehouseId,
            @Param("productId") Long productId);

    @Query("""
            SELECT COALESCE(SUM(r.quantity), 0)
            FROM StockReservation r
            WHERE r.salesOrder.id = :salesOrderId
              AND r.active = true
            """)
    Integer getReservedQuantityByOrder(
            @Param("salesOrderId") Long salesOrderId);
}