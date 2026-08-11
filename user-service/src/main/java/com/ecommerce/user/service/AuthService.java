package com.ecommerce.user.service;

import com.ecommerce.user.dto.Dtos.AuthResponse;
import com.ecommerce.user.dto.Dtos.LoginRequest;
import com.ecommerce.user.dto.Dtos.RegisterRequest;
import com.ecommerce.user.dto.Dtos.RegisterResponse;
import com.ecommerce.user.dto.Dtos.UserResponse;
import com.ecommerce.user.exception.ApiException;
import com.ecommerce.user.model.Role;
import com.ecommerce.user.model.User;
import com.ecommerce.user.model.UserStatus;
import com.ecommerce.user.repository.UserRepository;
import com.ecommerce.user.security.JwtService;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public RegisterResponse register(RegisterRequest request) {
        if (request.role() == Role.ADMIN) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Cannot register as admin");
        }
        if (userRepository.existsByEmail(request.email().toLowerCase())) {
            throw new ApiException(HttpStatus.CONFLICT, "An account with this email already exists");
        }

        User user = new User();
        user.setFullName(request.fullName().trim());
        user.setEmail(request.email().toLowerCase());
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setRole(request.role());
        user.setStatus(request.role() == Role.BUYER ? UserStatus.ACTIVE : UserStatus.PENDING);
        user = userRepository.save(user);

        boolean pending = user.getStatus() == UserStatus.PENDING;
        String message = pending
                ? "Registration received! An admin will review and approve your shop owner account."
                : "Welcome! Your account is ready.";
        return new RegisterResponse(UserResponse.from(user), pending, message);
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.email().toLowerCase())
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password"));

        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
        }

        switch (user.getStatus()) {
            case PENDING -> throw new ApiException(HttpStatus.FORBIDDEN,
                    "Your shop owner account is awaiting admin approval", "PENDING_APPROVAL");
            case REJECTED -> throw new ApiException(HttpStatus.FORBIDDEN,
                    "Your registration was rejected. Contact support for details.", "REJECTED");
            case DISABLED -> throw new ApiException(HttpStatus.FORBIDDEN,
                    "Your account has been disabled", "DISABLED");
            case ACTIVE -> { /* ok */ }
        }

        return new AuthResponse(jwtService.issueToken(user), UserResponse.from(user));
    }
}
