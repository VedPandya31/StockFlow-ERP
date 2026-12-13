package com.stock.repository;

import com.stock.entity.SalesOrder;
import com.stock.enums.SalesOrderStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface SalesOrderRepository extends JpaRepository<SalesOrder, Long> {

    Optional<SalesOrder> findByOrderNumber(String orderNumber);

    boolean existsByOrderNumber(String orderNumber);

    Page<SalesOrder> findByStatus(
            SalesOrderStatus status,
            Pageable pageable
    );

    Page<SalesOrder> findByCustomerId(
            Long customerId,
            Pageable pageable
    );

    Page<SalesOrder> findByWarehouseId(
            Long warehouseId,
            Pageable pageable
    );

    long countByStatus(SalesOrderStatus status);
}