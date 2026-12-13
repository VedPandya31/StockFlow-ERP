package com.stock.config;

import java.time.LocalDateTime;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.stock.entity.User;
import com.stock.enums.Role;
import com.stock.repository.UserRepository;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner initDatabase(UserRepository userRepository,
                                   PasswordEncoder passwordEncoder) {

        return args -> {

            if (!userRepository.existsByEmail("admin@stockflow.com")) {

                User admin = User.builder()
                        .fullName("System Administrator")
                        .email("admin@stockflow.com")
                        .password(passwordEncoder.encode("Admin@123"))
                        .role(Role.ADMIN)
                        .enabled(true)
                        .createdAt(LocalDateTime.now())
                        .updatedAt(LocalDateTime.now())
                        .build();

                userRepository.save(admin);

                System.out.println("✅ Default Admin Created");
            }

        };
    }

}