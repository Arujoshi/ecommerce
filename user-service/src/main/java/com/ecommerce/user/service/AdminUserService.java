package com.ecommerce.user.service;

import com.ecommerce.user.dto.Dtos.UserResponse;
import com.ecommerce.user.dto.Dtos.UserStats;
import com.ecommerce.user.exception.ApiException;
import com.ecommerce.user.model.Role;
import com.ecommerce.user.model.User;
import com.ecommerce.user.model.UserStatus;
import com.ecommerce.user.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AdminUserService {

    private final UserRepository userRepository;

    public AdminUserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<UserResponse> listUsers(Role role, UserStatus status) {
        List<User> users;
        if (role != null && status != null) {
            users = userRepository.findByRoleAndStatus(role, status);
        } else if (role != null) {
            users = userRepository.findByRole(role);
        } else if (status != null) {
            users = userRepository.findByStatus(status);
        } else {
            users = userRepository.findAll();
        }
        return users.stream().map(UserResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public List<UserResponse> pendingShopOwners() {
        return userRepository.findByRoleAndStatus(Role.SHOP_OWNER, UserStatus.PENDING)
                .stream().map(UserResponse::from).toList();
    }

    @Transactional
    public UserResponse approve(Long id) {
        User user = getPendingShopOwner(id);
        user.setStatus(UserStatus.ACTIVE);
        return UserResponse.from(userRepository.save(user));
    }

    @Transactional
    public UserResponse reject(Long id) {
        User user = getPendingShopOwner(id);
        user.setStatus(UserStatus.REJECTED);
        return UserResponse.from(userRepository.save(user));
    }

    @Transactional
    public UserResponse toggleActive(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));
        if (user.getRole() == Role.ADMIN) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Cannot disable an admin account");
        }
        if (user.getStatus() == UserStatus.ACTIVE) {
            user.setStatus(UserStatus.DISABLED);
        } else if (user.getStatus() == UserStatus.DISABLED) {
            user.setStatus(UserStatus.ACTIVE);
        } else {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Only active or disabled accounts can be toggled");
        }
        return UserResponse.from(userRepository.save(user));
    }

    @Transactional(readOnly = true)
    public UserStats stats() {
        return new UserStats(
                userRepository.countByRole(Role.BUYER),
                userRepository.countByRole(Role.SHOP_OWNER),
                userRepository.countByRoleAndStatus(Role.SHOP_OWNER, UserStatus.PENDING));
    }

    private User getPendingShopOwner(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));
        if (user.getRole() != Role.SHOP_OWNER || user.getStatus() != UserStatus.PENDING) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "User is not a pending shop owner");
        }
        return user;
    }
}
