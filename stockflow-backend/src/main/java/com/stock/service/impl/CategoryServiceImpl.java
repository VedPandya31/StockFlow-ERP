package com.stock.service.impl;

import com.stock.dto.category.CategoryRequest;
import com.stock.dto.category.CategoryResponse;
import com.stock.entity.Category;
import com.stock.exception.DuplicateResourceException;
import com.stock.exception.ResourceNotFoundException;
import com.stock.mapper.CategoryMapper;
import com.stock.repository.CategoryRepository;
import com.stock.service.CategoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class CategoryServiceImpl implements CategoryService {

    private final CategoryRepository categoryRepository;
    private final CategoryMapper categoryMapper;

    @Override
    public CategoryResponse createCategory(
            CategoryRequest request) {

        if (categoryRepository.existsByNameIgnoreCase(
                request.getName())) {

            throw new DuplicateResourceException(
                    "Category already exists: "
                            + request.getName());
        }

        Category category =
                categoryMapper.toEntity(request);

        Category savedCategory =
                categoryRepository.save(category);

        return categoryMapper.toResponse(savedCategory);
    }

    @Override
    public Page<CategoryResponse> getAllCategories(
            int page,
            int size,
            String sortBy,
            String direction) {

        Sort sort = direction.equalsIgnoreCase("desc")
                ? Sort.by(sortBy).descending()
                : Sort.by(sortBy).ascending();

        Pageable pageable =
                PageRequest.of(page, size, sort);

        return categoryRepository
                .findAll(pageable)
                .map(categoryMapper::toResponse);
    }

    @Override
    public CategoryResponse getCategoryById(Long id) {

        Category category =
                categoryRepository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Category not found with id: " + id));

        return categoryMapper.toResponse(category);
    }

    @Override
    public Page<CategoryResponse> searchCategories(
            String keyword,
            int page,
            int size) {

        Pageable pageable =
                PageRequest.of(page, size);

        return categoryRepository
                .findByNameContainingIgnoreCase(
                        keyword,
                        pageable)
                .map(categoryMapper::toResponse);
    }

    @Override
    public CategoryResponse updateCategory(
            Long id,
            CategoryRequest request) {

        Category category =
                categoryRepository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Category not found with id: " + id));

        categoryMapper.updateEntity(
                category,
                request);

        return categoryMapper.toResponse(
                categoryRepository.save(category));
    }

    @Override
    public void deactivateCategory(Long id) {

        Category category =
                categoryRepository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Category not found with id: " + id));

        category.setActive(false);

        categoryRepository.save(category);
    }
}