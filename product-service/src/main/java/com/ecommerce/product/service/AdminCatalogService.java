package com.ecommerce.product.service;

import com.ecommerce.product.dto.Dtos.CatalogStats;
import com.ecommerce.product.dto.Dtos.ProductResponse;
import com.ecommerce.product.dto.Dtos.ShopResponse;
import com.ecommerce.product.exception.ApiException;
import com.ecommerce.product.model.Shop;
import com.ecommerce.product.repository.ProductRepository;
import com.ecommerce.product.repository.ShopRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class AdminCatalogService {

    private final ShopRepository shopRepository;
    private final ProductRepository productRepository;

    public AdminCatalogService(ShopRepository shopRepository, ProductRepository productRepository) {
        this.shopRepository = shopRepository;
        this.productRepository = productRepository;
    }

    @Transactional(readOnly = true)
    public List<ShopResponse> listShops() {
        return shopRepository.findAll().stream().map(ShopResponse::from).toList();
    }

    @Transactional
    public ShopResponse setShopStatus(Long shopId, Shop.Status status) {
        Shop shop = shopRepository.findById(shopId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Shop not found"));
        shop.setStatus(status);
        return ShopResponse.from(shopRepository.save(shop));
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> listAllProducts() {
        return productRepository.findAll().stream().map(ProductResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public CatalogStats stats() {
        Map<String, Long> perCategory = new LinkedHashMap<>();
        for (Object[] row : productRepository.countByCategory()) {
            perCategory.put((String) row[0], (Long) row[1]);
        }
        return new CatalogStats(shopRepository.count(), productRepository.count(), perCategory);
    }
}
