package com.ecommerce.product.service;

import com.ecommerce.product.dto.Dtos.ProductRequest;
import com.ecommerce.product.dto.Dtos.ProductResponse;
import com.ecommerce.product.exception.ApiException;
import com.ecommerce.product.model.Category;
import com.ecommerce.product.model.Product;
import com.ecommerce.product.model.Shop;
import com.ecommerce.product.repository.CategoryRepository;
import com.ecommerce.product.repository.ProductRepository;
import jakarta.persistence.criteria.JoinType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final ShopService shopService;

    public ProductService(ProductRepository productRepository, CategoryRepository categoryRepository,
                          ShopService shopService) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.shopService = shopService;
    }

    // ---------- Public browsing ----------

    @Transactional(readOnly = true)
    public Page<ProductResponse> browse(String search, Long categoryId, BigDecimal minPrice,
                                        BigDecimal maxPrice, String sort, int page, int size) {
        List<Specification<Product>> specs = new ArrayList<>();
        specs.add((root, q, cb) -> cb.isTrue(root.get("active")));
        specs.add((root, q, cb) -> cb.equal(
                root.join("shop", JoinType.INNER).get("status"), Shop.Status.ACTIVE));

        if (search != null && !search.isBlank()) {
            String like = "%" + search.trim().toLowerCase() + "%";
            specs.add((root, q, cb) -> cb.or(
                    cb.like(cb.lower(root.get("name")), like),
                    cb.like(cb.lower(root.get("description")), like)));
        }
        if (categoryId != null) {
            specs.add((root, q, cb) -> cb.equal(root.get("category").get("id"), categoryId));
        }
        if (minPrice != null) {
            specs.add((root, q, cb) -> cb.greaterThanOrEqualTo(root.get("price"), minPrice));
        }
        if (maxPrice != null) {
            specs.add((root, q, cb) -> cb.lessThanOrEqualTo(root.get("price"), maxPrice));
        }

        Sort sortOrder = switch (sort == null ? "newest" : sort) {
            case "price_asc" -> Sort.by(Sort.Direction.ASC, "price");
            case "price_desc" -> Sort.by(Sort.Direction.DESC, "price");
            case "name" -> Sort.by(Sort.Direction.ASC, "name");
            default -> Sort.by(Sort.Direction.DESC, "createdAt");
        };
        Pageable pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 60), sortOrder);

        return productRepository.findAll(Specification.allOf(specs), pageable)
                .map(ProductResponse::from);
    }

    @Transactional(readOnly = true)
    public ProductResponse getPublic(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Product not found"));
        if (!product.isActive() || product.getShop().getStatus() != Shop.Status.ACTIVE) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Product not found");
        }
        return ProductResponse.from(product);
    }

    // ---------- Shop-owner CRUD ----------

    @Transactional(readOnly = true)
    public List<ProductResponse> myProducts(Long ownerId) {
        Shop shop = shopService.getByOwner(ownerId);
        return productRepository.findByShopIdOrderByCreatedAtDesc(shop.getId())
                .stream().map(ProductResponse::from).toList();
    }

    @Transactional
    public ProductResponse create(Long ownerId, ProductRequest request) {
        Shop shop = shopService.getByOwner(ownerId);
        Product product = new Product();
        product.setShop(shop);
        applyRequest(product, request);
        return ProductResponse.from(productRepository.save(product));
    }

    @Transactional
    public ProductResponse update(Long ownerId, Long productId, ProductRequest request) {
        Product product = ownedProduct(ownerId, productId);
        applyRequest(product, request);
        return ProductResponse.from(productRepository.save(product));
    }

    @Transactional
    public void softDelete(Long productId, Long userId, boolean isAdmin) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Product not found"));
        if (!isAdmin && !product.getShop().getOwnerId().equals(userId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "This product does not belong to your shop");
        }
        product.setActive(false);
        productRepository.save(product);
    }

    @Transactional
    public ProductResponse restore(Long ownerId, Long productId) {
        Product product = ownedProduct(ownerId, productId);
        product.setActive(true);
        return ProductResponse.from(productRepository.save(product));
    }

    private Product ownedProduct(Long ownerId, Long productId) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Product not found"));
        if (!product.getShop().getOwnerId().equals(ownerId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "This product does not belong to your shop");
        }
        return product;
    }

    private void applyRequest(Product product, ProductRequest request) {
        Category category = categoryRepository.findById(request.categoryId())
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Unknown category"));
        product.setName(request.name().trim());
        product.setDescription(request.description());
        product.setPrice(request.price());
        product.setStock(request.stock());
        product.setCategory(category);
        product.setImageUrl(request.imageUrl() == null || request.imageUrl().isBlank()
                ? null : request.imageUrl().trim());
    }
}
