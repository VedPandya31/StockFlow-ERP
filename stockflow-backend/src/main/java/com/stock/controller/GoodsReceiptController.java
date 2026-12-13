package com.stock.controller;

import com.stock.dto.purchase.GoodsReceiptRequest;
import com.stock.dto.purchase.GoodsReceiptResponse;
import com.stock.service.GoodsReceiptService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/goods-receipts")
@RequiredArgsConstructor
public class GoodsReceiptController {

    private final GoodsReceiptService goodsReceiptService;

    // ==========================================
    // CREATE GOODS RECEIPT
    // ==========================================

    @PostMapping
    public ResponseEntity<GoodsReceiptResponse> createGoodsReceipt(
            @Valid @RequestBody GoodsReceiptRequest request,
            Authentication authentication) {

        String receivedBy = authentication.getName();

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(
                        goodsReceiptService.createGoodsReceipt(
                                request,
                                receivedBy
                        )
                );
    }

    // ==========================================
    // GET GOODS RECEIPT BY ID
    // ==========================================

    @GetMapping("/{id}")
    public ResponseEntity<GoodsReceiptResponse> getGoodsReceiptById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                goodsReceiptService.getGoodsReceiptById(id)
        );
    }
}