package com.stock.mapper;

import com.stock.dto.purchase.GoodsReceiptItemResponse;
import com.stock.dto.purchase.GoodsReceiptResponse;
import com.stock.entity.GoodsReceipt;
import com.stock.entity.GoodsReceiptItem;
import org.springframework.stereotype.Component;

import java.util.stream.Collectors;

@Component
public class GoodsReceiptMapper {

    public GoodsReceiptResponse toResponse(
            GoodsReceipt receipt) {

        return GoodsReceiptResponse.builder()
                .id(receipt.getId())
                .receiptNumber(receipt.getReceiptNumber())
                .purchaseOrderId(
                        receipt.getPurchaseOrder().getId())
                .purchaseOrderNumber(
                        receipt.getPurchaseOrder().getOrderNumber())
                .supplierId(
                        receipt.getPurchaseOrder()
                                .getSupplier()
                                .getId())
                .supplierName(
                        receipt.getPurchaseOrder()
                                .getSupplier()
                                .getName())
                .warehouseId(
                        receipt.getPurchaseOrder()
                                .getWarehouse()
                                .getId())
                .warehouseName(
                        receipt.getPurchaseOrder()
                                .getWarehouse()
                                .getWarehouseName())
                .status(receipt.getStatus())
                .notes(receipt.getNotes())
                .receivedAt(receipt.getReceivedAt())
                .items(
                        receipt.getItems()
                                .stream()
                                .map(this::toItemResponse)
                                .collect(Collectors.toList())
                )
                .build();
    }

    private GoodsReceiptItemResponse toItemResponse(
            GoodsReceiptItem item) {

        return GoodsReceiptItemResponse.builder()
                .id(item.getId())
                .productId(
                        item.getProduct().getId())
                .productName(
                        item.getProduct().getName())
                .sku(
                        item.getProduct().getSku())
                .quantity(
                        item.getQuantity())
                .build();
    }
}