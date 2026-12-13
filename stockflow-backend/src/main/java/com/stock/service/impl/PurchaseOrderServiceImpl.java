package com.stock.service.impl;

import com.stock.dto.purchase.PurchaseOrderItemRequest;
import com.stock.dto.purchase.PurchaseOrderRequest;
import com.stock.dto.purchase.PurchaseOrderResponse;
import com.stock.entity.*;
import com.stock.exception.ResourceNotFoundException;
import com.stock.mapper.PurchaseOrderMapper;
import com.stock.repository.ProductRepository;
import com.stock.repository.PurchaseOrderRepository;
import com.stock.repository.SupplierRepository;
import com.stock.repository.WarehouseRepository;
import com.stock.service.PurchaseOrderService;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.ArrayList;

@Service
@RequiredArgsConstructor
public class PurchaseOrderServiceImpl
        implements PurchaseOrderService {

    private final PurchaseOrderRepository purchaseOrderRepository;
    private final SupplierRepository supplierRepository;
    private final WarehouseRepository warehouseRepository;
    private final ProductRepository productRepository;
    private final PurchaseOrderMapper purchaseOrderMapper;

    // ==============================
    // CREATE PURCHASE ORDER
    // ==============================

    @Override
    @Transactional
    public PurchaseOrderResponse createPurchaseOrder(
            PurchaseOrderRequest request) {

        Supplier supplier =
                supplierRepository.findById(
                                request.getSupplierId())
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Supplier not found with id: "
                                                + request.getSupplierId()));

        Warehouse warehouse =
                warehouseRepository.findById(
                                request.getWarehouseId())
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Warehouse not found with id: "
                                                + request.getWarehouseId()));

        PurchaseOrder order =
                PurchaseOrder.builder()
                        .orderNumber(generateOrderNumber())
                        .supplier(supplier)
                        .warehouse(warehouse)
                        .notes(request.getNotes())
                        .status(PurchaseOrderStatus.DRAFT)
                        .totalAmount(BigDecimal.ZERO)
                        .items(new ArrayList<>())
                        .build();

        BigDecimal totalAmount =
                BigDecimal.ZERO;

        for (PurchaseOrderItemRequest itemRequest :
                request.getItems()) {

            Product product =
                    productRepository.findById(
                                    itemRequest.getProductId())
                            .orElseThrow(() ->
                                    new ResourceNotFoundException(
                                            "Product not found with id: "
                                                    + itemRequest.getProductId()));

            BigDecimal subtotal =
                    itemRequest.getUnitPrice()
                            .multiply(
                                    BigDecimal.valueOf(
                                            itemRequest.getQuantity()));

            PurchaseOrderItem item =
                    PurchaseOrderItem.builder()
                            .purchaseOrder(order)
                            .product(product)
                            .quantity(itemRequest.getQuantity())
                            .unitPrice(itemRequest.getUnitPrice())
                            .subtotal(subtotal)
                            .build();

            order.getItems().add(item);

            totalAmount =
                    totalAmount.add(subtotal);
        }

        order.setTotalAmount(totalAmount);

        PurchaseOrder savedOrder =
                purchaseOrderRepository.save(order);

        return purchaseOrderMapper.toResponse(
                savedOrder);
    }

    // ==============================
    // GET PURCHASE ORDER BY ID
    // ==============================

    @Override
    @Transactional
    public PurchaseOrderResponse getPurchaseOrderById(
            Long id) {

        PurchaseOrder order =
                purchaseOrderRepository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Purchase order not found with id: "
                                                + id));

        return purchaseOrderMapper.toResponse(order);
    }

    // ==============================
    // GET ALL PURCHASE ORDERS
    // ==============================

    @Override
    @Transactional
    public Page<PurchaseOrderResponse> getAllPurchaseOrders(
            int page,
            int size) {

        Pageable pageable =
                PageRequest.of(page, size);

        return purchaseOrderRepository
                .findAll(pageable)
                .map(purchaseOrderMapper::toResponse);
    }

    // ==============================
    // GET PURCHASE ORDERS BY STATUS
    // ==============================

    @Override
    @Transactional
    public Page<PurchaseOrderResponse> getByStatus(
            PurchaseOrderStatus status,
            int page,
            int size) {

        Pageable pageable =
                PageRequest.of(page, size);

        return purchaseOrderRepository
                .findByStatus(status, pageable)
                .map(purchaseOrderMapper::toResponse);
    }

    // ==============================
    // APPROVE PURCHASE ORDER
    // ==============================

    @Override
    @Transactional
    public PurchaseOrderResponse approvePurchaseOrder(
            Long id) {

        PurchaseOrder order =
                purchaseOrderRepository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Purchase order not found with id: "
                                                + id));

        if (order.getStatus()
                != PurchaseOrderStatus.DRAFT) {

            throw new IllegalArgumentException(
                    "Only DRAFT purchase orders can be approved");
        }

        order.setStatus(
                PurchaseOrderStatus.APPROVED);

        PurchaseOrder savedOrder =
                purchaseOrderRepository.save(order);

        return purchaseOrderMapper.toResponse(
                savedOrder);
    }

    // ==============================
    // CANCEL PURCHASE ORDER
    // ==============================

    @Override
    @Transactional
    public PurchaseOrderResponse cancelPurchaseOrder(
            Long id) {

        PurchaseOrder order =
                purchaseOrderRepository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Purchase order not found with id: "
                                                + id));

        if (order.getStatus()
                == PurchaseOrderStatus.RECEIVED) {

            throw new IllegalArgumentException(
                    "Received purchase order cannot be cancelled");
        }

        if (order.getStatus()
                == PurchaseOrderStatus.CANCELLED) {

            throw new IllegalArgumentException(
                    "Purchase order is already cancelled");
        }

        order.setStatus(
                PurchaseOrderStatus.CANCELLED);

        PurchaseOrder savedOrder =
                purchaseOrderRepository.save(order);

        return purchaseOrderMapper.toResponse(
                savedOrder);
    }

    // ==============================
    // GENERATE ORDER NUMBER
    // ==============================

    private String generateOrderNumber() {

        return "PO-" + System.currentTimeMillis();
    }
    @Override
    @Transactional
    public Page<PurchaseOrderResponse> getPurchaseOrdersBySupplier(
            Long supplierId,
            int page,
            int size) {

        Pageable pageable = PageRequest.of(page, size);

        return purchaseOrderRepository
                .findBySupplierId(supplierId, pageable)
                .map(purchaseOrderMapper::toResponse);
    }
    @Override
    @Transactional
    public Page<PurchaseOrderResponse> getPurchaseOrdersBySupplierEmail(
            String email,
            int page,
            int size) {

        Supplier supplier =
                supplierRepository.findByEmailIgnoreCase(email)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Supplier not found with email: " + email
                                ));

        Pageable pageable = PageRequest.of(page, size);

        return purchaseOrderRepository
                .findBySupplierId(supplier.getId(), pageable)
                .map(purchaseOrderMapper::toResponse);
    }
}