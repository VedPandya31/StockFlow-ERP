    package com.stock.controller;

    import com.stock.dto.category.CategoryRequest;
    import com.stock.dto.category.CategoryResponse;
    import com.stock.service.CategoryService;
    import jakarta.validation.Valid;
    import lombok.RequiredArgsConstructor;
    import org.springframework.data.domain.Page;
    import org.springframework.http.HttpStatus;
    import org.springframework.http.ResponseEntity;
    import org.springframework.web.bind.annotation.*;

    @RestController
    @RequestMapping("/api/categories")
    @RequiredArgsConstructor
    public class CategoryController {

        private final CategoryService categoryService;

        @PostMapping
        public ResponseEntity<CategoryResponse> createCategory(
                @Valid @RequestBody CategoryRequest request) {

            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(categoryService.createCategory(request));
        }

        @GetMapping
        public ResponseEntity<Page<CategoryResponse>> getAllCategories(
                @RequestParam(defaultValue = "0") int page,
                @RequestParam(defaultValue = "10") int size,
                @RequestParam(defaultValue = "id") String sortBy,
                @RequestParam(defaultValue = "asc") String direction) {

            return ResponseEntity.ok(
                    categoryService.getAllCategories(
                            page,
                            size,
                            sortBy,
                            direction));
        }

        @GetMapping("/{id}")
        public ResponseEntity<CategoryResponse> getCategoryById(
                @PathVariable Long id) {

            return ResponseEntity.ok(
                    categoryService.getCategoryById(id));
        }

        @GetMapping("/search")
        public ResponseEntity<Page<CategoryResponse>> searchCategories(
                @RequestParam String keyword,
                @RequestParam(defaultValue = "0") int page,
                @RequestParam(defaultValue = "10") int size) {

            return ResponseEntity.ok(
                    categoryService.searchCategories(
                            keyword,
                            page,
                            size));
        }

        @PutMapping("/{id}")
        public ResponseEntity<CategoryResponse> updateCategory(
                @PathVariable Long id,
                @Valid @RequestBody CategoryRequest request) {

            return ResponseEntity.ok(
                    categoryService.updateCategory(
                            id,
                            request));
        }

        @PatchMapping("/{id}/deactivate")
        public ResponseEntity<Void> deactivateCategory(
                @PathVariable Long id) {

            categoryService.deactivateCategory(id);

            return ResponseEntity.noContent().build();
        }
    }