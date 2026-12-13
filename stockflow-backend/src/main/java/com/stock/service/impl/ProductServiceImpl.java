package com.stock.service.impl;

import com.stock.dto.product.ProductRequest;
import com.stock.dto.product.ProductResponse;
import com.stock.entity.Brand;
import com.stock.entity.Category;
import com.stock.entity.Product;
import com.stock.exception.DuplicateResourceException;
import com.stock.exception.ResourceNotFoundException;
import com.stock.mapper.ProductMapper;
import com.stock.repository.BrandRepository;
import com.stock.repository.CategoryRepository;
import com.stock.repository.ProductRepository;
import com.stock.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ProductServiceImpl implements ProductService {

    private final ProductRepository productRepository;
    private final ProductMapper productMapper;
    private final CategoryRepository categoryRepository;
    private final BrandRepository brandRepository;

    @Override
    @Transactional
    public ProductResponse createProduct(
            ProductRequest request) {

        if (productRepository.existsBySku(request.getSku())) {

            throw new DuplicateResourceException(
                    "Product SKU already exists: "
                            + request.getSku());
        }

        Category category =
                categoryRepository.findByNameIgnoreCase(
                                request.getCategory())
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Category not found: "
                                                + request.getCategory()));

        Brand brand =
                brandRepository.findByNameIgnoreCase(
                                request.getBrand())
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Brand not found: "
                                                + request.getBrand()));

        Product product =
                productMapper.toEntity(
                        request,
                        category,
                        brand);

        Product savedProduct =
                productRepository.save(product);

        return productMapper.toResponse(savedProduct);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<ProductResponse> getAllProducts(
            int page,
            int size,
            String sortBy,
            String direction) {

        Sort sort = direction.equalsIgnoreCase("desc")
                ? Sort.by(sortBy).descending()
                : Sort.by(sortBy).ascending();

        Pageable pageable =
                PageRequest.of(page, size, sort);

        return productRepository
                .findAll(pageable)
                .map(productMapper::toResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public ProductResponse getProductById(Long id) {

        Product product =
                productRepository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Product not found with id: "
                                                + id));

        return productMapper.toResponse(product);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<ProductResponse> searchProducts(
            String keyword,
            int page,
            int size) {

        Pageable pageable =
                PageRequest.of(page, size);

        return productRepository
                .searchProducts(keyword, pageable)
                .map(productMapper::toResponse);
    }

    @Override
    @Transactional
    public ProductResponse updateProduct(
            Long id,
            ProductRequest request) {

        Product product =
                productRepository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Product not found with id: "
                                                + id));

        Category category =
                categoryRepository.findByNameIgnoreCase(
                                request.getCategory())
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Category not found: "
                                                + request.getCategory()));

        Brand brand =
                brandRepository.findByNameIgnoreCase(
                                request.getBrand())
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Brand not found: "
                                                + request.getBrand()));

        productMapper.updateEntity(
                product,
                request,
                category,
                brand);

        Product updatedProduct =
                productRepository.save(product);

        return productMapper.toResponse(updatedProduct);
    }

    @Override
    @Transactional
    public void deactivateProduct(Long id) {

        Product product =
                productRepository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Product not found with id: "
                                                + id));

        product.setActive(false);

        productRepository.save(product);
    }
    @Override
    @Transactional
    public void activateProduct(Long id) {

        Product product =
                productRepository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Product not found with id: " + id));

        product.setActive(true);

        productRepository.save(product);
    }
}