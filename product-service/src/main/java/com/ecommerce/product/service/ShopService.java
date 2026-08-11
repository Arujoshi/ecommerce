package com.ecommerce.product.service;

import com.ecommerce.product.dto.Dtos.ShopRequest;
import com.ecommerce.product.dto.Dtos.ShopResponse;
import com.ecommerce.product.exception.ApiException;
import com.ecommerce.product.model.Shop;
import com.ecommerce.product.repository.ShopRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ShopService {

    private final ShopRepository shopRepository;

    public ShopService(ShopRepository shopRepository) {
        this.shopRepository = shopRepository;
    }

    @Transactional
    public ShopResponse create(Long ownerId, ShopRequest request) {
        if (shopRepository.existsByOwnerId(ownerId)) {
            throw new ApiException(HttpStatus.CONFLICT, "You already have a shop");
        }
        Shop shop = new Shop();
        shop.setOwnerId(ownerId);
        shop.setName(request.name().trim());
        shop.setDescription(request.description());
        return ShopResponse.from(shopRepository.save(shop));
    }

    @Transactional(readOnly = true)
    public ShopResponse myShop(Long ownerId) {
        return ShopResponse.from(getByOwner(ownerId));
    }

    @Transactional
    public ShopResponse update(Long ownerId, ShopRequest request) {
        Shop shop = getByOwner(ownerId);
        shop.setName(request.name().trim());
        shop.setDescription(request.description());
        return ShopResponse.from(shopRepository.save(shop));
    }

    Shop getByOwner(Long ownerId) {
        return shopRepository.findByOwnerId(ownerId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "You have not created a shop yet"));
    }
}
