package com.stock.repository;

import com.stock.entity.Supplier;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface SupplierRepository
        extends JpaRepository<Supplier, Long> {

    Optional<Supplier> findByNameIgnoreCase(String name);

    Optional<Supplier> findByEmailIgnoreCase(String email);



    boolean existsByNameIgnoreCase(String name);

    Page<Supplier>
    findByNameContainingIgnoreCaseOrCityContainingIgnoreCaseOrEmailContainingIgnoreCase(
            String name,
            String city,
            String email,
            Pageable pageable
    );
}