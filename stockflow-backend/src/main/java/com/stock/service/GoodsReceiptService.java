package com.stock.service;

import com.stock.dto.purchase.GoodsReceiptRequest;
import com.stock.dto.purchase.GoodsReceiptResponse;

public interface GoodsReceiptService {

    GoodsReceiptResponse createGoodsReceipt(
            GoodsReceiptRequest request,
            String receivedBy);

    GoodsReceiptResponse getGoodsReceiptById(
            Long id);
}