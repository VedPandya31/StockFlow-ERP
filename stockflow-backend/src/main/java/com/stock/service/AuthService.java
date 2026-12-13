package com.stock.service;

import com.stock.dto.auth.LoginRequest;
import com.stock.dto.auth.LoginResponse;
import com.stock.dto.auth.RegisterRequest;


public interface AuthService {

    LoginResponse login(LoginRequest request);

    void register(RegisterRequest request);



}