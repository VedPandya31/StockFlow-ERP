package com.stock.mapper;

import com.stock.dto.category.CategoryRequest;
import com.stock.dto.category.CategoryResponse;
import com.stock.entity.Category;
import org.springframework.stereotype.Component;

@Component
public class CategoryMapper {

    public Category toEntity(CategoryRequest request) {

        return Category.builder()
                .name(request.getName())
                .description(request.getDescription())
                .build();
    }

    public CategoryResponse toResponse(Category category) {

        return CategoryResponse.builder()
                .id(category.getId())
                .name(category.getName())
                .description(category.getDescription())
                .active(category.getActive())
                .createdAt(category.getCreatedAt())
                .updatedAt(category.getUpdatedAt())
                .build();
    }

    public void updateEntity(
            Category category,
            CategoryRequest request) {

        category.setName(request.getName());
        category.setDescription(request.getDescription());
    }
}