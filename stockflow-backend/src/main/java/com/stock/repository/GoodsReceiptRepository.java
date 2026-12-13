package com.stock.repository;

import com.stock.entity.GoodsReceipt;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface GoodsReceiptRepository
        extends JpaRepository<GoodsReceipt, Long> {

    Optional<GoodsReceipt> findByReceiptNumber(
            String receiptNumber);

    boolean existsByReceiptNumber(
            String receiptNumber);

    List<GoodsReceipt> findByPurchaseOrderId(
            Long purchaseOrderId);
}