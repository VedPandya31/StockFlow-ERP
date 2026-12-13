package com.stock.dto.invoice;

import jakarta.validation.constraints.DecimalMin;
import lombok.*;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class InvoiceRequest {

    @DecimalMin(
            value = "0.0",
            inclusive = true,
            message = "Tax cannot be negative"
    )
    @Builder.Default
    private BigDecimal tax = BigDecimal.ZERO;

    @DecimalMin(
            value = "0.0",
            inclusive = true,
            message = "Discount cannot be negative"
    )
    @Builder.Default
    private BigDecimal discount = BigDecimal.ZERO;
}