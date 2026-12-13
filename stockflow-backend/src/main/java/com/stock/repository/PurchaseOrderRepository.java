package com.stock.repository;

import com.stock.entity.PurchaseOrder;
import com.stock.entity.PurchaseOrderStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PurchaseOrderRepository
        extends JpaRepository<PurchaseOrder, Long> {

    Optional<PurchaseOrder> findByOrderNumber(String orderNumber);

    boolean existsByOrderNumber(String orderNumber);

    Page<PurchaseOrder> findBySupplierId(
            Long supplierId,
            Pageable pageable);

    Page<PurchaseOrder> findByWarehouseId(
            Long warehouseId,
            Pageable pageable);

    Page<PurchaseOrder> findByStatus(
            PurchaseOrderStatus status,
            Pageable pageable);
}