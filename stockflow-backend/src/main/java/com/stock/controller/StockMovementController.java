package com.stock.controller;

import com.stock.dto.stockmovement.StockMovementResponse;
import com.stock.service.StockMovementService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/stock-movements")
@RequiredArgsConstructor
public class StockMovementController {

    private final StockMovementService stockMovementService;

    @GetMapping
    public ResponseEntity<List<StockMovementResponse>> getAllStockMovements() {
        return ResponseEntity.ok(
                stockMovementService.getAllStockMovements()
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<StockMovementResponse> getStockMovementById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                stockMovementService.getStockMovementById(id)
        );
    }
}