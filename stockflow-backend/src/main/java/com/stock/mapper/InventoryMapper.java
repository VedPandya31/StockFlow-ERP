package com.stock.mapper;

import com.stock.dto.inventory.InventoryResponse;
import com.stock.entity.Inventory;
import org.springframework.stereotype.Component;

@Component
public class InventoryMapper {

    public InventoryResponse toResponse(
            Inventory inventory) {

        int availableQuantity =
                inventory.getQuantity()
                        - inventory.getReservedQuantity();

        return InventoryResponse.builder()
                .id(inventory.getId())

                .warehouseId(
                        inventory.getWarehouse().getId())

                .warehouseName(
                        inventory.getWarehouse().getWarehouseName())

                .productId(
                        inventory.getProduct().getId())

                .productName(
                        inventory.getProduct().getName())

                .sku(
                        inventory.getProduct().getSku())

                .quantity(
                        inventory.getQuantity())

                .reservedQuantity(
                        inventory.getReservedQuantity())

                .availableQuantity(
                        availableQuantity)

                .createdAt(
                        inventory.getCreatedAt())

                .updatedAt(
                        inventory.getUpdatedAt())

                .build();
    }
}