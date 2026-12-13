package com.stock.service.impl;

import com.stock.dto.brand.BrandRequest;
import com.stock.dto.brand.BrandResponse;
import com.stock.entity.Brand;
import com.stock.exception.DuplicateResourceException;
import com.stock.exception.ResourceNotFoundException;
import com.stock.mapper.BrandMapper;
import com.stock.repository.BrandRepository;
import com.stock.service.BrandService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class BrandServiceImpl implements BrandService {

    private final BrandRepository brandRepository;
    private final BrandMapper brandMapper;

    @Override
    public BrandResponse createBrand(
            BrandRequest request) {

        if (brandRepository.existsByNameIgnoreCase(
                request.getName())) {

            throw new DuplicateResourceException(
                    "Brand already exists: "
                            + request.getName());
        }

        Brand brand =
                brandMapper.toEntity(request);

        Brand savedBrand =
                brandRepository.save(brand);

        return brandMapper.toResponse(savedBrand);
    }

    @Override
    public Page<BrandResponse> getAllBrands(
            int page,
            int size,
            String sortBy,
            String direction) {

        Sort sort = direction.equalsIgnoreCase("desc")
                ? Sort.by(sortBy).descending()
                : Sort.by(sortBy).ascending();

        Pageable pageable =
                PageRequest.of(page, size, sort);

        return brandRepository
                .findAll(pageable)
                .map(brandMapper::toResponse);
    }

    @Override
    public BrandResponse getBrandById(Long id) {

        Brand brand =
                brandRepository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Brand not found with id: " + id));

        return brandMapper.toResponse(brand);
    }

    @Override
    public Page<BrandResponse> searchBrands(
            String keyword,
            int page,
            int size) {

        Pageable pageable =
                PageRequest.of(page, size);

        return brandRepository
                .findByNameContainingIgnoreCase(
                        keyword,
                        pageable)
                .map(brandMapper::toResponse);
    }

    @Override
    public BrandResponse updateBrand(
            Long id,
            BrandRequest request) {

        Brand brand =
                brandRepository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Brand not found with id: " + id));

        brandMapper.updateEntity(
                brand,
                request);

        return brandMapper.toResponse(
                brandRepository.save(brand));
    }

    @Override
    public void deactivateBrand(Long id) {

        Brand brand =
                brandRepository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Brand not found with id: " + id));

        brand.setActive(false);

        brandRepository.save(brand);
    }
}