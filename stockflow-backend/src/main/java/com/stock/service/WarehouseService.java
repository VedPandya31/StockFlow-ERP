package com.stock.service;

import com.stock.dto.warehouse.WarehouseRequest;
import com.stock.dto.warehouse.WarehouseResponse;
import org.springframework.data.domain.Page;

public interface WarehouseService {

    WarehouseResponse createWarehouse(WarehouseRequest request);

    Page<WarehouseResponse> getAllWarehouses(
            int page,
            int size,
            String sortBy,
            String direction);

    WarehouseResponse getWarehouseById(Long id);

    Page<WarehouseResponse> searchWarehouses(
            String keyword,
            int page,
            int size);

    WarehouseResponse updateWarehouse(
            Long id,
            WarehouseRequest request);

    void deactivateWarehouse(Long id);

    void activateWarehouse(Long id);
}