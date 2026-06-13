package com.foodorder.kitchenservice.repository;

import com.foodorder.kitchenservice.entity.KitchenTicket;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface KitchenRepository extends JpaRepository<KitchenTicket, Long> {
    // Repository skeleton placeholder
}
