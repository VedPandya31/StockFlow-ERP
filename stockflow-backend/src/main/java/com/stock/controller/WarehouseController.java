package com.stock.controller;

import com.stock.dto.warehouse.WarehouseRequest;
import com.stock.dto.warehouse.WarehouseResponse;
import com.stock.service.WarehouseService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/warehouses")
@RequiredArgsConstructor
public class WarehouseController {

    private final WarehouseService warehouseService;

    // CREATE
    @PostMapping
    public ResponseEntity<WarehouseResponse> createWarehouse(
            @Valid @RequestBody WarehouseRequest request) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(warehouseService.createWarehouse(request));
    }

    // GET ALL
    @GetMapping
    public ResponseEntity<Page<WarehouseResponse>> getAllWarehouses(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "asc") String direction) {

        return ResponseEntity.ok(
                warehouseService.getAllWarehouses(
                        page,
                        size,
                        sortBy,
                        direction));
    }

    // GET BY ID
    @GetMapping("/{id}")
    public ResponseEntity<WarehouseResponse> getWarehouseById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                warehouseService.getWarehouseById(id));
    }

    // SEARCH
    @GetMapping("/search")
    public ResponseEntity<Page<WarehouseResponse>> searchWarehouses(
            @RequestParam String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        return ResponseEntity.ok(
                warehouseService.searchWarehouses(
                        keyword,
                        page,
                        size));
    }

    // UPDATE
    @PutMapping("/{id}")
    public ResponseEntity<WarehouseResponse> updateWarehouse(
            @PathVariable Long id,
            @Valid @RequestBody WarehouseRequest request) {

        return ResponseEntity.ok(
                warehouseService.updateWarehouse(
                        id,
                        request));
    }

    // DEACTIVATE
    @PatchMapping("/{id}/deactivate")
    public ResponseEntity<Void> deactivateWarehouse(
            @PathVariable Long id) {

        warehouseService.deactivateWarehouse(id);

        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{id}/activate")
    public ResponseEntity<Void> activateWarehouse(
            @PathVariable Long id) {

        warehouseService.activateWarehouse(id);

        return ResponseEntity.noContent().build();
    }
}