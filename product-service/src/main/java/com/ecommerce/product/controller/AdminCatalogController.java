package com.ecommerce.product.controller;

import com.ecommerce.product.dto.Dtos.CatalogStats;
import com.ecommerce.product.dto.Dtos.ProductResponse;
import com.ecommerce.product.dto.Dtos.ShopResponse;
import com.ecommerce.product.model.Shop;
import com.ecommerce.product.service.AdminCatalogService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class AdminCatalogController {

    private final AdminCatalogService adminCatalogService;

    public AdminCatalogController(AdminCatalogService adminCatalogService) {
        this.adminCatalogService = adminCatalogService;
    }

    @GetMapping("/shops")
    public List<ShopResponse> shops() {
        return adminCatalogService.listShops();
    }

    @PutMapping("/shops/{id}/status")
    public ShopResponse setShopStatus(@PathVariable Long id, @RequestParam Shop.Status status) {
        return adminCatalogService.setShopStatus(id, status);
    }

    @GetMapping("/products")
    public List<ProductResponse> products() {
        return adminCatalogService.listAllProducts();
    }

    @GetMapping("/stats/catalog")
    public CatalogStats stats() {
        return adminCatalogService.stats();
    }
}
