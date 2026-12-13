package com.stock.service.impl;

import com.stock.dto.invoice.InvoiceRequest;
import com.stock.dto.salesorder.SalesOrderItemRequest;
import com.stock.dto.salesorder.SalesOrderRequest;
import com.stock.dto.salesorder.SalesOrderResponse;
import com.stock.entity.Customer;
import com.stock.entity.Inventory;
import com.stock.entity.Product;
import com.stock.entity.SalesOrder;
import com.stock.entity.SalesOrderItem;
import com.stock.entity.StockReservation;
import com.stock.entity.Warehouse;
import com.stock.enums.SalesOrderStatus;
import com.stock.exception.BadRequestException;
import com.stock.exception.ResourceNotFoundException;
import com.stock.mapper.SalesOrderMapper;
import com.stock.repository.CustomerRepository;
import com.stock.repository.InventoryRepository;
import com.stock.repository.ProductRepository;
import com.stock.repository.SalesOrderRepository;
import com.stock.repository.StockReservationRepository;
import com.stock.repository.WarehouseRepository;
import com.stock.service.EmailService;
import com.stock.service.InventoryService;
import com.stock.service.InvoiceService;
import com.stock.service.SalesOrderService;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class SalesOrderServiceImpl implements SalesOrderService {

    private final SalesOrderRepository salesOrderRepository;
    private final StockReservationRepository stockReservationRepository;

    private final CustomerRepository customerRepository;
    private final WarehouseRepository warehouseRepository;
    private final ProductRepository productRepository;
    private final InventoryRepository inventoryRepository;

    private final SalesOrderMapper salesOrderMapper;
    private final InventoryService inventoryService;

    private final EmailService emailService;
    private final InvoiceService invoiceService;


    // =========================================================
    // CREATE SALES ORDER
    // =========================================================

    @Override
    @Transactional
    public SalesOrderResponse createOrder(
            SalesOrderRequest request,
            String createdBy) {

        Customer customer = customerRepository.findById(
                request.getCustomerId()
        ).orElseThrow(() ->
                new ResourceNotFoundException(
                        "Customer not found with id: "
                                + request.getCustomerId()
                )
        );

        if (!Boolean.TRUE.equals(customer.getActive())) {
            throw new BadRequestException(
                    "Customer is inactive"
            );
        }

        Warehouse warehouse = warehouseRepository.findById(
                request.getWarehouseId()
        ).orElseThrow(() ->
                new ResourceNotFoundException(
                        "Warehouse not found with id: "
                                + request.getWarehouseId()
                )
        );

        if (!Boolean.TRUE.equals(warehouse.getActive())) {
            throw new BadRequestException(
                    "Warehouse is inactive"
            );
        }

        if (request.getItems() == null
                || request.getItems().isEmpty()) {

            throw new BadRequestException(
                    "At least one order item is required"
            );
        }

        SalesOrder order = SalesOrder.builder()
                .orderNumber(generateOrderNumber())
                .customer(customer)
                .warehouse(warehouse)
                .status(SalesOrderStatus.PENDING)
                .totalAmount(BigDecimal.ZERO)
                .build();

        BigDecimal totalAmount = BigDecimal.ZERO;

        for (SalesOrderItemRequest itemRequest : request.getItems()) {

            Product product = productRepository.findById(
                    itemRequest.getProductId()
            ).orElseThrow(() ->
                    new ResourceNotFoundException(
                            "Product not found with id: "
                                    + itemRequest.getProductId()
                    )
            );

            if (!Boolean.TRUE.equals(product.getActive())) {

                throw new BadRequestException(
                        "Product is inactive: "
                                + product.getName()
                );
            }

            if (itemRequest.getQuantity() == null
                    || itemRequest.getQuantity() <= 0) {

                throw new BadRequestException(
                        "Quantity must be greater than 0"
                );
            }

            Inventory inventory = inventoryRepository
                    .findByWarehouseIdAndProductId(
                            warehouse.getId(),
                            product.getId()
                    )
                    .orElseThrow(() ->
                            new BadRequestException(
                                    "Product "
                                            + product.getName()
                                            + " is not available in warehouse"
                            )
                    );

            Integer physicalStock = inventory.getQuantity();

            if (physicalStock == null) {
                physicalStock = 0;
            }

            Integer reservedStock =
                    stockReservationRepository.getReservedQuantity(
                            warehouse.getId(),
                            product.getId()
                    );

            if (reservedStock == null) {
                reservedStock = 0;
            }

            int availableStock =
                    physicalStock - reservedStock;

            if (itemRequest.getQuantity() > availableStock) {

                throw new BadRequestException(
                        "Insufficient available stock for product: "
                                + product.getName()
                                + ". Available: "
                                + availableStock
                                + ", Requested: "
                                + itemRequest.getQuantity()
                );
            }

            BigDecimal unitPrice = product.getPrice();

            BigDecimal itemTotal =
                    unitPrice.multiply(
                            BigDecimal.valueOf(
                                    itemRequest.getQuantity()
                            )
                    );

            SalesOrderItem orderItem =
                    SalesOrderItem.builder()
                            .product(product)
                            .quantity(itemRequest.getQuantity())
                            .unitPrice(unitPrice)
                            .totalPrice(itemTotal)
                            .build();

            order.addItem(orderItem);

            totalAmount = totalAmount.add(itemTotal);
        }

        order.setTotalAmount(totalAmount);

        SalesOrder savedOrder =
                salesOrderRepository.save(order);


        // =====================================================
        // CREATE STOCK RESERVATIONS
        // =====================================================

        for (SalesOrderItem item : savedOrder.getItems()) {

            StockReservation reservation =
                    StockReservation.builder()
                            .salesOrder(savedOrder)
                            .salesOrderItem(item)
                            .warehouse(warehouse)
                            .product(item.getProduct())
                            .quantity(item.getQuantity())
                            .active(true)
                            .build();

            stockReservationRepository.save(reservation);

            Inventory inventory = inventoryRepository
                    .findByWarehouseIdAndProductId(
                            warehouse.getId(),
                            item.getProduct().getId()
                    )
                    .orElseThrow(() ->
                            new BadRequestException(
                                    "Inventory not found for product: "
                                            + item.getProduct().getName()
                            )
                    );

            int currentReserved =
                    inventory.getReservedQuantity() == null
                            ? 0
                            : inventory.getReservedQuantity();

            inventory.setReservedQuantity(
                    currentReserved + item.getQuantity()
            );

            inventoryRepository.save(inventory);
        }

        return salesOrderMapper.toResponse(savedOrder);
    }


    // =========================================================
    // GET ORDER BY ID
    // =========================================================

    @Override
    @Transactional
    public SalesOrderResponse getOrderById(Long id) {

        SalesOrder order =
                salesOrderRepository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Sales order not found with id: "
                                                + id
                                )
                        );

        return salesOrderMapper.toResponse(order);
    }


    // =========================================================
    // GET ORDER BY ORDER NUMBER
    // =========================================================

    @Override
    @Transactional
    public SalesOrderResponse getOrderByNumber(
            String orderNumber) {

        SalesOrder order =
                salesOrderRepository
                        .findByOrderNumber(orderNumber)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Sales order not found with number: "
                                                + orderNumber
                                )
                        );

        return salesOrderMapper.toResponse(order);
    }


    // =========================================================
    // GET ALL ORDERS
    // =========================================================

    @Override
    @Transactional
    public Page<SalesOrderResponse> getAllOrders(
            int page,
            int size) {

        Page<SalesOrder> orders =
                salesOrderRepository.findAll(
                        PageRequest.of(page, size)
                );

        return orders.map(salesOrderMapper::toResponse);
    }


    // =========================================================
    // GET ORDERS BY STATUS
    // =========================================================

    @Override
    @Transactional
    public Page<SalesOrderResponse> getOrdersByStatus(
            SalesOrderStatus status,
            int page,
            int size) {

        Page<SalesOrder> orders =
                salesOrderRepository.findByStatus(
                        status,
                        PageRequest.of(page, size)
                );

        return orders.map(salesOrderMapper::toResponse);
    }


    // =========================================================
    // GET ORDERS BY CUSTOMER
    // =========================================================

    @Override
    @Transactional
    public Page<SalesOrderResponse> getOrdersByCustomer(
            Long customerId,
            int page,
            int size) {

        if (!customerRepository.existsById(customerId)) {

            throw new ResourceNotFoundException(
                    "Customer not found with id: "
                            + customerId
            );
        }

        Page<SalesOrder> orders =
                salesOrderRepository.findByCustomerId(
                        customerId,
                        PageRequest.of(page, size)
                );

        return orders.map(salesOrderMapper::toResponse);
    }


    // =========================================================
    // GET ORDERS BY WAREHOUSE
    // =========================================================

    @Override
    @Transactional
    public Page<SalesOrderResponse> getOrdersByWarehouse(
            Long warehouseId,
            int page,
            int size) {

        if (!warehouseRepository.existsById(warehouseId)) {

            throw new ResourceNotFoundException(
                    "Warehouse not found with id: "
                            + warehouseId
            );
        }

        Page<SalesOrder> orders =
                salesOrderRepository.findByWarehouseId(
                        warehouseId,
                        PageRequest.of(page, size)
                );

        return orders.map(salesOrderMapper::toResponse);
    }


    // =========================================================
    // CONFIRM ORDER
    // =========================================================

    @Override
    @Transactional
    public SalesOrderResponse confirmOrder(
            Long id,
            String confirmedBy) {

        SalesOrder order =
                salesOrderRepository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Sales order not found with id: "
                                                + id
                                )
                        );

        if (order.getStatus() != SalesOrderStatus.PENDING) {

            throw new BadRequestException(
                    "Only PENDING orders can be confirmed"
            );
        }

        for (SalesOrderItem item : order.getItems()) {

            Inventory inventory =
                    inventoryRepository
                            .findByWarehouseIdAndProductId(
                                    order.getWarehouse().getId(),
                                    item.getProduct().getId()
                            )
                            .orElseThrow(() ->
                                    new BadRequestException(
                                            "Inventory not found for product: "
                                                    + item.getProduct().getName()
                                    )
                            );

            Integer physicalStock = inventory.getQuantity();

            if (physicalStock == null) {
                physicalStock = 0;
            }

            Integer totalReserved =
                    stockReservationRepository
                            .getReservedQuantity(
                                    order.getWarehouse().getId(),
                                    item.getProduct().getId()
                            );

            if (totalReserved == null) {
                totalReserved = 0;
            }

            if (physicalStock < totalReserved) {

                throw new BadRequestException(
                        "Insufficient physical stock for product: "
                                + item.getProduct().getName()
                );
            }
        }

        syncReservedQuantity(order);

        order.setStatus(SalesOrderStatus.CONFIRMED);

        SalesOrder savedOrder =
                salesOrderRepository.save(order);

        return salesOrderMapper.toResponse(savedOrder);
    }


    // =========================================================
    // CANCEL ORDER
    // =========================================================

    @Override
    @Transactional
    public SalesOrderResponse cancelOrder(
            Long id,
            String cancelledBy) {

        SalesOrder order =
                salesOrderRepository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Sales order not found with id: "
                                                + id
                                )
                        );

        if (order.getStatus() != SalesOrderStatus.PENDING
                && order.getStatus() != SalesOrderStatus.CONFIRMED) {

            throw new BadRequestException(
                    "Only PENDING or CONFIRMED orders can be cancelled"
            );
        }

        stockReservationRepository.findAll()
                .stream()
                .filter(reservation ->
                        reservation.getSalesOrder()
                                .getId()
                                .equals(order.getId())

                                && Boolean.TRUE.equals(
                                reservation.getActive()
                        )
                )
                .forEach(reservation -> {

                    reservation.setActive(false);

                    reservation.setReleasedAt(
                            LocalDateTime.now()
                    );

                    stockReservationRepository.save(
                            reservation
                    );
                });

        syncReservedQuantity(order);

        order.setStatus(
                SalesOrderStatus.CANCELLED
        );

        SalesOrder savedOrder =
                salesOrderRepository.save(order);

        return salesOrderMapper.toResponse(savedOrder);
    }


    // =========================================================
    // COMPLETE ORDER
    // =========================================================

    @Override
    @Transactional
    public SalesOrderResponse completeOrder(
            Long id,
            String completedBy) {

        SalesOrder order =
                salesOrderRepository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Sales order not found with id: "
                                                + id
                                )
                        );


        // =====================================================
        // ONLY CONFIRMED CAN BE COMPLETED
        // =====================================================

        if (order.getStatus() != SalesOrderStatus.CONFIRMED) {

            throw new BadRequestException(
                    "Only CONFIRMED orders can be completed"
            );
        }


        // =====================================================
        // VERIFY ACTIVE RESERVATIONS
        // =====================================================

        for (SalesOrderItem item : order.getItems()) {

            boolean reservationExists =
                    stockReservationRepository
                            .findAll()
                            .stream()
                            .anyMatch(reservation ->

                                    reservation.getSalesOrder()
                                            .getId()
                                            .equals(order.getId())

                                            && reservation
                                            .getSalesOrderItem()
                                            .getId()
                                            .equals(item.getId())

                                            && Boolean.TRUE.equals(
                                            reservation.getActive()
                                    )
                            );


            if (!reservationExists) {

                throw new BadRequestException(
                        "Active reservation not found for product: "
                                + item.getProduct().getName()
                );
            }
        }


        // =====================================================
        // DEDUCT PHYSICAL INVENTORY
        // =====================================================

        for (SalesOrderItem item : order.getItems()) {

            inventoryService.stockOut(
                    order.getWarehouse().getId(),
                    item.getProduct().getId(),
                    item.getQuantity(),
                    "Sales Order "
                            + order.getOrderNumber(),
                    completedBy
            );
        }


        // =====================================================
        // RELEASE RESERVATIONS
        // =====================================================

        stockReservationRepository.findAll()
                .stream()
                .filter(reservation ->

                        reservation.getSalesOrder()
                                .getId()
                                .equals(order.getId())

                                && Boolean.TRUE.equals(
                                reservation.getActive()
                        )
                )
                .forEach(reservation -> {

                    reservation.setActive(false);

                    reservation.setReleasedAt(
                            LocalDateTime.now()
                    );

                    stockReservationRepository.save(
                            reservation
                    );
                });


        // =====================================================
        // UPDATE RESERVED QUANTITY
        // =====================================================

        syncReservedQuantity(order);


        // =====================================================
        // COMPLETE ORDER
        // =====================================================

        order.setStatus(
                SalesOrderStatus.COMPLETED
        );

        SalesOrder savedOrder =
                salesOrderRepository.save(order);


        // =====================================================
        // AUTO GENERATE INVOICE
        // =====================================================

        InvoiceRequest invoiceRequest =
                InvoiceRequest.builder()
                        .tax(BigDecimal.ZERO)
                        .discount(BigDecimal.ZERO)
                        .build();

        invoiceService.createInvoice(
                savedOrder.getId(),
                invoiceRequest,
                completedBy
        );


        // =====================================================
        // SEND EMAIL AFTER COMPLETION
        // =====================================================

        try {

            Customer customer =
                    savedOrder.getCustomer();

            if (customer != null
                    && customer.getEmail() != null
                    && !customer.getEmail().isBlank()) {

                String subject =
                        "StockFlow - Sales Order Completed";

                String body =
                        "Hello "
                                + customer.getFullName()
                                + ",\n\n"

                                + "Your sales order has been completed successfully.\n\n"

                                + "Order Number : "
                                + savedOrder.getOrderNumber()
                                + "\n"

                                + "Warehouse    : "
                                + savedOrder.getWarehouse()
                                .getWarehouseName()
                                + "\n"

                                + "Total Amount : ₹"
                                + savedOrder.getTotalAmount()
                                + "\n"

                                + "Status       : "
                                + savedOrder.getStatus()
                                + "\n\n"

                                + "Your order has been processed successfully "
                                + "and the stock has been deducted from inventory.\n\n"

                                + "Thank you for using StockFlow ERP.\n\n"

                                + "Regards,\n"
                                + "StockFlow ERP";


                emailService.sendEmail(
                        customer.getEmail(),
                        subject,
                        body
                );
            }

        } catch (Exception e) {

            System.err.println(
                    "Failed to send sales order completion email: "
                            + e.getMessage()
            );
        }


        // =====================================================
        // RETURN RESPONSE
        // =====================================================

        return salesOrderMapper.toResponse(savedOrder);
    }


    // =========================================================
    // SYNC INVENTORY RESERVED QUANTITY
    // =========================================================

    private void syncReservedQuantity(
            SalesOrder order) {

        for (SalesOrderItem item : order.getItems()) {

            Inventory inventory =
                    inventoryRepository
                            .findByWarehouseIdAndProductId(
                                    order.getWarehouse().getId(),
                                    item.getProduct().getId()
                            )
                            .orElseThrow(() ->
                                    new BadRequestException(
                                            "Inventory not found for product: "
                                                    + item.getProduct().getName()
                                    )
                            );

            Integer activeReservedQuantity =
                    stockReservationRepository
                            .getReservedQuantity(
                                    order.getWarehouse().getId(),
                                    item.getProduct().getId()
                            );

            if (activeReservedQuantity == null) {
                activeReservedQuantity = 0;
            }

            inventory.setReservedQuantity(
                    activeReservedQuantity
            );

            inventoryRepository.save(inventory);
        }
    }


    // =========================================================
    // GENERATE ORDER NUMBER
    // =========================================================

    private String generateOrderNumber() {

        String timestamp =
                LocalDateTime.now()
                        .format(
                                DateTimeFormatter.ofPattern(
                                        "yyyyMMddHHmmss"
                                )
                        );

        String random =
                UUID.randomUUID()
                        .toString()
                        .substring(0, 8)
                        .toUpperCase();

        return "SO-"
                + timestamp
                + "-"
                + random;
    }
}