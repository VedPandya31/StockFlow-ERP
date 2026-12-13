package com.stock.controller;

import com.stock.dto.supplier.SupplierRequest;
import com.stock.dto.supplier.SupplierResponse;
import com.stock.service.SupplierService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/suppliers")
@RequiredArgsConstructor
public class SupplierController {

    private final SupplierService supplierService;

    @PostMapping
    public ResponseEntity<SupplierResponse> createSupplier(
            @Valid @RequestBody SupplierRequest request) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(
                        supplierService.createSupplier(
                                request));
    }

    @GetMapping
    public ResponseEntity<Page<SupplierResponse>>
    getAllSuppliers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id")
            String sortBy,
            @RequestParam(defaultValue = "asc")
            String direction) {

        return ResponseEntity.ok(
                supplierService.getAllSuppliers(
                        page,
                        size,
                        sortBy,
                        direction));
    }

    @GetMapping("/{id}")
    public ResponseEntity<SupplierResponse>
    getSupplierById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                supplierService.getSupplierById(id));
    }

    @GetMapping("/search")
    public ResponseEntity<Page<SupplierResponse>>
    searchSuppliers(
            @RequestParam String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        return ResponseEntity.ok(
                supplierService.searchSuppliers(
                        keyword,
                        page,
                        size));
    }

    @PutMapping("/{id}")
    public ResponseEntity<SupplierResponse>
    updateSupplier(
            @PathVariable Long id,
            @Valid @RequestBody SupplierRequest request) {

        return ResponseEntity.ok(
                supplierService.updateSupplier(
                        id,
                        request));
    }

    @PatchMapping("/{id}/deactivate")
    public ResponseEntity<Void>
    deactivateSupplier(
            @PathVariable Long id) {

        supplierService.deactivateSupplier(id);

        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{id}/activate")
    public ResponseEntity<Void> activateSupplier(
            @PathVariable Long id) {

        supplierService.activateSupplier(id);

        return ResponseEntity.noContent().build();
    }

}