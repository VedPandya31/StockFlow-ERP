package com.stock.config;

import io.swagger.v3.oas.models.ExternalDocumentation;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class SwaggerConfig {

    @Bean
    public OpenAPI stockFlowOpenAPI() {

        return new OpenAPI()
                .info(new Info()
                        .title("StockFlow ERP API")
                        .description("Inventory & Warehouse Management System")
                        .version("1.0.0")
                        .contact(new Contact()
                                .name("Ved Pandya")
                                .email("ved@example.com"))
                        .license(new License()
                                .name("MIT")))
                .externalDocs(new ExternalDocumentation()
                        .description("Project Documentation"));
    }

}