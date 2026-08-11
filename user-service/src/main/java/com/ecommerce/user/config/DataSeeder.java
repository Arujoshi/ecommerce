package com.ecommerce.user.config;

import com.ecommerce.user.model.Role;
import com.ecommerce.user.model.User;
import com.ecommerce.user.model.UserStatus;
import com.ecommerce.user.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataSeeder {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    @Bean
    public CommandLineRunner seedUsers(UserRepository users, PasswordEncoder encoder) {
        return args -> {
            if (users.count() > 0) {
                return;
            }
            seed(users, encoder, "Marketplace Admin", "admin@marketplace.com", "Admin@123", Role.ADMIN);
            // Demo shop owners referenced by product-service seed data (ids 2 and 3).
            seed(users, encoder, "Aurora Boutique", "owner@aurora.com", "Owner@123", Role.SHOP_OWNER);
            seed(users, encoder, "Nimbus Tech", "owner@nimbus.com", "Owner@123", Role.SHOP_OWNER);
            seed(users, encoder, "Demo Buyer", "buyer@demo.com", "Buyer@123", Role.BUYER);
            log.info("Seeded demo users: admin@marketplace.com/Admin@123, owner@aurora.com/Owner@123, "
                    + "owner@nimbus.com/Owner@123, buyer@demo.com/Buyer@123");
        };
    }

    private void seed(UserRepository users, PasswordEncoder encoder,
                      String name, String email, String password, Role role) {
        User user = new User();
        user.setFullName(name);
        user.setEmail(email);
        user.setPasswordHash(encoder.encode(password));
        user.setRole(role);
        user.setStatus(UserStatus.ACTIVE);
        users.save(user);
    }
}
