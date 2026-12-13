package com.stock.service;

import com.stock.dto.purchase.PurchaseOrderRequest;
import com.stock.dto.purchase.PurchaseOrderResponse;
import com.stock.entity.PurchaseOrderStatus;
import org.springframework.data.domain.Page;

public interface PurchaseOrderService {

    PurchaseOrderResponse createPurchaseOrder(
            PurchaseOrderRequest request);

    PurchaseOrderResponse getPurchaseOrderById(
            Long id);

    Page<PurchaseOrderResponse> getAllPurchaseOrders(
            int page,
            int size);

    Page<PurchaseOrderResponse> getByStatus(
            PurchaseOrderStatus status,
            int page,
            int size);

    PurchaseOrderResponse approvePurchaseOrder(
            Long id);

    PurchaseOrderResponse cancelPurchaseOrder(
            Long id);
    Page<PurchaseOrderResponse> getPurchaseOrdersBySupplier(
            Long supplierId,
            int page,
            int size);
    Page<PurchaseOrderResponse> getPurchaseOrdersBySupplierEmail(
            String email,
            int page,
            int size);
}