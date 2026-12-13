package com.stock.controller;

import com.stock.dto.customer.CustomerRequest;
import com.stock.dto.customer.CustomerResponse;
import com.stock.service.CustomerService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/customers")
@RequiredArgsConstructor
public class CustomerController {

    private final CustomerService customerService;

    // CREATE CUSTOMER
    @PostMapping
    public ResponseEntity<CustomerResponse> createCustomer(
            @Valid @RequestBody CustomerRequest request) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(customerService.createCustomer(request));
    }

    // GET ALL CUSTOMERS
    @GetMapping
    public ResponseEntity<Page<CustomerResponse>> getAllCustomers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "fullName") String sortBy,
            @RequestParam(defaultValue = "asc") String direction) {

        return ResponseEntity.ok(
                customerService.getAllCustomers(
                        page,
                        size,
                        sortBy,
                        direction));
    }

    // GET CUSTOMER BY ID
    @GetMapping("/{id}")
    public ResponseEntity<CustomerResponse> getCustomerById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                customerService.getCustomerById(id));
    }

    // SEARCH CUSTOMERS
    @GetMapping("/search")
    public ResponseEntity<Page<CustomerResponse>> searchCustomers(
            @RequestParam String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        return ResponseEntity.ok(
                customerService.searchCustomers(
                        keyword,
                        page,
                        size));
    }

    // UPDATE CUSTOMER
    @PutMapping("/{id}")
    public ResponseEntity<CustomerResponse> updateCustomer(
            @PathVariable Long id,
            @Valid @RequestBody CustomerRequest request) {

        return ResponseEntity.ok(
                customerService.updateCustomer(
                        id,
                        request));
    }

    // DEACTIVATE CUSTOMER
    @PatchMapping("/{id}/deactivate")
    public ResponseEntity<String> deactivateCustomer(
            @PathVariable Long id) {

        customerService.deactivateCustomer(id);

        return ResponseEntity.ok(
                "Customer deactivated successfully");
    }
    @PatchMapping("/{id}/activate")
    public ResponseEntity<String> activateCustomer(
            @PathVariable Long id) {

        customerService.activateCustomer(id);

        return ResponseEntity.ok(
                "Customer activated successfully");
    }
}