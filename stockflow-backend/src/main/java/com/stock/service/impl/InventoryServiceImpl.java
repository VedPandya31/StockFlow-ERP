package com.stock.service.impl;

import com.stock.dto.inventory.InventoryResponse;
import com.stock.entity.Inventory;
import com.stock.entity.Product;
import com.stock.entity.StockMovement;
import com.stock.entity.Warehouse;
import com.stock.enums.MovementType;
import com.stock.exception.ResourceNotFoundException;
import com.stock.mapper.InventoryMapper;
import com.stock.repository.InventoryRepository;
import com.stock.repository.ProductRepository;
import com.stock.repository.StockMovementRepository;
import com.stock.repository.WarehouseRepository;
import com.stock.service.InventoryService;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class InventoryServiceImpl implements InventoryService {

    private final InventoryRepository inventoryRepository;
    private final ProductRepository productRepository;
    private final WarehouseRepository warehouseRepository;
    private final StockMovementRepository stockMovementRepository;
    private final InventoryMapper inventoryMapper;

    // =========================================================
    // STOCK IN
    // =========================================================

    @Override
    @Transactional
    public InventoryResponse stockIn(
            Long warehouseId,
            Long productId,
            Integer quantity,
            String reason,
            String performedBy) {

        if (quantity == null || quantity <= 0) {
            throw new IllegalArgumentException(
                    "Quantity must be greater than 0");
        }

        Warehouse warehouse =
                warehouseRepository.findById(warehouseId)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Warehouse not found with id: "
                                                + warehouseId));

        Product product =
                productRepository.findById(productId)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Product not found with id: "
                                                + productId));

        Inventory inventory =
                inventoryRepository
                        .findByWarehouseIdAndProductId(
                                warehouseId,
                                productId)
                        .orElse(null);

        int oldQuantity = 0;

        // ---------------------------------------------------------
        // CREATE NEW INVENTORY
        // ---------------------------------------------------------

        if (inventory == null) {

            inventory = Inventory.builder()
                    .warehouse(warehouse)
                    .product(product)
                    .quantity(quantity)
                    .build();

        } else {

            // -----------------------------------------------------
            // UPDATE EXISTING INVENTORY
            // -----------------------------------------------------

            oldQuantity = inventory.getQuantity();

            inventory.setQuantity(
                    oldQuantity + quantity);
        }

        Inventory savedInventory =
                inventoryRepository.save(inventory);

        // =========================================================
        // STOCK MOVEMENT AUDIT
        // =========================================================

        StockMovement movement =
                StockMovement.builder()
                        .inventory(savedInventory)
                        .movementType(MovementType.STOCK_IN)
                        .quantity(quantity)
                        .oldQuantity(oldQuantity)
                        .newQuantity(
                                savedInventory.getQuantity())
                        .reason(reason)
                        .performedBy(performedBy)
                        .build();

        stockMovementRepository.save(movement);

        return inventoryMapper.toResponse(
                savedInventory);
    }

    // =========================================================
    // STOCK OUT
    // =========================================================

    @Override
    @Transactional
    public InventoryResponse stockOut(
            Long warehouseId,
            Long productId,
            Integer quantity,
            String reason,
            String performedBy) {

        if (quantity == null || quantity <= 0) {
            throw new IllegalArgumentException(
                    "Quantity must be greater than 0");
        }

        Warehouse warehouse =
                warehouseRepository.findById(warehouseId)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Warehouse not found with id: "
                                                + warehouseId));

        Product product =
                productRepository.findById(productId)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Product not found with id: "
                                                + productId));

        Inventory inventory =
                inventoryRepository
                        .findByWarehouseIdAndProductId(
                                warehouseId,
                                productId)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Inventory not found for warehouse "
                                                + warehouseId
                                                + " and product "
                                                + productId));

        int oldQuantity =
                inventory.getQuantity();

        // ---------------------------------------------------------
        // CHECK STOCK
        // ---------------------------------------------------------

        if (oldQuantity < quantity) {
            throw new IllegalArgumentException(
                    "Insufficient stock. Available quantity: "
                            + oldQuantity);
        }

        int newQuantity =
                oldQuantity - quantity;

        inventory.setQuantity(newQuantity);

        Inventory savedInventory =
                inventoryRepository.save(inventory);

        // =========================================================
        // STOCK MOVEMENT AUDIT
        // =========================================================

        StockMovement movement =
                StockMovement.builder()
                        .inventory(savedInventory)
                        .movementType(MovementType.STOCK_OUT)
                        .quantity(quantity)
                        .oldQuantity(oldQuantity)
                        .newQuantity(newQuantity)
                        .reason(reason)
                        .performedBy(performedBy)
                        .build();

        stockMovementRepository.save(movement);

        return inventoryMapper.toResponse(
                savedInventory);
    }

    // =========================================================
    // GET SINGLE INVENTORY
    // =========================================================

    @Override
    @Transactional
    public InventoryResponse getInventory(
            Long warehouseId,
            Long productId) {

        Inventory inventory =
                inventoryRepository
                        .findByWarehouseIdAndProductId(
                                warehouseId,
                                productId)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Inventory not found for warehouse "
                                                + warehouseId
                                                + " and product "
                                                + productId));

        return inventoryMapper.toResponse(
                inventory);
    }

    // =========================================================
    // GET WAREHOUSE INVENTORY
    // =========================================================

    @Override
    @Transactional
    public Page<InventoryResponse> getWarehouseInventory(
            Long warehouseId,
            int page,
            int size) {

        warehouseRepository.findById(warehouseId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Warehouse not found with id: "
                                        + warehouseId));

        Pageable pageable =
                PageRequest.of(page, size);

        return inventoryRepository
                .findByWarehouseId(
                        warehouseId,
                        pageable)
                .map(inventoryMapper::toResponse);
    }

    // =========================================================
    // GET PRODUCT INVENTORY
    // =========================================================

    @Override
    @Transactional
    public Page<InventoryResponse> getProductInventory(
            Long productId,
            int page,
            int size) {

        productRepository.findById(productId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Product not found with id: "
                                        + productId));

        Pageable pageable =
                PageRequest.of(page, size);

        return inventoryRepository
                .findByProductId(
                        productId,
                        pageable)
                .map(inventoryMapper::toResponse);
    }
}