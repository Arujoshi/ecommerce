package com.ecommerce.order.service;

import com.ecommerce.order.exception.ApiException;
import com.stripe.Stripe;
import com.stripe.exception.StripeException;
import com.stripe.model.PaymentIntent;
import com.stripe.param.PaymentIntentCreateParams;
import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;

/**
 * Stripe PaymentIntent integration. In "mock" mode (dev/demo only) no gateway
 * is called and payment always succeeds - useful on machines without Stripe
 * keys. The frontend detects mock client secrets and skips Stripe Elements.
 */
@Service
public class PaymentService {

    public static final String MOCK_SECRET_PREFIX = "mock_secret_";

    private static final Logger log = LoggerFactory.getLogger(PaymentService.class);

    private final String mode;
    private final String stripeSecretKey;

    public PaymentService(@Value("${app.payments.mode}") String mode,
                          @Value("${app.payments.stripe-secret-key}") String stripeSecretKey) {
        this.mode = mode;
        this.stripeSecretKey = stripeSecretKey;
    }

    @PostConstruct
    void init() {
        if (isMock()) {
            log.warn("Payments are in MOCK mode - no real gateway is called. DEV/DEMO ONLY.");
        } else {
            Stripe.apiKey = stripeSecretKey;
        }
    }

    public boolean isMock() {
        return "mock".equalsIgnoreCase(mode);
    }

    public record PaymentIntentResult(String paymentIntentId, String clientSecret) {}

    public PaymentIntentResult createPaymentIntent(Long orderId, BigDecimal totalAmount) {
        if (isMock()) {
            return new PaymentIntentResult("mock_pi_" + orderId, MOCK_SECRET_PREFIX + orderId);
        }
        if (stripeSecretKey == null || stripeSecretKey.contains("REPLACE_ME")) {
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE,
                    "Stripe is not configured. Set STRIPE_SECRET_KEY or PAYMENTS_MODE=mock.");
        }
        try {
            PaymentIntentCreateParams params = PaymentIntentCreateParams.builder()
                    .setAmount(toCents(totalAmount))
                    .setCurrency("usd")
                    .putMetadata("orderId", String.valueOf(orderId))
                    .setAutomaticPaymentMethods(PaymentIntentCreateParams.AutomaticPaymentMethods
                            .builder().setEnabled(true).build())
                    .build();
            PaymentIntent intent = PaymentIntent.create(params);
            return new PaymentIntentResult(intent.getId(), intent.getClientSecret());
        } catch (StripeException e) {
            log.error("Stripe PaymentIntent creation failed", e);
            throw new ApiException(HttpStatus.BAD_GATEWAY, "Payment provider error: " + e.getMessage());
        }
    }

    /**
     * Server-side verification - never trusts the frontend's claim that
     * payment succeeded.
     */
    public void verifyPaymentSucceeded(String paymentIntentId, BigDecimal expectedAmount) {
        if (isMock()) {
            if (paymentIntentId == null || !paymentIntentId.startsWith("mock_pi_")) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid mock payment reference");
            }
            return;
        }
        try {
            PaymentIntent intent = PaymentIntent.retrieve(paymentIntentId);
            if (!"succeeded".equals(intent.getStatus())) {
                throw new ApiException(HttpStatus.PAYMENT_REQUIRED,
                        "Payment has not completed (status: " + intent.getStatus() + ")");
            }
            if (intent.getAmount() == null || intent.getAmount() != toCents(expectedAmount)) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Payment amount mismatch");
            }
        } catch (StripeException e) {
            log.error("Stripe PaymentIntent verification failed", e);
            throw new ApiException(HttpStatus.BAD_GATEWAY, "Could not verify payment: " + e.getMessage());
        }
    }

    private long toCents(BigDecimal amount) {
        return amount.movePointRight(2).longValueExact();
    }
}
