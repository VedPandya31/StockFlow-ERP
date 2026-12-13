package com.stock.service.impl;

import com.stock.dto.purchase.GoodsReceiptItemRequest;
import com.stock.dto.purchase.GoodsReceiptRequest;
import com.stock.dto.purchase.GoodsReceiptResponse;
import com.stock.entity.GoodsReceipt;
import com.stock.entity.GoodsReceiptItem;
import com.stock.entity.GoodsReceiptStatus;
import com.stock.entity.Product;
import com.stock.entity.PurchaseOrder;
import com.stock.entity.PurchaseOrderItem;
import com.stock.entity.PurchaseOrderStatus;
import com.stock.exception.ResourceNotFoundException;
import com.stock.mapper.GoodsReceiptMapper;
import com.stock.repository.GoodsReceiptRepository;
import com.stock.repository.ProductRepository;
import com.stock.repository.PurchaseOrderRepository;
import com.stock.service.GoodsReceiptService;
import com.stock.service.InventoryService;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class GoodsReceiptServiceImpl
        implements GoodsReceiptService {

    private final GoodsReceiptRepository goodsReceiptRepository;
    private final PurchaseOrderRepository purchaseOrderRepository;
    private final ProductRepository productRepository;
    private final InventoryService inventoryService;
    private final GoodsReceiptMapper goodsReceiptMapper;

    // ==========================================
    // CREATE GOODS RECEIPT
    // ==========================================

    @Override
    @Transactional
    public GoodsReceiptResponse createGoodsReceipt(
            GoodsReceiptRequest request,
            String receivedBy) {

        // ------------------------------------------
        // 1. Find Purchase Order
        // ------------------------------------------

        PurchaseOrder purchaseOrder =
                purchaseOrderRepository.findById(
                                request.getPurchaseOrderId())
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Purchase order not found with id: "
                                                + request.getPurchaseOrderId()));

        // ------------------------------------------
        // 2. PO must be APPROVED
        // ------------------------------------------

        if (purchaseOrder.getStatus()
                != PurchaseOrderStatus.APPROVED) {

            throw new IllegalArgumentException(
                    "Goods receipt can only be created "
                            + "for APPROVED purchase orders");
        }

        // ------------------------------------------
        // 3. Combine duplicate products
        // ------------------------------------------

        Map<Long, Integer> requestedQuantities =
                new HashMap<>();

        for (GoodsReceiptItemRequest itemRequest :
                request.getItems()) {

            requestedQuantities.merge(
                    itemRequest.getProductId(),
                    itemRequest.getQuantity(),
                    Integer::sum
            );
        }

        // ------------------------------------------
        // 4. Calculate already received quantities
        // ------------------------------------------

        List<GoodsReceipt> previousReceipts =
                goodsReceiptRepository
                        .findByPurchaseOrderId(
                                purchaseOrder.getId());

        Map<Long, Integer> alreadyReceived =
                new HashMap<>();

        for (GoodsReceipt previousReceipt :
                previousReceipts) {

            if (previousReceipt.getStatus()
                    == GoodsReceiptStatus.CANCELLED) {

                continue;
            }

            for (GoodsReceiptItem item :
                    previousReceipt.getItems()) {

                Long productId =
                        item.getProduct().getId();

                alreadyReceived.merge(
                        productId,
                        item.getQuantity(),
                        Integer::sum
                );
            }
        }

        // ------------------------------------------
        // 5. Create Goods Receipt
        // ------------------------------------------

        GoodsReceipt receipt =
                GoodsReceipt.builder()
                        .receiptNumber(
                                generateReceiptNumber())
                        .purchaseOrder(purchaseOrder)
                        .status(
                                GoodsReceiptStatus.RECEIVED)
                        .notes(request.getNotes())
                        .items(new ArrayList<>())
                        .build();

        // ------------------------------------------
        // 6. Validate each requested item
        // ------------------------------------------

        for (Map.Entry<Long, Integer> entry :
                requestedQuantities.entrySet()) {

            Long productId =
                    entry.getKey();

            Integer receivedQuantity =
                    entry.getValue();

            // Find PO item
            PurchaseOrderItem purchaseOrderItem =
                    findPurchaseOrderItem(
                            purchaseOrder,
                            productId);

            // Product must exist in PO
            Product product =
                    productRepository.findById(productId)
                            .orElseThrow(() ->
                                    new ResourceNotFoundException(
                                            "Product not found with id: "
                                                    + productId));

            Integer orderedQuantity =
                    purchaseOrderItem.getQuantity();

            Integer previousReceivedQuantity =
                    alreadyReceived.getOrDefault(
                            productId,
                            0);

            Integer remainingQuantity =
                    orderedQuantity
                            - previousReceivedQuantity;

            // ------------------------------------------
            // Prevent over receiving
            // ------------------------------------------

            if (receivedQuantity > remainingQuantity) {

                throw new IllegalArgumentException(
                        "Cannot receive "
                                + receivedQuantity
                                + " units of product "
                                + product.getName()
                                + ". Remaining quantity: "
                                + remainingQuantity);
            }

            // ------------------------------------------
            // Create receipt item
            // ------------------------------------------

            GoodsReceiptItem receiptItem =
                    GoodsReceiptItem.builder()
                            .goodsReceipt(receipt)
                            .product(product)
                            .quantity(receivedQuantity)
                            .build();

            receipt.getItems().add(receiptItem);
        }

        // ------------------------------------------
        // 7. Save Goods Receipt
        // ------------------------------------------

        GoodsReceipt savedReceipt =
                goodsReceiptRepository.save(receipt);

        // ------------------------------------------
        // 8. Increase Inventory
        // ------------------------------------------

        for (GoodsReceiptItem receiptItem :
                savedReceipt.getItems()) {

            inventoryService.stockIn(
                    purchaseOrder
                            .getWarehouse()
                            .getId(),

                    receiptItem
                            .getProduct()
                            .getId(),

                    receiptItem.getQuantity(),

                    "Goods Receipt: "
                            + savedReceipt
                            .getReceiptNumber(),

                    receivedBy
            );
        }

        // ------------------------------------------
        // 9. Check whether PO is fully received
        // ------------------------------------------

        updatePurchaseOrderStatusIfFullyReceived(
                purchaseOrder);

        return goodsReceiptMapper.toResponse(
                savedReceipt);
    }

    // ==========================================
    // GET GOODS RECEIPT
    // ==========================================

    @Override
    @Transactional
    public GoodsReceiptResponse getGoodsReceiptById(
            Long id) {

        GoodsReceipt receipt =
                goodsReceiptRepository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Goods receipt not found with id: "
                                                + id));

        return goodsReceiptMapper.toResponse(
                receipt);
    }

    // ==========================================
    // FIND PO ITEM
    // ==========================================

    private PurchaseOrderItem findPurchaseOrderItem(
            PurchaseOrder purchaseOrder,
            Long productId) {

        return purchaseOrder
                .getItems()
                .stream()
                .filter(item ->
                        item.getProduct()
                                .getId()
                                .equals(productId))
                .findFirst()
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Product with id "
                                        + productId
                                        + " does not belong "
                                        + "to purchase order "
                                        + purchaseOrder
                                        .getOrderNumber()));
    }

    // ==========================================
    // CHECK FULL RECEIPT
    // ==========================================

    private void updatePurchaseOrderStatusIfFullyReceived(
            PurchaseOrder purchaseOrder) {

        List<GoodsReceipt> receipts =
                goodsReceiptRepository
                        .findByPurchaseOrderId(
                                purchaseOrder.getId());

        boolean fullyReceived = true;

        for (PurchaseOrderItem poItem :
                purchaseOrder.getItems()) {

            int totalReceived = 0;

            for (GoodsReceipt receipt : receipts) {

                if (receipt.getStatus()
                        == GoodsReceiptStatus.CANCELLED) {

                    continue;
                }

                for (GoodsReceiptItem receiptItem :
                        receipt.getItems()) {

                    if (receiptItem
                            .getProduct()
                            .getId()
                            .equals(
                                    poItem
                                            .getProduct()
                                            .getId())) {

                        totalReceived +=
                                receiptItem.getQuantity();
                    }
                }
            }

            if (totalReceived <
                    poItem.getQuantity()) {

                fullyReceived = false;
                break;
            }
        }

        if (fullyReceived) {

            purchaseOrder.setStatus(
                    PurchaseOrderStatus.RECEIVED);

            purchaseOrderRepository.save(
                    purchaseOrder);
        }
    }

    // ==========================================
    // GENERATE RECEIPT NUMBER
    // ==========================================

    private String generateReceiptNumber() {

        return "GR-" +
                System.currentTimeMillis();
    }
}