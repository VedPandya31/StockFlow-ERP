package com.stock.mapper;

import com.stock.dto.salesorder.SalesOrderItemResponse;
import com.stock.dto.salesorder.SalesOrderResponse;
import com.stock.entity.SalesOrder;
import com.stock.entity.SalesOrderItem;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.stream.Collectors;

@Component
public class SalesOrderMapper {

    public SalesOrderResponse toResponse(SalesOrder order) {

        return SalesOrderResponse.builder()
                .id(order.getId())
                .orderNumber(order.getOrderNumber())
                .customerId(order.getCustomer().getId())
                .customerName(order.getCustomer().getFullName())
                .warehouseId(order.getWarehouse().getId())
                .warehouseName(order.getWarehouse().getWarehouseName())
                .status(order.getStatus())
                .totalAmount(order.getTotalAmount())
                .createdAt(order.getCreatedAt())
                .updatedAt(order.getUpdatedAt())
                .items(
                        order.getItems()
                                .stream()
                                .map(this::toItemResponse)
                                .collect(Collectors.toList())
                )
                .build();
    }

    private SalesOrderItemResponse toItemResponse(
            SalesOrderItem item) {

        return SalesOrderItemResponse.builder()
                .id(item.getId())
                .productId(item.getProduct().getId())
                .productName(item.getProduct().getName())
                .quantity(item.getQuantity())
                .unitPrice(item.getUnitPrice())
                .totalPrice(item.getTotalPrice())
                .build();
    }

    public List<SalesOrderResponse> toResponseList(
            List<SalesOrder> orders) {

        return orders.stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }
}