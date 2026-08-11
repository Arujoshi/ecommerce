package com.ecommerce.user.controller;

import com.ecommerce.user.dto.Dtos.UserResponse;
import com.ecommerce.user.dto.Dtos.UserStats;
import com.ecommerce.user.model.Role;
import com.ecommerce.user.model.UserStatus;
import com.ecommerce.user.service.AdminUserService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class AdminUserController {

    private final AdminUserService adminUserService;

    public AdminUserController(AdminUserService adminUserService) {
        this.adminUserService = adminUserService;
    }

    @GetMapping("/users")
    public List<UserResponse> listUsers(@RequestParam(required = false) Role role,
                                        @RequestParam(required = false) UserStatus status) {
        return adminUserService.listUsers(role, status);
    }

    @GetMapping("/users/pending")
    public List<UserResponse> pending() {
        return adminUserService.pendingShopOwners();
    }

    @PutMapping("/users/{id}/approve")
    public UserResponse approve(@PathVariable Long id) {
        return adminUserService.approve(id);
    }

    @PutMapping("/users/{id}/reject")
    public UserResponse reject(@PathVariable Long id) {
        return adminUserService.reject(id);
    }

    @PutMapping("/users/{id}/toggle-active")
    public UserResponse toggleActive(@PathVariable Long id) {
        return adminUserService.toggleActive(id);
    }

    @GetMapping("/stats/users")
    public UserStats stats() {
        return adminUserService.stats();
    }
}
