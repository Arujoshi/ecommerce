package com.ecommerce.user.dto;

import com.ecommerce.user.model.Role;
import com.ecommerce.user.model.User;
import com.ecommerce.user.model.UserStatus;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;

public final class Dtos {

    private Dtos() {}

    public record RegisterRequest(
            @NotBlank @Size(max = 100) String fullName,
            @NotBlank @Email @Size(max = 255) String email,
            @NotBlank @Size(min = 6, max = 72) String password,
            @NotNull Role role) {}

    public record LoginRequest(
            @NotBlank @Email String email,
            @NotBlank String password) {}

    public record UserResponse(Long id, String fullName, String email, Role role,
                               UserStatus status, Instant createdAt) {
        public static UserResponse from(User u) {
            return new UserResponse(u.getId(), u.getFullName(), u.getEmail(), u.getRole(),
                    u.getStatus(), u.getCreatedAt());
        }
    }

    public record AuthResponse(String token, UserResponse user) {}

    public record RegisterResponse(UserResponse user, boolean pendingApproval, String message) {}

    public record UserStats(long totalBuyers, long totalShopOwners, long pendingApprovals) {}
}
