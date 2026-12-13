package com.stock.service;

import com.stock.dto.stockmovement.StockMovementResponse;

import java.util.List;

public interface StockMovementService {

    List<StockMovementResponse> getAllStockMovements();

    StockMovementResponse getStockMovementById(Long id);
}