package com.stock.repository;

import com.stock.entity.Inventory;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface InventoryRepository
        extends JpaRepository<Inventory, Long> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
            SELECT i
            FROM Inventory i
            WHERE i.warehouse.id = :warehouseId
            AND i.product.id = :productId
            """)
    Optional<Inventory> findForUpdate(
            @Param("warehouseId") Long warehouseId,
            @Param("productId") Long productId);

    Optional<Inventory> findByWarehouseIdAndProductId(
            Long warehouseId,
            Long productId);

    boolean existsByWarehouseIdAndProductId(
            Long warehouseId,
            Long productId);

    Page<Inventory> findByWarehouseId(
            Long warehouseId,
            Pageable pageable);

    Page<Inventory> findByProductId(
            Long productId,
            Pageable pageable);
}