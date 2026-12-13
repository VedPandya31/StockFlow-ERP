package com.stock.repository;

import com.stock.entity.WarehouseTransfer;
import com.stock.enums.TransferStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface WarehouseTransferRepository
        extends JpaRepository<WarehouseTransfer, Long> {

    Optional<WarehouseTransfer> findByTransferNumber(
            String transferNumber);

    boolean existsByTransferNumber(String transferNumber);

    Page<WarehouseTransfer> findByStatus(
            TransferStatus status,
            Pageable pageable);

    Page<WarehouseTransfer>
    findBySourceWarehouseIdOrDestinationWarehouseId(
            Long sourceWarehouseId,
            Long destinationWarehouseId,
            Pageable pageable);
}