package com.foodorder.orderservice.delegate;

import lombok.Data;
import lombok.extern.slf4j.Slf4j;
import org.camunda.bpm.engine.delegate.DelegateExecution;
import org.camunda.bpm.engine.delegate.JavaDelegate;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.Map;

@Component("assignDeliveryDelegate")
@Slf4j
public class AssignDeliveryDelegate implements JavaDelegate {

    private final RestTemplate restTemplate = new RestTemplate();
    private static final String DELIVERY_SERVICE_URL = "http://localhost:8084/api/deliveries";

    @Override
    public void execute(DelegateExecution execution) throws Exception {
        Long orderId = (Long) execution.getVariable("orderId");

        log.info("Executing Delivery delegate for Order ID: {}", orderId);

        // Prepare request payload for Delivery API
        Map<String, Object> request = new HashMap<>();
        request.put("orderId", orderId);

        try {
            // Post payload to Delivery Service REST API
            ResponseEntity<DeliveryResponseDto> responseEntity = restTemplate.postForEntity(
                    DELIVERY_SERVICE_URL, 
                    request, 
                    DeliveryResponseDto.class
            );

            DeliveryResponseDto response = responseEntity.getBody();

            if (response != null) {
                log.info("Delivery assigned successfully. Delivery ID: {}, Driver: {}, Status: {}", 
                        response.getId(), response.getDriverName(), response.getStatus());
                
                // Update process variables
                execution.setVariable("deliveryTicketId", response.getId());
                execution.setVariable("driverName", response.getDriverName());
                execution.setVariable("deliveryStatus", response.getStatus());
            } else {
                log.error("Failed to receive assignment details from Delivery Service for Order ID: {}", orderId);
                throw new RuntimeException("Delivery service response was empty");
            }
        } catch (Exception e) {
            log.error("Delivery REST API connection failed for Order ID: {}", orderId, e);
            throw e; // Propagate exception to trigger Camunda retry logic
        }
    }

    // Helper static class to deserialize Delivery response
    @Data
    private static class DeliveryResponseDto {
        private Long id;
        private Long orderId;
        private String driverName;
        private String status;
    }
}
