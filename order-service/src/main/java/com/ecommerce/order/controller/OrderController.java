package com.ecommerce.order.controller;

import com.ecommerce.order.dto.Dtos.CheckoutRequest;
import com.ecommerce.order.dto.Dtos.CheckoutResponse;
import com.ecommerce.order.dto.Dtos.OrderResponse;
import com.ecommerce.order.dto.Dtos.StatusUpdateRequest;
import com.ecommerce.order.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping("/checkout")
    public ResponseEntity<CheckoutResponse> checkout(@RequestHeader("X-User-Id") Long userId,
                                                     @Valid @RequestBody CheckoutRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(orderService.checkout(userId, request));
    }

    @PostMapping("/{id}/confirm-payment")
    public OrderResponse confirmPayment(@RequestHeader("X-User-Id") Long userId,
                                        @PathVariable Long id) {
        return orderService.confirmPayment(userId, id);
    }

    @GetMapping("/my")
    public List<OrderResponse> myOrders(@RequestHeader("X-User-Id") Long userId) {
        return orderService.myOrders(userId);
    }

    @GetMapping("/shop")
    public List<OrderResponse> shopOrders(@RequestHeader("X-User-Id") Long userId) {
        return orderService.shopOrders(userId);
    }

    @GetMapping("/{id}")
    public OrderResponse getOrder(@RequestHeader("X-User-Id") Long userId,
                                  @RequestHeader("X-User-Role") String role,
                                  @PathVariable Long id) {
        return orderService.getOrder(id, userId, role);
    }

    @PutMapping("/{id}/status")
    public OrderResponse updateStatus(@RequestHeader("X-User-Id") Long userId,
                                      @RequestHeader("X-User-Role") String role,
                                      @PathVariable Long id,
                                      @Valid @RequestBody StatusUpdateRequest request) {
        return orderService.updateStatus(id, userId, role, request.status());
    }
}
