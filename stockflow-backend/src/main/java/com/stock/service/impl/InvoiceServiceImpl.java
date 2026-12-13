package com.stock.service.impl;

import com.stock.dto.invoice.InvoiceRequest;
import com.stock.dto.invoice.InvoiceResponse;
import com.stock.entity.Invoice;
import com.stock.entity.InvoiceItem;
import com.stock.entity.Product;
import com.stock.entity.SalesOrder;
import com.stock.entity.SalesOrderItem;
import com.stock.enums.InvoiceStatus;
import com.stock.enums.SalesOrderStatus;
import com.stock.exception.BadRequestException;
import com.stock.exception.ResourceNotFoundException;
import com.stock.mapper.InvoiceMapper;
import com.stock.repository.InvoiceRepository;
import com.stock.repository.SalesOrderRepository;
import com.stock.service.EmailService;
import com.stock.service.InvoiceService;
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
public class InvoiceServiceImpl implements InvoiceService {

    private final InvoiceRepository invoiceRepository;
    private final SalesOrderRepository salesOrderRepository;
    private final InvoiceMapper invoiceMapper;

    // Email service
    private final EmailService emailService;


    // =========================================================
    // CREATE INVOICE
    // =========================================================

    @Override
    @Transactional
    public InvoiceResponse createInvoice(
            Long salesOrderId,
            InvoiceRequest request,
            String createdBy) {

        // =====================================================
        // 1. FIND SALES ORDER
        // =====================================================

        SalesOrder salesOrder =
                salesOrderRepository.findById(salesOrderId)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Sales order not found with id: "
                                                + salesOrderId
                                )
                        );


        // =====================================================
        // 2. INVOICE ONLY FOR COMPLETED ORDER
        // =====================================================

        if (salesOrder.getStatus()
                != SalesOrderStatus.COMPLETED) {

            throw new BadRequestException(
                    "Invoice can only be generated for a COMPLETED sales order"
            );
        }


        // =====================================================
        // 3. PREVENT DUPLICATE INVOICE
        // =====================================================

        if (invoiceRepository.existsBySalesOrderId(
                salesOrderId)) {

            throw new BadRequestException(
                    "Invoice already exists for sales order: "
                            + salesOrder.getOrderNumber()
            );
        }


        // =====================================================
        // 4. VALIDATE REQUEST
        // =====================================================

        if (request == null) {
            request = InvoiceRequest.builder().build();
        }


        BigDecimal tax =
                request.getTax() != null
                        ? request.getTax()
                        : BigDecimal.ZERO;

        BigDecimal discount =
                request.getDiscount() != null
                        ? request.getDiscount()
                        : BigDecimal.ZERO;


        if (tax.compareTo(BigDecimal.ZERO) < 0) {

            throw new BadRequestException(
                    "Tax cannot be negative"
            );
        }


        if (discount.compareTo(BigDecimal.ZERO) < 0) {

            throw new BadRequestException(
                    "Discount cannot be negative"
            );
        }


        // =====================================================
        // 5. CALCULATE SUBTOTAL
        // =====================================================

        BigDecimal subtotal = BigDecimal.ZERO;


        Invoice invoice = Invoice.builder()
                .invoiceNumber(generateInvoiceNumber())
                .salesOrder(salesOrder)
                .customer(salesOrder.getCustomer())
                .warehouse(salesOrder.getWarehouse())
                .status(InvoiceStatus.ISSUED)
                .tax(tax)
                .discount(discount)
                .build();


        // =====================================================
        // CREATE INVOICE ITEMS
        // =====================================================

        for (SalesOrderItem salesOrderItem
                : salesOrder.getItems()) {

            Product product =
                    salesOrderItem.getProduct();

            BigDecimal unitPrice =
                    salesOrderItem.getUnitPrice();


            BigDecimal itemSubtotal =
                    unitPrice.multiply(
                            BigDecimal.valueOf(
                                    salesOrderItem.getQuantity()
                            )
                    );


            subtotal =
                    subtotal.add(itemSubtotal);


            InvoiceItem invoiceItem =
                    InvoiceItem.builder()
                            .invoice(invoice)
                            .product(product)
                            .quantity(
                                    salesOrderItem.getQuantity()
                            )
                            .unitPrice(unitPrice)
                            .subtotal(itemSubtotal)
                            .build();


            invoice.getItems().add(
                    invoiceItem
            );
        }


        // =====================================================
        // 6. VALIDATE SUBTOTAL
        // =====================================================

        if (subtotal.compareTo(BigDecimal.ZERO) <= 0) {

            throw new BadRequestException(
                    "Invoice subtotal must be greater than zero"
            );
        }


        // =====================================================
        // 7. CALCULATE GRAND TOTAL
        // =====================================================

        BigDecimal grandTotal =
                subtotal
                        .add(tax)
                        .subtract(discount);


        if (grandTotal.compareTo(
                BigDecimal.ZERO) < 0) {

            throw new BadRequestException(
                    "Grand total cannot be negative"
            );
        }


        invoice.setSubtotal(subtotal);

        invoice.setGrandTotal(grandTotal);

        invoice.setIssuedAt(
                LocalDateTime.now()
        );


        // =====================================================
        // 8. SAVE INVOICE
        // =====================================================

        Invoice savedInvoice =
                invoiceRepository.save(invoice);


        // =====================================================
        // 9. SEND INVOICE CREATED EMAIL
        // =====================================================

        try {

            if (savedInvoice.getCustomer() != null
                    && savedInvoice.getCustomer().getEmail() != null
                    && !savedInvoice.getCustomer()
                    .getEmail()
                    .isBlank()) {


                String customerName =
                        savedInvoice.getCustomer()
                                .getFullName();


                String customerEmail =
                        savedInvoice.getCustomer()
                                .getEmail();


                String subject =
                        "StockFlow - Invoice Created";


                String body =
                        "Hello "
                                + customerName
                                + ",\n\n"

                                + "Your invoice has been created "
                                + "successfully.\n\n"

                                + "Invoice Number : "
                                + savedInvoice
                                .getInvoiceNumber()
                                + "\n"

                                + "Sales Order    : "
                                + salesOrder
                                .getOrderNumber()
                                + "\n"

                                + "Subtotal       : ₹"
                                + savedInvoice
                                .getSubtotal()
                                + "\n"

                                + "Tax            : ₹"
                                + savedInvoice
                                .getTax()
                                + "\n"

                                + "Discount       : ₹"
                                + savedInvoice
                                .getDiscount()
                                + "\n"

                                + "Grand Total    : ₹"
                                + savedInvoice
                                .getGrandTotal()
                                + "\n"

                                + "Status         : "
                                + savedInvoice
                                .getStatus()
                                + "\n\n"

                                + "Thank you for using "
                                + "StockFlow ERP.\n\n"

                                + "Regards,\n"
                                + "StockFlow ERP";


                emailService.sendEmail(
                        customerEmail,
                        subject,
                        body
                );
            }

        } catch (Exception e) {

            /*
             * Email failure should not fail invoice creation.
             * Invoice has already been successfully saved.
             */

            System.err.println(
                    "Failed to send invoice creation email: "
                            + e.getMessage()
            );
        }


        // =====================================================
        // RETURN RESPONSE
        // =====================================================

        return invoiceMapper.toResponse(
                savedInvoice
        );
    }


    // =========================================================
    // GET INVOICE BY ID
    // =========================================================

    @Override
    @Transactional
    public InvoiceResponse getInvoiceById(
            Long id) {

        Invoice invoice =
                invoiceRepository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Invoice not found with id: "
                                                + id
                                )
                        );

        return invoiceMapper.toResponse(
                invoice
        );
    }


    // =========================================================
    // GET INVOICE BY NUMBER
    // =========================================================

    @Override
    @Transactional
    public InvoiceResponse getInvoiceByNumber(
            String invoiceNumber) {

        Invoice invoice =
                invoiceRepository
                        .findByInvoiceNumber(
                                invoiceNumber
                        )
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Invoice not found with number: "
                                                + invoiceNumber
                                )
                        );

        return invoiceMapper.toResponse(
                invoice
        );
    }


    // =========================================================
    // GET INVOICE BY SALES ORDER
    // =========================================================

    @Override
    @Transactional
    public InvoiceResponse getInvoiceBySalesOrder(
            Long salesOrderId) {

        Invoice invoice =
                invoiceRepository
                        .findBySalesOrderId(
                                salesOrderId
                        )
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Invoice not found for sales order: "
                                                + salesOrderId
                                )
                        );

        return invoiceMapper.toResponse(
                invoice
        );
    }


    // =========================================================
    // GET ALL INVOICES
    // =========================================================

    @Override
    @Transactional
    public Page<InvoiceResponse> getAllInvoices(
            int page,
            int size) {

        PageRequest pageable =
                PageRequest.of(page, size);

        return invoiceRepository
                .findAll(pageable)
                .map(invoiceMapper::toResponse);
    }


    // =========================================================
    // GET INVOICES BY STATUS
    // =========================================================

    @Override
    @Transactional
    public Page<InvoiceResponse> getInvoicesByStatus(
            InvoiceStatus status,
            int page,
            int size) {

        PageRequest pageable =
                PageRequest.of(page, size);

        return invoiceRepository
                .findByStatus(
                        status,
                        pageable
                )
                .map(invoiceMapper::toResponse);
    }


    // =========================================================
    // GET INVOICES BY CUSTOMER
    // =========================================================

    @Override
    @Transactional
    public Page<InvoiceResponse> getInvoicesByCustomer(
            Long customerId,
            int page,
            int size) {

        PageRequest pageable =
                PageRequest.of(page, size);

        return invoiceRepository
                .findByCustomerId(
                        customerId,
                        pageable
                )
                .map(invoiceMapper::toResponse);
    }


    // =========================================================
    // GET INVOICES BY WAREHOUSE
    // =========================================================

    @Override
    @Transactional
    public Page<InvoiceResponse> getInvoicesByWarehouse(
            Long warehouseId,
            int page,
            int size) {

        PageRequest pageable =
                PageRequest.of(page, size);

        return invoiceRepository
                .findByWarehouseId(
                        warehouseId,
                        pageable
                )
                .map(invoiceMapper::toResponse);
    }


    // =========================================================
    // MARK INVOICE AS PAID
    // =========================================================

    @Override
    @Transactional
    public InvoiceResponse markAsPaid(
            Long id) {

        Invoice invoice =
                invoiceRepository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Invoice not found with id: "
                                                + id
                                )
                        );


        // =====================================================
        // ONLY ISSUED INVOICE CAN BE PAID
        // =====================================================

        if (invoice.getStatus()
                != InvoiceStatus.ISSUED) {

            throw new BadRequestException(
                    "Only ISSUED invoices can be marked as PAID"
            );
        }


        // =====================================================
        // UPDATE STATUS
        // =====================================================

        invoice.setStatus(
                InvoiceStatus.PAID
        );

        invoice.setPaidAt(
                LocalDateTime.now()
        );


        Invoice updatedInvoice =
                invoiceRepository.save(invoice);


        // =====================================================
        // SEND INVOICE PAID EMAIL
        // =====================================================

        try {

            if (updatedInvoice.getCustomer() != null
                    && updatedInvoice.getCustomer()
                    .getEmail() != null
                    && !updatedInvoice.getCustomer()
                    .getEmail()
                    .isBlank()) {


                String customerName =
                        updatedInvoice.getCustomer()
                                .getFullName();


                String customerEmail =
                        updatedInvoice.getCustomer()
                                .getEmail();


                String subject =
                        "StockFlow - Invoice Payment Confirmed";


                String body =
                        "Hello "
                                + customerName
                                + ",\n\n"

                                + "Your invoice payment has been "
                                + "successfully confirmed.\n\n"

                                + "Invoice Number : "
                                + updatedInvoice
                                .getInvoiceNumber()
                                + "\n"

                                + "Sales Order    : "
                                + updatedInvoice
                                .getSalesOrder()
                                .getOrderNumber()
                                + "\n"

                                + "Amount Paid    : ₹"
                                + updatedInvoice
                                .getGrandTotal()
                                + "\n"

                                + "Payment Status : "
                                + updatedInvoice
                                .getStatus()
                                + "\n"

                                + "Payment Date   : "
                                + updatedInvoice
                                .getPaidAt()
                                + "\n\n"

                                + "Thank you for your payment.\n\n"

                                + "Regards,\n"
                                + "StockFlow ERP";


                emailService.sendEmail(
                        customerEmail,
                        subject,
                        body
                );
            }

        } catch (Exception e) {

            /*
             * Email failure should not fail payment update.
             * Invoice is already marked as PAID.
             */

            System.err.println(
                    "Failed to send invoice payment email: "
                            + e.getMessage()
            );
        }


        // =====================================================
        // RETURN RESPONSE
        // =====================================================

        return invoiceMapper.toResponse(
                updatedInvoice
        );
    }


    // =========================================================
    // CANCEL INVOICE
    // =========================================================

    @Override
    @Transactional
    public InvoiceResponse cancelInvoice(
            Long id) {

        Invoice invoice =
                invoiceRepository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Invoice not found with id: "
                                                + id
                                )
                        );


        if (invoice.getStatus()
                == InvoiceStatus.PAID) {

            throw new BadRequestException(
                    "Paid invoice cannot be cancelled"
            );
        }


        if (invoice.getStatus()
                == InvoiceStatus.CANCELLED) {

            throw new BadRequestException(
                    "Invoice is already cancelled"
            );
        }


        invoice.setStatus(
                InvoiceStatus.CANCELLED
        );

        invoice.setCancelledAt(
                LocalDateTime.now()
        );


        Invoice updatedInvoice =
                invoiceRepository.save(invoice);


        return invoiceMapper.toResponse(
                updatedInvoice
        );
    }


    // =========================================================
    // GENERATE INVOICE NUMBER
    // =========================================================

    private String generateInvoiceNumber() {

        String timestamp =
                LocalDateTime.now()
                        .format(
                                DateTimeFormatter.ofPattern(
                                        "yyyyMMddHHmmss"
                                )
                        );


        String randomPart =
                UUID.randomUUID()
                        .toString()
                        .substring(0, 8)
                        .toUpperCase();


        return "INV-"
                + timestamp
                + "-"
                + randomPart;
    }
}