package com.stock.service;

import com.stock.dto.product.ProductRequest;
import com.stock.dto.product.ProductResponse;
import org.springframework.data.domain.Page;

public interface ProductService {

    ProductResponse createProduct(ProductRequest request);

    Page<ProductResponse> getAllProducts(
            int page,
            int size,
            String sortBy,
            String direction);

    ProductResponse getProductById(Long id);

    Page<ProductResponse> searchProducts(
            String keyword,
            int page,
            int size);

    ProductResponse updateProduct(
            Long id,
            ProductRequest request);

    void deactivateProduct(Long id);
    void activateProduct(Long id);
}