package com.stock.service;

import com.stock.dto.category.CategoryRequest;
import com.stock.dto.category.CategoryResponse;
import org.springframework.data.domain.Page;

public interface CategoryService {

    CategoryResponse createCategory(CategoryRequest request);

    Page<CategoryResponse> getAllCategories(
            int page,
            int size,
            String sortBy,
            String direction);

    CategoryResponse getCategoryById(Long id);

    Page<CategoryResponse> searchCategories(
            String keyword,
            int page,
            int size);

    CategoryResponse updateCategory(
            Long id,
            CategoryRequest request);

    void deactivateCategory(Long id);
}