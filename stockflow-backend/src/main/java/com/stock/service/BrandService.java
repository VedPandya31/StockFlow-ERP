package com.stock.service;

import com.stock.dto.brand.BrandRequest;
import com.stock.dto.brand.BrandResponse;
import org.springframework.data.domain.Page;

public interface BrandService {

    BrandResponse createBrand(BrandRequest request);

    Page<BrandResponse> getAllBrands(
            int page,
            int size,
            String sortBy,
            String direction);

    BrandResponse getBrandById(Long id);

    Page<BrandResponse> searchBrands(
            String keyword,
            int page,
            int size);

    BrandResponse updateBrand(
            Long id,
            BrandRequest request);

    void deactivateBrand(Long id);
}