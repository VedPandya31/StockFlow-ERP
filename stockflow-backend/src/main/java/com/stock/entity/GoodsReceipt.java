package com.stock.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(
        name = "goods_receipts",
        indexes = {
                @Index(
                        name = "idx_goods_receipt_number",
                        columnList = "receipt_number"
                )
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class GoodsReceipt {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(
            name = "receipt_number",
            nullable = false,
            unique = true,
            length = 50
    )
    private String receiptNumber;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "purchase_order_id", nullable = false)
    private PurchaseOrder purchaseOrder;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    @Builder.Default
    private GoodsReceiptStatus status =
            GoodsReceiptStatus.RECEIVED;

    @Column(length = 500)
    private String notes;

    @Column(name = "received_at", nullable = false)
    private LocalDateTime receivedAt;

    @OneToMany(
            mappedBy = "goodsReceipt",
            cascade = CascadeType.ALL,
            orphanRemoval = true
    )
    @Builder.Default
    private List<GoodsReceiptItem> items =
            new ArrayList<>();

    @PrePersist
    public void onCreate() {
        receivedAt = LocalDateTime.now();
    }
}