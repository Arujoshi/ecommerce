package com.ecommerce.product.controller;

import com.ecommerce.product.dto.Dtos.ProductRequest;
import com.ecommerce.product.dto.Dtos.ProductResponse;
import com.ecommerce.product.dto.Dtos.ShopRequest;
import com.ecommerce.product.dto.Dtos.ShopResponse;
import com.ecommerce.product.service.ProductService;
import com.ecommerce.product.service.ShopService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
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
@RequestMapping("/api")
public class ShopOwnerController {

    private final ShopService shopService;
    private final ProductService productService;

    public ShopOwnerController(ShopService shopService, ProductService productService) {
        this.shopService = shopService;
        this.productService = productService;
    }

    // ---------- Shop ----------

    @PostMapping("/shops")
    public ResponseEntity<ShopResponse> createShop(@RequestHeader("X-User-Id") Long userId,
                                                   @Valid @RequestBody ShopRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(shopService.create(userId, request));
    }

    @GetMapping("/shops/my")
    public ShopResponse myShop(@RequestHeader("X-User-Id") Long userId) {
        return shopService.myShop(userId);
    }

    @PutMapping("/shops/my")
    public ShopResponse updateShop(@RequestHeader("X-User-Id") Long userId,
                                   @Valid @RequestBody ShopRequest request) {
        return shopService.update(userId, request);
    }

    @GetMapping("/shops/my/products")
    public List<ProductResponse> myProducts(@RequestHeader("X-User-Id") Long userId) {
        return productService.myProducts(userId);
    }

    // ---------- Products ----------

    @PostMapping("/products")
    public ResponseEntity<ProductResponse> createProduct(@RequestHeader("X-User-Id") Long userId,
                                                         @Valid @RequestBody ProductRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(productService.create(userId, request));
    }

    @PutMapping("/products/{id}")
    public ProductResponse updateProduct(@RequestHeader("X-User-Id") Long userId,
                                         @PathVariable Long id,
                                         @Valid @RequestBody ProductRequest request) {
        return productService.update(userId, id, request);
    }

    @PutMapping("/products/{id}/restore")
    public ProductResponse restoreProduct(@RequestHeader("X-User-Id") Long userId,
                                          @PathVariable Long id) {
        return productService.restore(userId, id);
    }

    @DeleteMapping("/products/{id}")
    public ResponseEntity<Void> deleteProduct(@RequestHeader("X-User-Id") Long userId,
                                              @RequestHeader("X-User-Role") String role,
                                              @PathVariable Long id) {
        productService.softDelete(id, userId, "ADMIN".equals(role));
        return ResponseEntity.noContent().build();
    }
}
