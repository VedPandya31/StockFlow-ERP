package com.stock.controller;

import com.stock.dto.invoice.InvoiceRequest;
import com.stock.dto.invoice.InvoiceResponse;
import com.stock.enums.InvoiceStatus;
import com.stock.service.InvoiceService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/invoices")
@RequiredArgsConstructor
public class InvoiceController {

    private final InvoiceService invoiceService;

    /**
     * Create invoice from a completed Sales Order.
     */
    @PostMapping("/sales-order/{salesOrderId}")
    public ResponseEntity<InvoiceResponse> createInvoice(
            @PathVariable Long salesOrderId,
            @Valid @RequestBody(required = false) InvoiceRequest request,
            Authentication authentication) {

        String createdBy = authentication.getName();

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(
                        invoiceService.createInvoice(
                                salesOrderId,
                                request,
                                createdBy
                        )
                );
    }

    /**
     * Get invoice by ID.
     */
    @GetMapping("/{id}")
    public ResponseEntity<InvoiceResponse> getInvoiceById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                invoiceService.getInvoiceById(id)
        );
    }

    /**
     * Get invoice by invoice number.
     */
    @GetMapping("/number/{invoiceNumber}")
    public ResponseEntity<InvoiceResponse> getInvoiceByNumber(
            @PathVariable String invoiceNumber) {

        return ResponseEntity.ok(
                invoiceService.getInvoiceByNumber(invoiceNumber)
        );
    }

    /**
     * Get invoice by Sales Order ID.
     */
    @GetMapping("/sales-order/{salesOrderId}")
    public ResponseEntity<InvoiceResponse> getInvoiceBySalesOrder(
            @PathVariable Long salesOrderId) {

        return ResponseEntity.ok(
                invoiceService.getInvoiceBySalesOrder(salesOrderId)
        );
    }

    /**
     * Get all invoices.
     */
    @GetMapping
    public ResponseEntity<Page<InvoiceResponse>> getAllInvoices(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        return ResponseEntity.ok(
                invoiceService.getAllInvoices(page, size)
        );
    }

    /**
     * Get invoices by status.
     */
    @GetMapping("/status/{status}")
    public ResponseEntity<Page<InvoiceResponse>> getInvoicesByStatus(
            @PathVariable InvoiceStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        return ResponseEntity.ok(
                invoiceService.getInvoicesByStatus(
                        status,
                        page,
                        size
                )
        );
    }

    /**
     * Get invoices by customer.
     */
    @GetMapping("/customer/{customerId}")
    public ResponseEntity<Page<InvoiceResponse>> getInvoicesByCustomer(
            @PathVariable Long customerId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        return ResponseEntity.ok(
                invoiceService.getInvoicesByCustomer(
                        customerId,
                        page,
                        size
                )
        );
    }

    /**
     * Get invoices by warehouse.
     */
    @GetMapping("/warehouse/{warehouseId}")
    public ResponseEntity<Page<InvoiceResponse>> getInvoicesByWarehouse(
            @PathVariable Long warehouseId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        return ResponseEntity.ok(
                invoiceService.getInvoicesByWarehouse(
                        warehouseId,
                        page,
                        size
                )
        );
    }

    /**
     * Mark invoice as PAID.
     */
    @PatchMapping("/{id}/pay")
    public ResponseEntity<InvoiceResponse> markAsPaid(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                invoiceService.markAsPaid(id)
        );
    }

    /**
     * Cancel invoice.
     */
    @PatchMapping("/{id}/cancel")
    public ResponseEntity<InvoiceResponse> cancelInvoice(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                invoiceService.cancelInvoice(id)
        );
    }

}