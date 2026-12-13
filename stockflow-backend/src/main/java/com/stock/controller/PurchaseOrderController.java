package com.stock.controller;

import com.stock.dto.purchase.PurchaseOrderRequest;
import com.stock.dto.purchase.PurchaseOrderResponse;
import com.stock.entity.PurchaseOrderStatus;
import com.stock.service.PurchaseOrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/purchase-orders")
@RequiredArgsConstructor
public class PurchaseOrderController {

    private final PurchaseOrderService purchaseOrderService;

    @PostMapping
    public ResponseEntity<PurchaseOrderResponse> createPurchaseOrder(
            @Valid @RequestBody PurchaseOrderRequest request) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(
                        purchaseOrderService.createPurchaseOrder(
                                request
                        )
                );
    }

    @GetMapping
    public ResponseEntity<Page<PurchaseOrderResponse>> getAllPurchaseOrders(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        return ResponseEntity.ok(
                purchaseOrderService.getAllPurchaseOrders(
                        page,
                        size
                )
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<PurchaseOrderResponse> getPurchaseOrderById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                purchaseOrderService.getPurchaseOrderById(id)
        );
    }

    @GetMapping("/status/{status}")
    public ResponseEntity<Page<PurchaseOrderResponse>> getByStatus(
            @PathVariable PurchaseOrderStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        return ResponseEntity.ok(
                purchaseOrderService.getByStatus(
                        status,
                        page,
                        size
                )
        );
    }

    @PatchMapping("/{id}/approve")
    public ResponseEntity<PurchaseOrderResponse> approvePurchaseOrder(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                purchaseOrderService.approvePurchaseOrder(id)
        );
    }

    @PatchMapping("/{id}/cancel")
    public ResponseEntity<PurchaseOrderResponse> cancelPurchaseOrder(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                purchaseOrderService.cancelPurchaseOrder(id)
        );
    }

    // IMPORTANT: Keep this BEFORE /supplier/{supplierId}
    @GetMapping("/supplier/my-orders")
    public ResponseEntity<Page<PurchaseOrderResponse>> getMyPurchaseOrders(
            Authentication authentication,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        return ResponseEntity.ok(
                purchaseOrderService.getPurchaseOrdersBySupplierEmail(
                        authentication.getName(),
                        page,
                        size
                )
        );
    }

    @GetMapping("/supplier/{supplierId}")
    public ResponseEntity<Page<PurchaseOrderResponse>> getPurchaseOrdersBySupplier(
            @PathVariable Long supplierId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        return ResponseEntity.ok(
                purchaseOrderService.getPurchaseOrdersBySupplier(
                        supplierId,
                        page,
                        size
                )
        );
    }
}