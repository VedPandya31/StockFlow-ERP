package com.stock.service.impl;

import com.stock.dto.warehouse.WarehouseRequest;
import com.stock.dto.warehouse.WarehouseResponse;
import com.stock.entity.Warehouse;
import com.stock.exception.DuplicateResourceException;
import com.stock.exception.ResourceNotFoundException;
import com.stock.mapper.WarehouseMapper;
import com.stock.repository.WarehouseRepository;
import com.stock.service.WarehouseService;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.transaction.annotation.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class WarehouseServiceImpl implements WarehouseService {

    private final WarehouseRepository warehouseRepository;
    private final WarehouseMapper warehouseMapper;

    @Override
    public WarehouseResponse createWarehouse(
            WarehouseRequest request) {

        if (warehouseRepository.existsByWarehouseCode(
                request.getWarehouseCode())) {

            throw new DuplicateResourceException(
                    "Warehouse code already exists: "
                            + request.getWarehouseCode());
        }

        Warehouse warehouse =
                warehouseMapper.toEntity(request);

        Warehouse savedWarehouse =
                warehouseRepository.save(warehouse);

        return warehouseMapper.toResponse(savedWarehouse);
    }

    @Override
    public Page<WarehouseResponse> getAllWarehouses(
            int page,
            int size,
            String sortBy,
            String direction) {

        Sort sort = direction.equalsIgnoreCase("desc")
                ? Sort.by(sortBy).descending()
                : Sort.by(sortBy).ascending();

        Pageable pageable =
                PageRequest.of(page, size, sort);

        return warehouseRepository
                .findAll(pageable)
                .map(warehouseMapper::toResponse);
    }

    @Override
    public WarehouseResponse getWarehouseById(Long id) {

        Warehouse warehouse =
                warehouseRepository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Warehouse not found with id: " + id));

        return warehouseMapper.toResponse(warehouse);
    }

    @Override
    public Page<WarehouseResponse> searchWarehouses(
            String keyword,
            int page,
            int size) {

        Pageable pageable =
                PageRequest.of(page, size);

        return warehouseRepository
                .findByWarehouseNameContainingIgnoreCaseOrCityContainingIgnoreCaseOrWarehouseCodeContainingIgnoreCase(
                        keyword,
                        keyword,
                        keyword,
                        pageable)
                .map(warehouseMapper::toResponse);
    }

    @Override
    public WarehouseResponse updateWarehouse(
            Long id,
            WarehouseRequest request) {

        Warehouse warehouse =
                warehouseRepository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Warehouse not found with id: " + id));

        warehouseMapper.updateEntity(
                warehouse,
                request);

        Warehouse updatedWarehouse =
                warehouseRepository.save(warehouse);

        return warehouseMapper.toResponse(updatedWarehouse);
    }

    @Override
    public void deactivateWarehouse(Long id) {

        Warehouse warehouse =
                warehouseRepository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Warehouse not found with id: " + id));

        warehouse.setActive(false);

        warehouseRepository.save(warehouse);
    }
    @Override
    @Transactional
    public void activateWarehouse(Long id) {

        Warehouse warehouse = warehouseRepository.findById(id)
                .orElseThrow(() ->
                        new EntityNotFoundException(
                                "Warehouse not found with id: " + id
                        ));

        warehouse.setActive(true);
        warehouseRepository.save(warehouse);
    }
}