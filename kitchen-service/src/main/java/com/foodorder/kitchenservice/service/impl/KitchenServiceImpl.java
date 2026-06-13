package com.foodorder.kitchenservice.service.impl;

import com.foodorder.kitchenservice.dto.KitchenRequest;
import com.foodorder.kitchenservice.dto.KitchenResponse;
import com.foodorder.kitchenservice.entity.KitchenTicket;
import com.foodorder.kitchenservice.repository.KitchenRepository;
import com.foodorder.kitchenservice.service.KitchenService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Slf4j
public class KitchenServiceImpl implements KitchenService {

    private final KitchenRepository kitchenRepository;

    @Autowired
    public KitchenServiceImpl(KitchenRepository kitchenRepository) {
        this.kitchenRepository = kitchenRepository;
    }

    @Override
    @Transactional
    public KitchenResponse createTicket(KitchenRequest request) {
        KitchenTicket ticket = new KitchenTicket();
        ticket.setOrderId(request.getOrderId());
        ticket.setStatus("PREPARING");

        KitchenTicket savedTicket = kitchenRepository.save(ticket);
        
        // Trigger non-blocking asynchronous food preparation simulation
        simulatePreparation(savedTicket.getId());

        return convertToResponse(savedTicket);
    }

    @Async
    public void simulatePreparation(Long ticketId) {
        try {
            // Simulate 3 seconds of kitchen cooking time
            Thread.sleep(3000);
            
            KitchenTicket ticket = kitchenRepository.findById(ticketId).orElse(null);
            if (ticket != null) {
                ticket.setStatus("READY");
                kitchenRepository.save(ticket);
                
                // Exact log trace requested
                log.info("[KitchenService] Order #{} - Food READY", ticket.getOrderId());
            }
        } catch (InterruptedException e) {
            log.error("Preparation interrupted for Ticket ID: {}", ticketId, e);
            Thread.currentThread().interrupt();
        }
    }

    private KitchenResponse convertToResponse(KitchenTicket ticket) {
        KitchenResponse response = new KitchenResponse();
        response.setId(ticket.getId());
        response.setOrderId(ticket.getOrderId());
        response.setStatus(ticket.getStatus());
        response.setCreatedAt(ticket.getCreatedAt());
        return response;
    }
}
