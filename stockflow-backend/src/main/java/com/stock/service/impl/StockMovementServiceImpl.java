package com.stock.service.impl;

import com.stock.dto.stockmovement.StockMovementResponse;
import com.stock.entity.StockMovement;
import com.stock.repository.StockMovementRepository;
import com.stock.service.StockMovementService;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class StockMovementServiceImpl implements StockMovementService {

    private final StockMovementRepository stockMovementRepository;

    @Override
    @Transactional(readOnly = true)
    public List<StockMovementResponse> getAllStockMovements() {

        return stockMovementRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public StockMovementResponse getStockMovementById(Long id) {

        StockMovement movement = stockMovementRepository.findById(id)
                .orElseThrow(() ->
                        new EntityNotFoundException(
                                "Stock movement not found with id: " + id
                        )
                );

        return mapToResponse(movement);
    }

    private StockMovementResponse mapToResponse(
            StockMovement movement) {

        var inventory = movement.getInventory();

        return StockMovementResponse.builder()
                .id(movement.getId())

                .inventoryId(inventory.getId())

                // Warehouse details
                .warehouseId(
                        inventory.getWarehouse().getId()
                )
                .warehouseName(
                        inventory.getWarehouse().getWarehouseName()
                )

                // Product details
                .productId(
                        inventory.getProduct().getId()
                )
                .productName(
                        inventory.getProduct().getName()
                )
                .sku(
                        inventory.getProduct().getSku()
                )

                // Stock movement details
                .movementType(
                        movement.getMovementType()
                )
                .quantity(
                        movement.getQuantity()
                )
                .oldQuantity(
                        movement.getOldQuantity()
                )
                .newQuantity(
                        movement.getNewQuantity()
                )

                // Additional details
                .reason(
                        movement.getReason()
                )
                .performedBy(
                        movement.getPerformedBy()
                )
                .createdAt(
                        movement.getCreatedAt()
                )

                .build();
    }
}

