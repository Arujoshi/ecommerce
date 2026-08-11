package com.ecommerce.order.client;

import com.ecommerce.order.dto.Dtos.CartItem;
import com.ecommerce.order.dto.Dtos.ShopInfo;
import com.ecommerce.order.dto.Dtos.ValidateResponse;
import com.ecommerce.order.exception.ApiException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;

import java.util.List;

/**
 * REST client for product-service internal endpoints, authenticated with the
 * shared service-to-service token.
 */
@Component
public class ProductClient {

    private final RestClient restClient;

    public ProductClient(@Value("${app.product-service-url}") String baseUrl,
                         @Value("${app.internal-token}") String internalToken) {
        this.restClient = RestClient.builder()
                .baseUrl(baseUrl)
                .defaultHeader("X-Internal-Token", internalToken)
                .build();
    }

    public ValidateResponse validateAndPrice(List<CartItem> items) {
        try {
            return restClient.post()
                    .uri("/internal/products/validate-and-price")
                    .body(items)
                    .retrieve()
                    .body(ValidateResponse.class);
        } catch (RestClientResponseException e) {
            throw new ApiException(HttpStatus.BAD_GATEWAY, "Product service rejected the cart");
        } catch (Exception e) {
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "Product service is unavailable");
        }
    }

    public ValidateResponse decrementStock(List<CartItem> items) {
        return restClient.post()
                .uri("/internal/products/decrement-stock")
                .body(items)
                .retrieve()
                .body(ValidateResponse.class);
    }

    public ShopInfo shopByOwner(Long ownerId) {
        try {
            return restClient.get()
                    .uri("/internal/shops/by-owner/{ownerId}", ownerId)
                    .retrieve()
                    .body(ShopInfo.class);
        } catch (RestClientResponseException e) {
            if (e.getStatusCode().value() == 404) {
                throw new ApiException(HttpStatus.NOT_FOUND, "You have not created a shop yet");
            }
            throw new ApiException(HttpStatus.BAD_GATEWAY, "Product service error");
        } catch (ApiException e) {
            throw e;
        } catch (Exception e) {
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "Product service is unavailable");
        }
    }
}
