package com.stock.mapper;

import com.stock.dto.brand.BrandRequest;
import com.stock.dto.brand.BrandResponse;
import com.stock.entity.Brand;
import org.springframework.stereotype.Component;

@Component
public class BrandMapper {

    public Brand toEntity(BrandRequest request) {

        return Brand.builder()
                .name(request.getName())
                .description(request.getDescription())
                .build();
    }

    public BrandResponse toResponse(Brand brand) {

        return BrandResponse.builder()
                .id(brand.getId())
                .name(brand.getName())
                .description(brand.getDescription())
                .active(brand.getActive())
                .createdAt(brand.getCreatedAt())
                .updatedAt(brand.getUpdatedAt())
                .build();
    }

    public void updateEntity(
            Brand brand,
            BrandRequest request) {

        brand.setName(request.getName());
        brand.setDescription(request.getDescription());
    }
}