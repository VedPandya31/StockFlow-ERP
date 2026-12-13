package com.stock.service;

import com.stock.dto.user.CreateUserRequest;
import com.stock.dto.user.UserResponse;
import org.springframework.data.domain.Page;

public interface UserService {

    Page<UserResponse> getAllUsers(
            int page,
            int size,
            String sortBy,
            String direction);

    UserResponse getUserById(Long id);

    UserResponse getProfile(String email);

    Page<UserResponse> searchUsers(
            String keyword,
            int page,
            int size);

    UserResponse createUser(CreateUserRequest request);

    void disableUser(Long id);

    void enableUser(Long id);
}