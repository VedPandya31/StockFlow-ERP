package com.stock.controller;

import com.stock.service.EmailService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/email")
@RequiredArgsConstructor
public class EmailController {

    private final EmailService emailService;

    @PostMapping("/test")
    public ResponseEntity<String> sendTestEmail(
            @RequestParam String to) {

        emailService.sendEmail(
                to,
                "StockFlow Email Test",
                "This is a test email from StockFlow ERP."
        );

        return ResponseEntity.ok(
                "Test email sent successfully"
        );
    }
}