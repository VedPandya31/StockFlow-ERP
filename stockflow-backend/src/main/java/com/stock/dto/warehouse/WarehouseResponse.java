package com.stock.dto.warehouse;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class WarehouseResponse {

    private Long id;

    private String warehouseCode;

    private String warehouseName;

    private String address;

    private String city;

    private String state;

    private String country;

    private String pincode;

    private String contactPerson;

    private String phone;

    private String email;

    private Integer capacity;

    private Boolean active;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

}