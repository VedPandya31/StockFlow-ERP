package com.stock.controller;

import com.stock.dto.salesorder.SalesOrderRequest;
import com.stock.dto.salesorder.SalesOrderResponse;
import com.stock.enums.SalesOrderStatus;
import com.stock.service.SalesOrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/sales-orders")
@RequiredArgsConstructor
public class SalesOrderController {

    private final SalesOrderService salesOrderService;

    // Create Sales Order
    @PostMapping
    public ResponseEntity<SalesOrderResponse> createOrder(
            @Valid @RequestBody SalesOrderRequest request,
            Authentication authentication) {

        String createdBy = authentication.getName();

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(salesOrderService.createOrder(request, createdBy));
    }

    // Get Sales Order by ID
    @GetMapping("/{id}")
    public ResponseEntity<SalesOrderResponse> getOrderById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                salesOrderService.getOrderById(id)
        );
    }

    // Get Sales Order by Order Number
    @GetMapping("/number/{orderNumber}")
    public ResponseEntity<SalesOrderResponse> getOrderByNumber(
            @PathVariable String orderNumber) {

        return ResponseEntity.ok(
                salesOrderService.getOrderByNumber(orderNumber)
        );
    }

    // Get All Sales Orders
    @GetMapping
    public ResponseEntity<Page<SalesOrderResponse>> getAllOrders(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        return ResponseEntity.ok(
                salesOrderService.getAllOrders(page, size)
        );
    }

    // Get Orders by Status
    @GetMapping("/status/{status}")
    public ResponseEntity<Page<SalesOrderResponse>> getOrdersByStatus(
            @PathVariable SalesOrderStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        return ResponseEntity.ok(
                salesOrderService.getOrdersByStatus(status, page, size)
        );
    }

    // Get Orders by Customer
    @GetMapping("/customer/{customerId}")
    public ResponseEntity<Page<SalesOrderResponse>> getOrdersByCustomer(
            @PathVariable Long customerId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        return ResponseEntity.ok(
                salesOrderService.getOrdersByCustomer(
                        customerId,
                        page,
                        size
                )
        );
    }

    // Get Orders by Warehouse
    @GetMapping("/warehouse/{warehouseId}")
    public ResponseEntity<Page<SalesOrderResponse>> getOrdersByWarehouse(
            @PathVariable Long warehouseId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        return ResponseEntity.ok(
                salesOrderService.getOrdersByWarehouse(
                        warehouseId,
                        page,
                        size
                )
        );
    }

    // Confirm Sales Order
    @PatchMapping("/{id}/confirm")
    public ResponseEntity<SalesOrderResponse> confirmOrder(
            @PathVariable Long id,
            Authentication authentication) {

        String confirmedBy = authentication.getName();

        return ResponseEntity.ok(
                salesOrderService.confirmOrder(id, confirmedBy)
        );
    }

    // Cancel Sales Order
    @PatchMapping("/{id}/cancel")
    public ResponseEntity<SalesOrderResponse> cancelOrder(
            @PathVariable Long id,
            Authentication authentication) {

        String cancelledBy = authentication.getName();

        return ResponseEntity.ok(
                salesOrderService.cancelOrder(id, cancelledBy)
        );
    }

    // Complete Sales Order
    @PatchMapping("/{id}/complete")
    public ResponseEntity<SalesOrderResponse> completeOrder(
            @PathVariable Long id,
            Authentication authentication) {

        String completedBy = authentication.getName();

        return ResponseEntity.ok(
                salesOrderService.completeOrder(id, completedBy)
        );
    }
}