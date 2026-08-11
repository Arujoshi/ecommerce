package com.ecommerce.product.dto;

import com.ecommerce.product.model.Category;
import com.ecommerce.product.model.Product;
import com.ecommerce.product.model.Shop;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Map;

public final class Dtos {

    private Dtos() {}

    // ---------- Shops ----------

    public record ShopRequest(
            @NotBlank @Size(max = 100) String name,
            @Size(max = 2000) String description) {}

    public record ShopResponse(Long id, Long ownerId, String name, String description,
                               Shop.Status status, Instant createdAt) {
        public static ShopResponse from(Shop s) {
            return new ShopResponse(s.getId(), s.getOwnerId(), s.getName(), s.getDescription(),
                    s.getStatus(), s.getCreatedAt());
        }
    }

    // ---------- Categories ----------

    public record CategoryResponse(Long id, String name) {
        public static CategoryResponse from(Category c) {
            return new CategoryResponse(c.getId(), c.getName());
        }
    }

    // ---------- Products ----------

    public record ProductRequest(
            @NotBlank @Size(max = 150) String name,
            @Size(max = 5000) String description,
            @NotNull @DecimalMin(value = "0.01") BigDecimal price,
            @NotNull @Min(0) Integer stock,
            @NotNull Long categoryId,
            @Size(max = 500) String imageUrl) {}

    public record ProductResponse(Long id, String name, String description, BigDecimal price,
                                  Integer stock, String imageUrl, boolean active,
                                  Long categoryId, String categoryName,
                                  Long shopId, String shopName, Instant createdAt) {
        public static ProductResponse from(Product p) {
            return new ProductResponse(p.getId(), p.getName(), p.getDescription(), p.getPrice(),
                    p.getStock(), p.getImageUrl(), p.isActive(),
                    p.getCategory().getId(), p.getCategory().getName(),
                    p.getShop().getId(), p.getShop().getName(), p.getCreatedAt());
        }
    }

    // ---------- Internal (order-service <-> product-service) ----------

    public record CartItem(@NotNull Long productId, @NotNull @Min(1) Integer quantity) {}

    public record PricedItem(Long productId, String name, BigDecimal unitPrice, Long shopId,
                             Integer quantity) {}

    public record ValidateResponse(boolean ok, List<PricedItem> items, List<String> problems) {}

    // ---------- Admin ----------

    public record CatalogStats(long totalShops, long totalProducts,
                               Map<String, Long> productsPerCategory) {}
}
