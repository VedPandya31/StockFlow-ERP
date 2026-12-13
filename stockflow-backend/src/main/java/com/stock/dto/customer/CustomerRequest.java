package com.stock.dto.customer;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CustomerRequest {

    @NotBlank(message = "Customer name is required")
    private String fullName;

    private String phone;

    @Email(message = "Invalid email")
    private String email;

    private String address;

    private String city;

    private String state;

    private String pincode;
}