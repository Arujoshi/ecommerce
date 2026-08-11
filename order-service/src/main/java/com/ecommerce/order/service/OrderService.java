package com.ecommerce.order.service;

import com.ecommerce.order.client.ProductClient;
import com.ecommerce.order.dto.Dtos.CartItem;
import com.ecommerce.order.dto.Dtos.CheckoutRequest;
import com.ecommerce.order.dto.Dtos.CheckoutResponse;
import com.ecommerce.order.dto.Dtos.OrderResponse;
import com.ecommerce.order.dto.Dtos.OrderStats;
import com.ecommerce.order.dto.Dtos.PricedItem;
import com.ecommerce.order.dto.Dtos.ValidateResponse;
import com.ecommerce.order.exception.ApiException;
import com.ecommerce.order.model.Order;
import com.ecommerce.order.model.OrderItem;
import com.ecommerce.order.repository.OrderRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
public class OrderService {

    private static final Logger log = LoggerFactory.getLogger(OrderService.class);

    private static final Map<Order.Status, Set<Order.Status>> ALLOWED_TRANSITIONS = Map.of(
            Order.Status.PAID, Set.of(Order.Status.SHIPPED),
            Order.Status.SHIPPED, Set.of(Order.Status.DELIVERED));

    private final OrderRepository orderRepository;
    private final ProductClient productClient;
    private final PaymentService paymentService;

    public OrderService(OrderRepository orderRepository, ProductClient productClient,
                        PaymentService paymentService) {
        this.orderRepository = orderRepository;
        this.productClient = productClient;
        this.paymentService = paymentService;
    }

    // ---------- Buyer ----------

    @Transactional
    public CheckoutResponse checkout(Long buyerId, CheckoutRequest request) {
        ValidateResponse validated = productClient.validateAndPrice(request.items());
        if (!validated.ok()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, String.join("; ", validated.problems()));
        }

        BigDecimal total = validated.items().stream()
                .map(i -> i.unitPrice().multiply(BigDecimal.valueOf(i.quantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Order order = new Order();
        order.setBuyerId(buyerId);
        order.setTotalAmount(total);
        order.setShippingName(request.shipping().name().trim());
        order.setShippingAddress(request.shipping().address().trim());
        order.setShippingCity(request.shipping().city().trim());
        order.setShippingZip(request.shipping().zip().trim());
        for (PricedItem item : validated.items()) {
            OrderItem orderItem = new OrderItem();
            orderItem.setProductId(item.productId());
            orderItem.setShopId(item.shopId());
            orderItem.setProductName(item.name());
            orderItem.setUnitPrice(item.unitPrice());
            orderItem.setQuantity(item.quantity());
            order.addItem(orderItem);
        }
        order = orderRepository.save(order);

        var intent = paymentService.createPaymentIntent(order.getId(), total);
        order.setPaymentIntentId(intent.paymentIntentId());
        orderRepository.save(order);

        return new CheckoutResponse(order.getId(), intent.clientSecret(), total,
                paymentService.isMock() ? "mock" : "stripe");
    }

    @Transactional
    public OrderResponse confirmPayment(Long buyerId, Long orderId) {
        Order order = ownOrder(buyerId, orderId);
        if (order.getStatus() == Order.Status.PAID) {
            return OrderResponse.from(order); // idempotent
        }
        if (order.getStatus() != Order.Status.PENDING) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Order is not awaiting payment");
        }

        paymentService.verifyPaymentSucceeded(order.getPaymentIntentId(), order.getTotalAmount());

        order.setStatus(Order.Status.PAID);
        orderRepository.save(order);

        List<CartItem> items = order.getItems().stream()
                .map(i -> new CartItem(i.getProductId(), i.getQuantity()))
                .toList();
        try {
            ValidateResponse result = productClient.decrementStock(items);
            if (!result.ok()) {
                log.warn("Stock decrement problems for order {}: {}", orderId, result.problems());
            }
        } catch (Exception e) {
            log.error("Stock decrement failed for order {} (order remains PAID)", orderId, e);
        }
        return OrderResponse.from(order);
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> myOrders(Long buyerId) {
        return orderRepository.findByBuyerIdOrderByCreatedAtDesc(buyerId)
                .stream().map(OrderResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public OrderResponse getOrder(Long orderId, Long userId, String role) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Order not found"));
        if ("ADMIN".equals(role) || order.getBuyerId().equals(userId)) {
            return OrderResponse.from(order);
        }
        if ("SHOP_OWNER".equals(role)) {
            Long shopId = productClient.shopByOwner(userId).id();
            boolean hasItems = order.getItems().stream().anyMatch(i -> i.getShopId().equals(shopId));
            if (hasItems) {
                return OrderResponse.forShop(order, shopId);
            }
        }
        throw new ApiException(HttpStatus.FORBIDDEN, "You cannot view this order");
    }

    // ---------- Shop owner ----------

    @Transactional(readOnly = true)
    public List<OrderResponse> shopOrders(Long ownerId) {
        Long shopId = productClient.shopByOwner(ownerId).id();
        return orderRepository.findByShopId(shopId).stream()
                .map(o -> OrderResponse.forShop(o, shopId))
                .toList();
    }

    @Transactional
    public OrderResponse updateStatus(Long orderId, Long userId, String role, Order.Status newStatus) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Order not found"));

        if ("SHOP_OWNER".equals(role)) {
            Long shopId = productClient.shopByOwner(userId).id();
            boolean hasItems = order.getItems().stream().anyMatch(i -> i.getShopId().equals(shopId));
            if (!hasItems) {
                throw new ApiException(HttpStatus.FORBIDDEN, "This order has no items from your shop");
            }
        } else if (!"ADMIN".equals(role)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Not allowed");
        }

        boolean allowed = ALLOWED_TRANSITIONS
                .getOrDefault(order.getStatus(), Set.of())
                .contains(newStatus);
        // Admin may additionally cancel unpaid orders.
        if (!allowed && "ADMIN".equals(role)
                && order.getStatus() == Order.Status.PENDING && newStatus == Order.Status.CANCELLED) {
            allowed = true;
        }
        if (!allowed) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "Cannot change status from " + order.getStatus() + " to " + newStatus);
        }

        order.setStatus(newStatus);
        return OrderResponse.from(orderRepository.save(order));
    }

    // ---------- Admin ----------

    @Transactional(readOnly = true)
    public List<OrderResponse> allOrders(Order.Status status) {
        List<Order> orders = status == null
                ? orderRepository.findAllByOrderByCreatedAtDesc()
                : orderRepository.findByStatusOrderByCreatedAtDesc(status);
        return orders.stream().map(OrderResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public OrderStats stats() {
        Map<String, Long> byStatus = new LinkedHashMap<>();
        for (Object[] row : orderRepository.countByStatus()) {
            byStatus.put(((Order.Status) row[0]).name(), (Long) row[1]);
        }
        return new OrderStats(orderRepository.count(), orderRepository.totalRevenue(), byStatus);
    }

    private Order ownOrder(Long buyerId, Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Order not found"));
        if (!order.getBuyerId().equals(buyerId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "This is not your order");
        }
        return order;
    }
}
