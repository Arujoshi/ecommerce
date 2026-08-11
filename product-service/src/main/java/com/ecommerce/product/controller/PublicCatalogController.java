package com.ecommerce.product.controller;

import com.ecommerce.product.dto.Dtos.CategoryResponse;
import com.ecommerce.product.dto.Dtos.ProductResponse;
import com.ecommerce.product.repository.CategoryRepository;
import com.ecommerce.product.service.ProductService;
import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api")
public class PublicCatalogController {

    private final ProductService productService;
    private final CategoryRepository categoryRepository;

    public PublicCatalogController(ProductService productService, CategoryRepository categoryRepository) {
        this.productService = productService;
        this.categoryRepository = categoryRepository;
    }

    @GetMapping("/products")
    public Page<ProductResponse> browse(@RequestParam(required = false) String search,
                                        @RequestParam(required = false) Long categoryId,
                                        @RequestParam(required = false) BigDecimal minPrice,
                                        @RequestParam(required = false) BigDecimal maxPrice,
                                        @RequestParam(required = false) String sort,
                                        @RequestParam(defaultValue = "0") int page,
                                        @RequestParam(defaultValue = "12") int size) {
        return productService.browse(search, categoryId, minPrice, maxPrice, sort, page, size);
    }

    @GetMapping("/products/{id}")
    public ProductResponse get(@PathVariable Long id) {
        return productService.getPublic(id);
    }

    @GetMapping("/categories")
    public List<CategoryResponse> categories() {
        return categoryRepository.findAll().stream().map(CategoryResponse::from).toList();
    }
}
