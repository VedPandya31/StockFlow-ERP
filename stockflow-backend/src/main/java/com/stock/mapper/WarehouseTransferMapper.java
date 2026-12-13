package com.stock.mapper;

import com.stock.dto.transfer.WarehouseTransferItemResponse;
import com.stock.dto.transfer.WarehouseTransferResponse;
import com.stock.entity.WarehouseTransfer;
import com.stock.entity.WarehouseTransferItem;
import org.springframework.stereotype.Component;

import java.util.stream.Collectors;

@Component
public class WarehouseTransferMapper {

    public WarehouseTransferResponse toResponse(
            WarehouseTransfer transfer) {

        return WarehouseTransferResponse.builder()
                .id(transfer.getId())
                .transferNumber(transfer.getTransferNumber())

                .sourceWarehouseId(
                        transfer.getSourceWarehouse().getId())

                .sourceWarehouseName(
                        transfer.getSourceWarehouse().getWarehouseName())

                .destinationWarehouseId(
                        transfer.getDestinationWarehouse().getId())

                .destinationWarehouseName(
                        transfer.getDestinationWarehouse().getWarehouseName())

                .status(transfer.getStatus())
                .reason(transfer.getReason())
                .requestedBy(transfer.getRequestedBy())
                .approvedBy(transfer.getApprovedBy())
                .approvedAt(transfer.getApprovedAt())
                .completedAt(transfer.getCompletedAt())
                .createdAt(transfer.getCreatedAt())

                .items(
                        transfer.getItems()
                                .stream()
                                .map(this::toItemResponse)
                                .collect(Collectors.toList())
                )

                .build();
    }

    private WarehouseTransferItemResponse toItemResponse(
            WarehouseTransferItem item) {

        return WarehouseTransferItemResponse.builder()
                .id(item.getId())
                .productId(item.getProduct().getId())
                .productName(item.getProduct().getName())
                .quantity(item.getQuantity())
                .build();
    }
}