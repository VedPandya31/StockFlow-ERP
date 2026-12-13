package com.stock.dto.customer;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class CustomerResponse {

    private Long id;

    private String fullName;

    private String phone;

    private String email;

    private String address;

    private String city;

    private String state;

    private String pincode;

    private Boolean active;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}