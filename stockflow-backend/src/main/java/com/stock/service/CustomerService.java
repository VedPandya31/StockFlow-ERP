package com.stock.service;

import com.stock.dto.customer.CustomerRequest;
import com.stock.dto.customer.CustomerResponse;
import org.springframework.data.domain.Page;

public interface CustomerService {

    CustomerResponse createCustomer(CustomerRequest request);

    Page<CustomerResponse> getAllCustomers(
            int page,
            int size,
            String sortBy,
            String direction);

    CustomerResponse getCustomerById(Long id);

    Page<CustomerResponse> searchCustomers(
            String keyword,
            int page,
            int size);

    CustomerResponse updateCustomer(
            Long id,
            CustomerRequest request);

    void deactivateCustomer(Long id);
    void activateCustomer(Long id);
}