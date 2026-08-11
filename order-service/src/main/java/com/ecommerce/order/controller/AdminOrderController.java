package com.ecommerce.order.controller;

import com.ecommerce.order.dto.Dtos.OrderResponse;
import com.ecommerce.order.dto.Dtos.OrderStats;
import com.ecommerce.order.model.Order;
import com.ecommerce.order.service.OrderService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class AdminOrderController {

    private final OrderService orderService;

    public AdminOrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @GetMapping("/orders")
    public List<OrderResponse> orders(@RequestParam(required = false) Order.Status status) {
        return orderService.allOrders(status);
    }

    @GetMapping("/stats/orders")
    public OrderStats stats() {
        return orderService.stats();
    }
}
