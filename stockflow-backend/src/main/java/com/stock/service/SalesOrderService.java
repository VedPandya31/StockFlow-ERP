package com.stock.service;

import com.stock.dto.salesorder.SalesOrderRequest;
import com.stock.dto.salesorder.SalesOrderResponse;
import com.stock.enums.SalesOrderStatus;
import org.springframework.data.domain.Page;

public interface SalesOrderService {

    SalesOrderResponse createOrder(
            SalesOrderRequest request,
            String createdBy);

    SalesOrderResponse getOrderById(Long id);

    SalesOrderResponse getOrderByNumber(String orderNumber);

    Page<SalesOrderResponse> getAllOrders(
            int page,
            int size);

    Page<SalesOrderResponse> getOrdersByStatus(
            SalesOrderStatus status,
            int page,
            int size);

    Page<SalesOrderResponse> getOrdersByCustomer(
            Long customerId,
            int page,
            int size);

    Page<SalesOrderResponse> getOrdersByWarehouse(
            Long warehouseId,
            int page,
            int size);

    SalesOrderResponse confirmOrder(
            Long id,
            String confirmedBy);

    SalesOrderResponse cancelOrder(
            Long id,
            String cancelledBy);

    SalesOrderResponse completeOrder(
            Long id,
            String completedBy);
}