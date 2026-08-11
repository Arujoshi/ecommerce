package com.ecommerce.order.dto;

import com.ecommerce.order.model.Order;
import com.ecommerce.order.model.OrderItem;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Map;

public final class Dtos {

    private Dtos() {}

    // ---------- Checkout ----------

    public record CartItem(@NotNull Long productId, @NotNull @Min(1) Integer quantity) {}

    public record ShippingInfo(
            @NotBlank @Size(max = 100) String name,
            @NotBlank @Size(max = 255) String address,
            @NotBlank @Size(max = 100) String city,
            @NotBlank @Size(max = 20) String zip) {}

    public record CheckoutRequest(
            @NotEmpty @Valid List<CartItem> items,
            @NotNull @Valid ShippingInfo shipping) {}

    public record CheckoutResponse(Long orderId, String clientSecret, BigDecimal totalAmount,
                                   String paymentMode) {}

    // ---------- Orders ----------

    public record OrderItemResponse(Long productId, Long shopId, String productName,
                                    BigDecimal unitPrice, Integer quantity) {
        public static OrderItemResponse from(OrderItem i) {
            return new OrderItemResponse(i.getProductId(), i.getShopId(), i.getProductName(),
                    i.getUnitPrice(), i.getQuantity());
        }
    }

    public record OrderResponse(Long id, Long buyerId, BigDecimal totalAmount, Order.Status status,
                                String shippingName, String shippingAddress, String shippingCity,
                                String shippingZip, List<OrderItemResponse> items,
                                Instant createdAt, Instant updatedAt) {
        public static OrderResponse from(Order o) {
            return new OrderResponse(o.getId(), o.getBuyerId(), o.getTotalAmount(), o.getStatus(),
                    o.getShippingName(), o.getShippingAddress(), o.getShippingCity(), o.getShippingZip(),
                    o.getItems().stream().map(OrderItemResponse::from).toList(),
                    o.getCreatedAt(), o.getUpdatedAt());
        }

        /** Variant for shop owners: only the items belonging to their shop. */
        public static OrderResponse forShop(Order o, Long shopId) {
            return new OrderResponse(o.getId(), o.getBuyerId(), o.getTotalAmount(), o.getStatus(),
                    o.getShippingName(), o.getShippingAddress(), o.getShippingCity(), o.getShippingZip(),
                    o.getItems().stream().filter(i -> i.getShopId().equals(shopId))
                            .map(OrderItemResponse::from).toList(),
                    o.getCreatedAt(), o.getUpdatedAt());
        }
    }

    public record StatusUpdateRequest(@NotNull Order.Status status) {}

    // ---------- Stats ----------

    public record OrderStats(long totalOrders, BigDecimal totalRevenue,
                             Map<String, Long> ordersByStatus) {}

    // ---------- Internal DTOs (product-service contracts) ----------

    public record PricedItem(Long productId, String name, BigDecimal unitPrice, Long shopId,
                             Integer quantity) {}

    public record ValidateResponse(boolean ok, List<PricedItem> items, List<String> problems) {}

    public record ShopInfo(Long id, Long ownerId, String name, String description,
                           String status, Instant createdAt) {}
}
