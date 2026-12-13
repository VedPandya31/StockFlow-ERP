package com.stock.repository;

import com.stock.entity.WarehouseTransferItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface WarehouseTransferItemRepository
        extends JpaRepository<WarehouseTransferItem, Long> {

    List<WarehouseTransferItem> findByTransferId(
            Long transferId);
}