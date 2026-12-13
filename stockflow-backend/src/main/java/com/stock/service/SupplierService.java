package com.stock.service;

import com.stock.dto.supplier.SupplierRequest;
import com.stock.dto.supplier.SupplierResponse;
import org.springframework.data.domain.Page;

public interface SupplierService {

    SupplierResponse createSupplier(
            SupplierRequest request);

    Page<SupplierResponse> getAllSuppliers(
            int page,
            int size,
            String sortBy,
            String direction);

    SupplierResponse getSupplierById(Long id);

    Page<SupplierResponse> searchSuppliers(
            String keyword,
            int page,
            int size);

    SupplierResponse updateSupplier(
            Long id,
            SupplierRequest request);

    void deactivateSupplier(Long id);

    void activateSupplier(Long id);
}