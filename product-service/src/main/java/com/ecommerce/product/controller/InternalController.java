package com.ecommerce.product.controller;

import com.ecommerce.product.dto.Dtos.CartItem;
import com.ecommerce.product.dto.Dtos.ShopResponse;
import com.ecommerce.product.dto.Dtos.ValidateResponse;
import com.ecommerce.product.exception.ApiException;
import com.ecommerce.product.repository.ShopRepository;
import com.ecommerce.product.service.InternalProductService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * Service-to-service endpoints. Not routed by the API gateway and guarded by
 * {@link com.ecommerce.product.security.InternalTokenFilter}.
 */
@RestController
@RequestMapping("/internal")
public class InternalController {

    private final InternalProductService internalProductService;
    private final ShopRepository shopRepository;

    public InternalController(InternalProductService internalProductService,
                              ShopRepository shopRepository) {
        this.internalProductService = internalProductService;
        this.shopRepository = shopRepository;
    }

    @PostMapping("/products/validate-and-price")
    public ValidateResponse validateAndPrice(@Valid @RequestBody List<CartItem> items) {
        return internalProductService.validateAndPrice(items);
    }

    @PostMapping("/products/decrement-stock")
    public ValidateResponse decrementStock(@Valid @RequestBody List<CartItem> items) {
        return internalProductService.decrementStock(items);
    }

    @GetMapping("/shops/by-owner/{ownerId}")
    public ShopResponse shopByOwner(@PathVariable Long ownerId) {
        return shopRepository.findByOwnerId(ownerId)
                .map(ShopResponse::from)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Shop not found for owner"));
    }
}
