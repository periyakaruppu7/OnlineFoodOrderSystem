package com.foodorder.deliveryservice.service.impl;

import com.foodorder.deliveryservice.dto.DeliveryRequest;
import com.foodorder.deliveryservice.dto.DeliveryResponse;
import com.foodorder.deliveryservice.entity.Delivery;
import com.foodorder.deliveryservice.repository.DeliveryRepository;
import com.foodorder.deliveryservice.service.DeliveryService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Random;

@Service
@Slf4j
public class DeliveryServiceImpl implements DeliveryService {

    private final DeliveryRepository deliveryRepository;
    private final String[] drivers = {"John Doe", "Jane Smith", "Courier Bob", "Alice Driver"};
    private final Random random = new Random();

    @Autowired
    public DeliveryServiceImpl(DeliveryRepository deliveryRepository) {
        this.deliveryRepository = deliveryRepository;
    }

    @Override
    @Transactional
    public DeliveryResponse assignDelivery(DeliveryRequest request) {
        String driverName = request.getDriverName();
        if (driverName == null || driverName.isBlank()) {
            driverName = drivers[random.nextInt(drivers.length)];
        }

        Delivery delivery = new Delivery();
        delivery.setOrderId(request.getOrderId());
        delivery.setDriverName(driverName);
        delivery.setStatus("ASSIGNED");

        Delivery savedDelivery = deliveryRepository.save(delivery);

        // Trigger background delivery simulation
        simulateDelivery(savedDelivery.getId());

        return convertToResponse(savedDelivery);
    }

    @Async
    public void simulateDelivery(Long deliveryId) {
        try {
            // Simulate 3 seconds of travel transit time
            Thread.sleep(3000);

            Delivery delivery = deliveryRepository.findById(deliveryId).orElse(null);
            if (delivery != null) {
                delivery.setStatus("DELIVERED");
                deliveryRepository.save(delivery);

                // Exact log trace requested
                log.info("[DeliveryService] Order #{} - DELIVERED", delivery.getOrderId());
            }
        } catch (InterruptedException e) {
            log.error("Delivery simulation interrupted for Delivery ID: {}", deliveryId, e);
            Thread.currentThread().interrupt();
        }
    }

    private DeliveryResponse convertToResponse(Delivery delivery) {
        return new DeliveryResponse(
                delivery.getId(),
                delivery.getOrderId(),
                delivery.getDriverName(),
                delivery.getStatus(),
                delivery.getCreatedAt()
        );
    }
}
