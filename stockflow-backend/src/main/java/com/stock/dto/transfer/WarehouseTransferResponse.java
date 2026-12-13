package com.stock.dto.transfer;

import com.stock.enums.TransferStatus;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class WarehouseTransferResponse {

    private Long id;

    private String transferNumber;

    private Long sourceWarehouseId;

    private String sourceWarehouseName;

    private Long destinationWarehouseId;

    private String destinationWarehouseName;

    private TransferStatus status;

    private String reason;

    private String requestedBy;

    private String approvedBy;

    private LocalDateTime approvedAt;

    private LocalDateTime completedAt;

    private LocalDateTime createdAt;

    private List<WarehouseTransferItemResponse> items;
}