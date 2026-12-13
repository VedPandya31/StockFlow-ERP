package com.stock.controller;

import com.stock.dto.transfer.WarehouseTransferRequest;
import com.stock.dto.transfer.WarehouseTransferResponse;
import com.stock.enums.TransferStatus;
import com.stock.service.WarehouseTransferService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/warehouse-transfers")
@RequiredArgsConstructor
public class WarehouseTransferController {

    private final WarehouseTransferService warehouseTransferService;

    // =========================================================
    // CREATE TRANSFER
    // =========================================================

    @PostMapping
    public ResponseEntity<WarehouseTransferResponse> createTransfer(
            @Valid @RequestBody WarehouseTransferRequest request,
            Authentication authentication) {

        String requestedBy = authentication.getName();

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(
                        warehouseTransferService.createTransfer(
                                request,
                                requestedBy
                        )
                );
    }

    // =========================================================
    // GET ALL TRANSFERS
    // =========================================================

    @GetMapping
    public ResponseEntity<Page<WarehouseTransferResponse>>
    getAllTransfers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        return ResponseEntity.ok(
                warehouseTransferService.getAllTransfers(
                        page,
                        size
                )
        );
    }

    // =========================================================
    // GET TRANSFERS BY STATUS
    // =========================================================

    @GetMapping("/status/{status}")
    public ResponseEntity<Page<WarehouseTransferResponse>>
    getTransfersByStatus(
            @PathVariable TransferStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        return ResponseEntity.ok(
                warehouseTransferService.getTransfersByStatus(
                        status,
                        page,
                        size
                )
        );
    }

    // =========================================================
    // GET TRANSFER BY ID
    // =========================================================

    @GetMapping("/{id}")
    public ResponseEntity<WarehouseTransferResponse>
    getTransferById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                warehouseTransferService.getTransferById(id)
        );
    }

    // =========================================================
    // APPROVE TRANSFER
    // =========================================================

    @PatchMapping("/{id}/approve")
    public ResponseEntity<WarehouseTransferResponse>
    approveTransfer(
            @PathVariable Long id,
            Authentication authentication) {

        String approvedBy = authentication.getName();

        return ResponseEntity.ok(
                warehouseTransferService.approveTransfer(
                        id,
                        approvedBy
                )
        );
    }

    // =========================================================
    // REJECT TRANSFER
    // =========================================================

    @PatchMapping("/{id}/reject")
    public ResponseEntity<WarehouseTransferResponse>
    rejectTransfer(
            @PathVariable Long id,
            Authentication authentication) {

        String rejectedBy = authentication.getName();

        return ResponseEntity.ok(
                warehouseTransferService.rejectTransfer(
                        id,
                        rejectedBy
                )
        );
    }

    // =========================================================
    // COMPLETE TRANSFER
    // =========================================================

    @PatchMapping("/{id}/complete")
    public ResponseEntity<WarehouseTransferResponse>
    completeTransfer(
            @PathVariable Long id,
            Authentication authentication) {

        String completedBy = authentication.getName();

        return ResponseEntity.ok(
                warehouseTransferService.completeTransfer(
                        id,
                        completedBy
                )
        );
    }

    // =========================================================
    // CANCEL TRANSFER
    // =========================================================

    @PatchMapping("/{id}/cancel")
    public ResponseEntity<WarehouseTransferResponse>
    cancelTransfer(
            @PathVariable Long id,
            Authentication authentication) {

        String cancelledBy = authentication.getName();

        return ResponseEntity.ok(
                warehouseTransferService.cancelTransfer(
                        id,
                        cancelledBy
                )
        );
    }
}

