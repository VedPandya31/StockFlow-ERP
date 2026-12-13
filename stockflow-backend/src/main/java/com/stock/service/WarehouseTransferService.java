package com.stock.service;

import com.stock.dto.transfer.WarehouseTransferRequest;
import com.stock.dto.transfer.WarehouseTransferResponse;
import com.stock.enums.TransferStatus;
import org.springframework.data.domain.Page;

public interface WarehouseTransferService {

    WarehouseTransferResponse createTransfer(
            WarehouseTransferRequest request,
            String requestedBy);

    WarehouseTransferResponse getTransferById(
            Long id);

    Page<WarehouseTransferResponse> getAllTransfers(
            int page,
            int size);

    Page<WarehouseTransferResponse> getTransfersByStatus(
            TransferStatus status,
            int page,
            int size);

    WarehouseTransferResponse approveTransfer(
            Long id,
            String approvedBy);

    WarehouseTransferResponse rejectTransfer(
            Long id,
            String rejectedBy);

    WarehouseTransferResponse completeTransfer(
            Long id,
            String completedBy);

    WarehouseTransferResponse cancelTransfer(
            Long id,
            String cancelledBy);
}