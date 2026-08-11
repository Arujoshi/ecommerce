package com.ecommerce.product.service;

import com.ecommerce.product.dto.Dtos.CartItem;
import com.ecommerce.product.dto.Dtos.PricedItem;
import com.ecommerce.product.dto.Dtos.ValidateResponse;
import com.ecommerce.product.model.Product;
import com.ecommerce.product.model.Shop;
import com.ecommerce.product.repository.ProductRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
public class InternalProductService {

    private static final Logger log = LoggerFactory.getLogger(InternalProductService.class);

    private final ProductRepository productRepository;

    public InternalProductService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    /**
     * Returns authoritative prices/names for a cart. The order service never
     * trusts client-side prices.
     */
    @Transactional(readOnly = true)
    public ValidateResponse validateAndPrice(List<CartItem> items) {
        List<PricedItem> priced = new ArrayList<>();
        List<String> problems = new ArrayList<>();

        for (CartItem item : items) {
            Product product = productRepository.findById(item.productId()).orElse(null);
            if (product == null || !product.isActive()
                    || product.getShop().getStatus() != Shop.Status.ACTIVE) {
                problems.add("Product " + item.productId() + " is no longer available");
                continue;
            }
            if (product.getStock() < item.quantity()) {
                problems.add("Only " + product.getStock() + " left of \"" + product.getName() + "\"");
                continue;
            }
            priced.add(new PricedItem(product.getId(), product.getName(), product.getPrice(),
                    product.getShop().getId(), item.quantity()));
        }
        return new ValidateResponse(problems.isEmpty(), priced, problems);
    }

    /**
     * Atomic conditional decrement; a row is only updated when enough stock
     * remains, so concurrent checkouts cannot oversell.
     */
    @Transactional
    public ValidateResponse decrementStock(List<CartItem> items) {
        List<String> problems = new ArrayList<>();
        for (CartItem item : items) {
            int updated = productRepository.decrementStock(item.productId(), item.quantity());
            if (updated == 0) {
                problems.add("Could not reserve stock for product " + item.productId());
                log.warn("Stock decrement failed for product {} (qty {})", item.productId(), item.quantity());
            }
        }
        return new ValidateResponse(problems.isEmpty(), List.of(), problems);
    }
}
