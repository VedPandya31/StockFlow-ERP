package com.stock.service.impl;

import com.stock.dto.supplier.SupplierRequest;
import com.stock.dto.supplier.SupplierResponse;
import com.stock.entity.Supplier;
import com.stock.exception.DuplicateResourceException;
import com.stock.exception.ResourceNotFoundException;
import com.stock.mapper.SupplierMapper;
import com.stock.repository.SupplierRepository;
import com.stock.service.SupplierService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class SupplierServiceImpl
        implements SupplierService {

    private final SupplierRepository supplierRepository;
    private final SupplierMapper supplierMapper;

    @Override
    public SupplierResponse createSupplier(
            SupplierRequest request) {

        if (supplierRepository.existsByNameIgnoreCase(
                request.getName())) {

            throw new DuplicateResourceException(
                    "Supplier already exists: "
                            + request.getName());
        }

        Supplier supplier =
                supplierMapper.toEntity(request);

        Supplier savedSupplier =
                supplierRepository.save(supplier);

        return supplierMapper.toResponse(
                savedSupplier);
    }

    @Override
    public Page<SupplierResponse> getAllSuppliers(
            int page,
            int size,
            String sortBy,
            String direction) {

        Sort sort =
                direction.equalsIgnoreCase("desc")
                        ? Sort.by(sortBy).descending()
                        : Sort.by(sortBy).ascending();

        Pageable pageable =
                PageRequest.of(page, size, sort);

        return supplierRepository
                .findAll(pageable)
                .map(supplierMapper::toResponse);
    }

    @Override
    public SupplierResponse getSupplierById(
            Long id) {

        Supplier supplier =
                supplierRepository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Supplier not found with id: "
                                                + id));

        return supplierMapper.toResponse(
                supplier);
    }

    @Override
    public Page<SupplierResponse> searchSuppliers(
            String keyword,
            int page,
            int size) {

        Pageable pageable =
                PageRequest.of(page, size);

        return supplierRepository
                .findByNameContainingIgnoreCaseOrCityContainingIgnoreCaseOrEmailContainingIgnoreCase(
                        keyword,
                        keyword,
                        keyword,
                        pageable)
                .map(supplierMapper::toResponse);
    }

    @Override
    public SupplierResponse updateSupplier(
            Long id,
            SupplierRequest request) {

        Supplier supplier =
                supplierRepository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Supplier not found with id: "
                                                + id));

        supplierMapper.updateEntity(
                supplier,
                request);

        Supplier updatedSupplier =
                supplierRepository.save(
                        supplier);

        return supplierMapper.toResponse(
                updatedSupplier);
    }

    @Override
    public void deactivateSupplier(
            Long id) {

        Supplier supplier =
                supplierRepository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Supplier not found with id: "
                                                + id));

        supplier.setActive(false);

        supplierRepository.save(supplier);
    }
    @Override
    public void activateSupplier(Long id) {

        Supplier supplier =
                supplierRepository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Supplier not found with id: "
                                                + id));

        supplier.setActive(true);

        supplierRepository.save(supplier);
    }
}