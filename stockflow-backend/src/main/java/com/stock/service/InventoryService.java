package com.stock.service;

import com.stock.dto.inventory.InventoryResponse;
import org.springframework.data.domain.Page;

public interface InventoryService {

    InventoryResponse stockIn(
            Long warehouseId,
            Long productId,
            Integer quantity,
            String reason,
            String performedBy);

    InventoryResponse stockOut(
            Long warehouseId,
            Long productId,
            Integer quantity,
            String reason,
            String performedBy);

    InventoryResponse getInventory(
            Long warehouseId,
            Long productId);

    Page<InventoryResponse> getWarehouseInventory(
            Long warehouseId,
            int page,
            int size);

    Page<InventoryResponse> getProductInventory(
            Long productId,
            int page,
            int size);
}