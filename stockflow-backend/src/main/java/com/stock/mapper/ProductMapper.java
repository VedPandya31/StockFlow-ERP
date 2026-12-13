package com.stock.mapper;

import com.stock.dto.product.ProductRequest;
import com.stock.dto.product.ProductResponse;
import com.stock.entity.Brand;
import com.stock.entity.Category;
import com.stock.entity.Product;
import org.springframework.stereotype.Component;

@Component
public class ProductMapper {

    public Product toEntity(
            ProductRequest request,
            Category category,
            Brand brand) {

        return Product.builder()
                .sku(request.getSku())
                .name(request.getName())
                .description(request.getDescription())
                .price(request.getPrice())
                .costPrice(request.getCostPrice())
                .quantity(request.getQuantity())
                .category(category)
                .brand(brand)
                .build();
    }

    public ProductResponse toResponse(Product product) {

        return ProductResponse.builder()
                .id(product.getId())
                .sku(product.getSku())
                .name(product.getName())
                .description(product.getDescription())
                .price(product.getPrice())
                .costPrice(product.getCostPrice())
                .quantity(product.getQuantity())
                .category(product.getCategory().getName())
                .brand(product.getBrand().getName())
                .active(product.getActive())
                .createdAt(product.getCreatedAt())
                .updatedAt(product.getUpdatedAt())
                .build();
    }

    public void updateEntity(
            Product product,
            ProductRequest request,
            Category category,
            Brand brand) {

        // SKU remains unchanged

        product.setName(request.getName());
        product.setDescription(request.getDescription());
        product.setPrice(request.getPrice());
        product.setCostPrice(request.getCostPrice());
        product.setQuantity(request.getQuantity());
        product.setCategory(category);
        product.setBrand(brand);
    }
}