package com.stock.dto.transfer;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.List;

@Data
public class WarehouseTransferRequest {

    @NotNull(message = "Source warehouse is required")
    private Long sourceWarehouseId;

    @NotNull(message = "Destination warehouse is required")
    private Long destinationWarehouseId;

    private String reason;

    @NotEmpty(message = "At least one transfer item is required")
    @Valid
    private List<WarehouseTransferItemRequest> items;
}