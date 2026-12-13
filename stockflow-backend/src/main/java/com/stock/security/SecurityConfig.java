package com.stock.security;

import lombok.RequiredArgsConstructor;

import java.util.List;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;

import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

@Configuration
@EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;
    private final CustomUserDetailsService userDetailsService;
    private final PasswordEncoder passwordEncoder;

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http)
            throws Exception {

        http
                // ==============================
                // CORS
                // ==============================
                .cors(cors ->
                        cors.configurationSource(
                                corsConfigurationSource()
                        )
                )

                // ==============================
                // CSRF
                // ==============================
                .csrf(csrf -> csrf.disable())

                // ==============================
                // AUTHORIZATION RULES
                // ==============================
                .authorizeHttpRequests(auth -> auth

                        // ==============================
                        // PUBLIC ENDPOINTS
                        // ==============================
                        .requestMatchers(
                                "/api/auth/**",
                                "/v3/api-docs/**",
                                "/swagger-ui/**",
                                "/swagger-ui.html"
                        ).permitAll()

                        // ==============================
                        // USERS
                        // ==============================
                        .requestMatchers(
                                "/api/users/**"
                        ).authenticated()

                        // ==============================
                        // INVENTORY MANAGER + ADMIN
                        // ==============================
                        .requestMatchers(
                                "/api/inventory/**",
                                "/api/warehouses/**",
                                "/api/products/**",
                                "/api/categories/**",
                                "/api/brands/**",
                                "/api/product-images/**",
                                "/api/stock-movements/**",
                                "/api/warehouse-transfers/**"
                        ).hasAnyRole(
                                "ADMIN",
                                "INVENTORY_MANAGER"
                        )

                        // ==============================
                        // SUPPLIER - OWN PURCHASE ORDERS
                        // ==============================
                        .requestMatchers(
                                "/api/purchase-orders/supplier/**"
                        ).hasRole("SUPPLIER")

                        // ==============================
                        // SUPPLIERS / PURCHASE
                        // ==============================
                        .requestMatchers(
                                "/api/suppliers/**",
                                "/api/purchase-orders/**",
                                "/api/goods-receipts/**"
                        ).hasAnyRole(
                                "ADMIN",
                                "INVENTORY_MANAGER"
                        )

                        // ==============================
                        // SALES
                        // ==============================
                        .requestMatchers(
                                "/api/customers/**",
                                "/api/sales-orders/**",
                                "/api/invoices/**"
                        ).hasAnyRole(
                                "ADMIN",
                                "SALES_EXECUTIVE"
                        )

                        // ==============================
                        // DASHBOARD
                        // ==============================
                        .requestMatchers(
                                "/api/dashboard/**"
                        ).hasAnyRole(
                                "ADMIN",
                                "INVENTORY_MANAGER",
                                "SALES_EXECUTIVE",
                                "SUPPLIER"
                        )

                        // ==============================
                        // REPORTS
                        // ==============================
                        .requestMatchers(
                                "/api/reports/**"
                        ).hasAnyRole(
                                "ADMIN",
                                "INVENTORY_MANAGER",
                                "SALES_EXECUTIVE"
                        )

                        // ==============================
                        // EMAIL - ADMIN ONLY
                        // ==============================
                        .requestMatchers(
                                "/api/email/**"
                        ).hasRole("ADMIN")

                        // ==============================
                        // ALL OTHER ENDPOINTS
                        // ==============================
                        .anyRequest().authenticated()
                )

                // ==============================
                // JWT = STATELESS
                // ==============================
                .sessionManagement(session ->
                        session.sessionCreationPolicy(
                                SessionCreationPolicy.STATELESS
                        )
                )

                // ==============================
                // AUTHENTICATION PROVIDER
                // ==============================
                .authenticationProvider(
                        authenticationProvider()
                )

                // ==============================
                // JWT FILTER
                // ==============================
                .addFilterBefore(
                        jwtAuthenticationFilter,
                        UsernamePasswordAuthenticationFilter.class
                );

        return http.build();
    }

    // ==============================
    // CORS CONFIGURATION
    // ==============================
    @Bean
    CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration configuration =
                new CorsConfiguration();

        configuration.setAllowedOrigins(
                List.of("http://localhost:5173")
        );

        configuration.setAllowedMethods(
                List.of(
                        "GET",
                        "POST",
                        "PUT",
                        "PATCH",
                        "DELETE",
                        "OPTIONS"
                )
        );

        configuration.setAllowedHeaders(
                List.of("*")
        );

        configuration.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source =
                new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration(
                "/**",
                configuration
        );

        return source;
    }

    // ==============================
    // AUTHENTICATION PROVIDER
    // ==============================
    @Bean
    AuthenticationProvider authenticationProvider() {

        DaoAuthenticationProvider provider =
                new DaoAuthenticationProvider();

        provider.setUserDetailsService(
                userDetailsService
        );

        provider.setPasswordEncoder(
                passwordEncoder
        );

        return provider;
    }

    // ==============================
    // AUTHENTICATION MANAGER
    // ==============================
    @Bean
    AuthenticationManager authenticationManager(
            AuthenticationConfiguration configuration)
            throws Exception {

        return configuration.getAuthenticationManager();
    }
}