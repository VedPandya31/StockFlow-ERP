package com.stock.repository;

import com.stock.entity.StockMovement;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface StockMovementRepository
        extends JpaRepository<StockMovement, Long> {

}