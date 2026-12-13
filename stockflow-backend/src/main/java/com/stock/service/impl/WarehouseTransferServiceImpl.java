package com.stock.service.impl;

import com.stock.dto.transfer.WarehouseTransferItemRequest;
import com.stock.dto.transfer.WarehouseTransferRequest;
import com.stock.dto.transfer.WarehouseTransferResponse;
import com.stock.entity.Product;
import com.stock.entity.Warehouse;
import com.stock.entity.WarehouseTransfer;
import com.stock.entity.WarehouseTransferItem;
import com.stock.enums.TransferStatus;
import com.stock.exception.ResourceNotFoundException;
import com.stock.mapper.WarehouseTransferMapper;
import com.stock.repository.ProductRepository;
import com.stock.repository.WarehouseRepository;
import com.stock.repository.WarehouseTransferRepository;
import com.stock.service.InventoryService;
import com.stock.service.WarehouseTransferService;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class WarehouseTransferServiceImpl
        implements WarehouseTransferService {

    private final WarehouseTransferRepository warehouseTransferRepository;
    private final WarehouseRepository warehouseRepository;
    private final ProductRepository productRepository;
    private final InventoryService inventoryService;
    private final WarehouseTransferMapper warehouseTransferMapper;

    // =========================================================
    // CREATE TRANSFER
    // =========================================================

    @Override
    @Transactional
    public WarehouseTransferResponse createTransfer(
            WarehouseTransferRequest request,
            String requestedBy) {

        if (request.getSourceWarehouseId()
                .equals(request.getDestinationWarehouseId())) {

            throw new IllegalArgumentException(
                    "Source and destination warehouses must be different");
        }

        Warehouse sourceWarehouse =
                warehouseRepository.findById(
                                request.getSourceWarehouseId())
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Source warehouse not found with id: "
                                                + request.getSourceWarehouseId()));

        Warehouse destinationWarehouse =
                warehouseRepository.findById(
                                request.getDestinationWarehouseId())
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Destination warehouse not found with id: "
                                                + request.getDestinationWarehouseId()));

        if (!Boolean.TRUE.equals(sourceWarehouse.getActive())) {
            throw new IllegalArgumentException(
                    "Source warehouse is inactive");
        }

        if (!Boolean.TRUE.equals(destinationWarehouse.getActive())) {
            throw new IllegalArgumentException(
                    "Destination warehouse is inactive");
        }

        WarehouseTransfer transfer =
                WarehouseTransfer.builder()
                        .transferNumber(generateTransferNumber())
                        .sourceWarehouse(sourceWarehouse)
                        .destinationWarehouse(destinationWarehouse)
                        .status(TransferStatus.PENDING)
                        .reason(request.getReason())
                        .requestedBy(requestedBy)
                        .build();

        for (WarehouseTransferItemRequest itemRequest
                : request.getItems()) {

            Product product =
                    productRepository.findById(
                                    itemRequest.getProductId())
                            .orElseThrow(() ->
                                    new ResourceNotFoundException(
                                            "Product not found with id: "
                                                    + itemRequest.getProductId()));

            if (!Boolean.TRUE.equals(product.getActive())) {
                throw new IllegalArgumentException(
                        "Product is inactive with id: "
                                + product.getId());
            }

            WarehouseTransferItem item =
                    WarehouseTransferItem.builder()
                            .transfer(transfer)
                            .product(product)
                            .quantity(itemRequest.getQuantity())
                            .build();

            transfer.getItems().add(item);
        }

        WarehouseTransfer savedTransfer =
                warehouseTransferRepository.save(transfer);

        return warehouseTransferMapper.toResponse(savedTransfer);
    }

    // =========================================================
    // GET TRANSFER BY ID
    // =========================================================

    @Override
    @Transactional
    public WarehouseTransferResponse getTransferById(Long id) {

        WarehouseTransfer transfer =
                warehouseTransferRepository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Warehouse transfer not found with id: "
                                                + id));

        return warehouseTransferMapper.toResponse(transfer);
    }

    // =========================================================
    // GET ALL TRANSFERS
    // =========================================================

    @Override
    @Transactional
    public Page<WarehouseTransferResponse> getAllTransfers(
            int page,
            int size) {

        Pageable pageable = PageRequest.of(page, size);

        return warehouseTransferRepository
                .findAll(pageable)
                .map(warehouseTransferMapper::toResponse);
    }

    // =========================================================
    // GET TRANSFERS BY STATUS
    // =========================================================

    @Override
    @Transactional
    public Page<WarehouseTransferResponse> getTransfersByStatus(
            TransferStatus status,
            int page,
            int size) {

        Pageable pageable = PageRequest.of(page, size);

        return warehouseTransferRepository
                .findByStatus(status, pageable)
                .map(warehouseTransferMapper::toResponse);
    }

    // =========================================================
    // APPROVE TRANSFER
    // =========================================================

    @Override
    @Transactional
    public WarehouseTransferResponse approveTransfer(
            Long id,
            String approvedBy) {

        WarehouseTransfer transfer =
                findTransfer(id);

        if (transfer.getStatus() != TransferStatus.PENDING) {

            throw new IllegalArgumentException(
                    "Only PENDING transfers can be approved");
        }

        transfer.setStatus(TransferStatus.APPROVED);
        transfer.setApprovedBy(approvedBy);
        transfer.setApprovedAt(LocalDateTime.now());

        WarehouseTransfer savedTransfer =
                warehouseTransferRepository.save(transfer);

        return warehouseTransferMapper.toResponse(savedTransfer);
    }

    // =========================================================
    // REJECT TRANSFER
    // =========================================================

    @Override
    @Transactional
    public WarehouseTransferResponse rejectTransfer(
            Long id,
            String rejectedBy) {

        WarehouseTransfer transfer =
                findTransfer(id);

        if (transfer.getStatus() != TransferStatus.PENDING) {

            throw new IllegalArgumentException(
                    "Only PENDING transfers can be rejected");
        }

        transfer.setStatus(TransferStatus.REJECTED);

        /*
         * We don't store rejectedBy separately because the current
         * entity doesn't have a rejected_by column.
         *
         * We keep the existing reason and append the rejection user.
         */
        String existingReason = transfer.getReason();

        String rejectionInfo =
                "Rejected by: " + rejectedBy;

        if (existingReason == null || existingReason.isBlank()) {
            transfer.setReason(rejectionInfo);
        } else {
            transfer.setReason(
                    existingReason + " | " + rejectionInfo);
        }

        WarehouseTransfer savedTransfer =
                warehouseTransferRepository.save(transfer);

        return warehouseTransferMapper.toResponse(savedTransfer);
    }

    // =========================================================
    // COMPLETE TRANSFER
    // =========================================================

    @Override
    @Transactional
    public WarehouseTransferResponse completeTransfer(
            Long id,
            String completedBy) {

        WarehouseTransfer transfer =
                findTransfer(id);

        if (transfer.getStatus() != TransferStatus.APPROVED) {

            throw new IllegalArgumentException(
                    "Only APPROVED transfers can be completed");
        }

        /*
         * Stock movement happens ONLY here.
         *
         * First STOCK_OUT from source.
         * Then STOCK_IN to destination.
         *
         * Because this method is transactional, if any stock
         * operation fails, the entire transaction is rolled back.
         */

        for (WarehouseTransferItem item : transfer.getItems()) {

            Long productId =
                    item.getProduct().getId();

            Integer quantity =
                    item.getQuantity();

            // Remove stock from source warehouse
            inventoryService.stockOut(
                    transfer.getSourceWarehouse().getId(),
                    productId,
                    quantity,
                    "Warehouse Transfer "
                            + transfer.getTransferNumber()
                            + " - Source",
                    completedBy);

            // Add stock to destination warehouse
            inventoryService.stockIn(
                    transfer.getDestinationWarehouse().getId(),
                    productId,
                    quantity,
                    "Warehouse Transfer "
                            + transfer.getTransferNumber()
                            + " - Destination",
                    completedBy);
        }

        transfer.setStatus(TransferStatus.COMPLETED);
        transfer.setCompletedAt(LocalDateTime.now());

        WarehouseTransfer savedTransfer =
                warehouseTransferRepository.save(transfer);

        return warehouseTransferMapper.toResponse(savedTransfer);
    }

    // =========================================================
    // CANCEL TRANSFER
    // =========================================================

    @Override
    @Transactional
    public WarehouseTransferResponse cancelTransfer(
            Long id,
            String cancelledBy) {

        WarehouseTransfer transfer =
                findTransfer(id);

        /*
         * Since stock moves only when COMPLETED, cancelling a
         * PENDING or APPROVED transfer does not require stock
         * reversal.
         */
        if (transfer.getStatus() != TransferStatus.PENDING
                && transfer.getStatus() != TransferStatus.APPROVED) {

            throw new IllegalArgumentException(
                    "Only PENDING or APPROVED transfers can be cancelled");
        }

        transfer.setStatus(TransferStatus.CANCELLED);

        String existingReason = transfer.getReason();

        String cancellationInfo =
                "Cancelled by: " + cancelledBy;

        if (existingReason == null || existingReason.isBlank()) {
            transfer.setReason(cancellationInfo);
        } else {
            transfer.setReason(
                    existingReason + " | " + cancellationInfo);
        }

        WarehouseTransfer savedTransfer =
                warehouseTransferRepository.save(transfer);

        return warehouseTransferMapper.toResponse(savedTransfer);
    }

    // =========================================================
    // FIND TRANSFER
    // =========================================================

    private WarehouseTransfer findTransfer(Long id) {

        return warehouseTransferRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Warehouse transfer not found with id: "
                                        + id));
    }

    // =========================================================
    // GENERATE TRANSFER NUMBER
    // =========================================================

    private String generateTransferNumber() {

        String timestamp =
                LocalDateTime.now()
                        .format(
                                DateTimeFormatter.ofPattern(
                                        "yyyyMMddHHmmss"));

        String transferNumber =
                "TRF-" + timestamp + "-"
                        + UUID.randomUUID()
                        .toString()
                        .substring(0, 8)
                        .toUpperCase();

        /*
         * Extremely unlikely to collide because UUID is included.
         * Still checking the database makes the uniqueness guarantee
         * explicit.
         */
        while (warehouseTransferRepository
                .existsByTransferNumber(transferNumber)) {

            transferNumber =
                    "TRF-" + timestamp + "-"
                            + UUID.randomUUID()
                            .toString()
                            .substring(0, 8)
                            .toUpperCase();
        }

        return transferNumber;
    }
}
