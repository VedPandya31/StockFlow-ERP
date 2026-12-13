package com.stock.controller;

import com.stock.dto.inventory.InventoryResponse;
import com.stock.service.InventoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/inventory")
@RequiredArgsConstructor
public class InventoryController {

    private final InventoryService inventoryService;

    @PostMapping("/stock-in")
    public ResponseEntity<InventoryResponse> stockIn(
            @RequestParam Long warehouseId,
            @RequestParam Long productId,
            @RequestParam Integer quantity,
            @RequestParam(required = false) String reason,
            Authentication authentication) {

        String performedBy =
                authentication.getName();

        return ResponseEntity.ok(
                inventoryService.stockIn(
                        warehouseId,
                        productId,
                        quantity,
                        reason,
                        performedBy));
    }

    @PostMapping("/stock-out")
    public ResponseEntity<InventoryResponse> stockOut(
            @RequestParam Long warehouseId,
            @RequestParam Long productId,
            @RequestParam Integer quantity,
            @RequestParam(required = false) String reason,
            Authentication authentication) {

        String performedBy =
                authentication.getName();

        return ResponseEntity.ok(
                inventoryService.stockOut(
                        warehouseId,
                        productId,
                        quantity,
                        reason,
                        performedBy));
    }

    @GetMapping
    public ResponseEntity<InventoryResponse> getInventory(
            @RequestParam Long warehouseId,
            @RequestParam Long productId) {

        return ResponseEntity.ok(
                inventoryService.getInventory(
                        warehouseId,
                        productId));
    }

    @GetMapping("/warehouse/{warehouseId}")
    public ResponseEntity<Page<InventoryResponse>>
    getWarehouseInventory(
            @PathVariable Long warehouseId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        return ResponseEntity.ok(
                inventoryService.getWarehouseInventory(
                        warehouseId,
                        page,
                        size));
    }

    @GetMapping("/product/{productId}")
    public ResponseEntity<Page<InventoryResponse>>
    getProductInventory(
            @PathVariable Long productId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        return ResponseEntity.ok(
                inventoryService.getProductInventory(
                        productId,
                        page,
                        size));
    }
}