package com.ecommerce.product.config;

import com.ecommerce.product.model.Category;
import com.ecommerce.product.model.Product;
import com.ecommerce.product.model.Shop;
import com.ecommerce.product.repository.CategoryRepository;
import com.ecommerce.product.repository.ProductRepository;
import com.ecommerce.product.repository.ShopRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Configuration
public class DataSeeder {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private static final List<String> CATEGORIES = List.of(
            "Electronics", "Fashion", "Home & Living", "Beauty",
            "Sports", "Books", "Toys", "Groceries");

    @Bean
    public CommandLineRunner seedCatalog(CategoryRepository categories, ShopRepository shops,
                                         ProductRepository products) {
        return args -> {
            if (categories.count() == 0) {
                categories.saveAll(CATEGORIES.stream().map(Category::new).toList());
                log.info("Seeded {} categories", CATEGORIES.size());
            }
            if (shops.count() > 0) {
                return;
            }

            Map<String, Category> byName = categories.findAll().stream()
                    .collect(Collectors.toMap(Category::getName, c -> c));

            // Owner ids 2 and 3 match the demo shop owners seeded by user-service.
            Shop aurora = shop(shops, 2L, "Aurora Boutique",
                    "Hand-picked fashion, beauty and lifestyle pieces in soft pastel tones.");
            Shop nimbus = shop(shops, 3L, "Nimbus Tech",
                    "Latest gadgets and smart-home gear, curated by enthusiasts.");

            products.saveAll(List.of(
                    product(aurora, byName.get("Fashion"), "Pastel Cloud Knit Sweater",
                            "An impossibly soft oversized knit in dreamy lavender. Breathable cotton blend, relaxed fit.",
                            "49.99", 40, "https://images.unsplash.com/photo-1576871337622-98d48d1cf531?w=800"),
                    product(aurora, byName.get("Fashion"), "Rose Quartz Tote Bag",
                            "Vegan leather tote in blush pink with magnetic closure and laptop sleeve.",
                            "39.50", 25, "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800"),
                    product(aurora, byName.get("Beauty"), "Dewdrop Glow Serum",
                            "Hyaluronic + vitamin C serum for a lit-from-within glow. 30ml, fragrance free.",
                            "24.00", 60, "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800"),
                    product(aurora, byName.get("Home & Living"), "Cloudlight Ceramic Vase",
                            "Matte ceramic vase with a soft gradient glaze - sunrise peach to sky blue.",
                            "32.00", 18, "https://images.unsplash.com/photo-1578500494198-246f612d3b3d?w=800"),
                    product(aurora, byName.get("Home & Living"), "Aurora Scented Candle Trio",
                            "Lavender fields, sea salt breeze and vanilla dawn. 3 x 120g soy wax.",
                            "28.75", 50, "https://images.unsplash.com/photo-1602523961358-f9f03dd557db?w=800"),
                    product(nimbus, byName.get("Electronics"), "Halo Wireless Earbuds",
                            "Active noise cancelling, 30h battery with case, crystal-clear calls.",
                            "89.99", 35, "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800"),
                    product(nimbus, byName.get("Electronics"), "Nimbus Smart Lamp",
                            "16M colours, sunrise alarm and app control. Softens any workspace.",
                            "45.00", 22, "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800"),
                    product(nimbus, byName.get("Electronics"), "Pastel Mechanical Keyboard",
                            "Hot-swappable switches, milky pudding keycaps, USB-C. Type on a cloud.",
                            "119.00", 15, "https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=800"),
                    product(nimbus, byName.get("Sports"), "AeroFlow Yoga Mat",
                            "6mm cushioned, non-slip, ombre gradient print. Includes carry strap.",
                            "35.99", 30, "https://images.unsplash.com/photo-1592432678016-e910b452f9a2?w=800"),
                    product(nimbus, byName.get("Books"), "The Art of Calm Interfaces",
                            "A designer's guide to building soft, humane digital products. Hardcover, 288 pages.",
                            "27.50", 45, "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=800")));

            log.info("Seeded 2 demo shops with 10 products");
        };
    }

    private Shop shop(ShopRepository shops, Long ownerId, String name, String description) {
        Shop shop = new Shop();
        shop.setOwnerId(ownerId);
        shop.setName(name);
        shop.setDescription(description);
        return shops.save(shop);
    }

    private Product product(Shop shop, Category category, String name, String description,
                            String price, int stock, String imageUrl) {
        Product p = new Product();
        p.setShop(shop);
        p.setCategory(category);
        p.setName(name);
        p.setDescription(description);
        p.setPrice(new BigDecimal(price));
        p.setStock(stock);
        p.setImageUrl(imageUrl);
        return p;
    }
}
