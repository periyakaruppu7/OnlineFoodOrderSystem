package com.foodorder.orderservice.delegate;

import com.foodorder.orderservice.service.OrderService;
import lombok.Data;
import lombok.extern.slf4j.Slf4j;
import org.camunda.bpm.engine.delegate.DelegateExecution;
import org.camunda.bpm.engine.delegate.JavaDelegate;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.Map;

@Component("sendToKitchenDelegate")
@Slf4j
public class SendToKitchenDelegate implements JavaDelegate {

    private final RestTemplate restTemplate = new RestTemplate();
    private static final String KITCHEN_SERVICE_URL = "http://localhost:8083/api/kitchen";
    private final OrderService orderService;

    @Autowired
    public SendToKitchenDelegate(OrderService orderService) {
        this.orderService = orderService;
    }

    @Override
    public void execute(DelegateExecution execution) throws Exception {
        Long orderId = (Long) execution.getVariable("orderId");
        String item = (String) execution.getVariable("item");

        log.info("Executing Kitchen delegate for Order ID: {} and Item: {}", orderId, item);

        // Prepare request payload for Kitchen API
        Map<String, Object> request = new HashMap<>();
        request.put("orderId", orderId);
        request.put("item", item);

        try {
            // Post payload to Kitchen Service REST API
            ResponseEntity<KitchenResponseDto> responseEntity = restTemplate.postForEntity(
                    KITCHEN_SERVICE_URL, 
                    request, 
                    KitchenResponseDto.class
            );

            KitchenResponseDto response = responseEntity.getBody();

            if (response != null) {
                log.info("Kitchen ticket created successfully. Ticket ID: {}, Status: {}", 
                        response.getId(), response.getStatus());
                
                // Update process variables
                execution.setVariable("kitchenTicketId", response.getId());
                execution.setVariable("kitchenStatus", response.getStatus());
                
                // Update order status to KITCHEN_PREPARING in DB
                updateOrderStatus(orderId, "KITCHEN_PREPARING");
            } else {
                log.error("Failed to receive ticket details from Kitchen Service for Order ID: {}", orderId);
                throw new RuntimeException("Kitchen service response was empty");
            }
        } catch (Exception e) {
            log.error("Kitchen REST API connection failed for Order ID: {}", orderId, e);
            throw e; // Propagate exception to trigger Camunda incidents/retries
        }
    }

    private void updateOrderStatus(Long orderId, String status) {
        orderService.updateStatus(orderId, status);
    }

    // Helper static class to deserialize Kitchen response
    @Data
    private static class KitchenResponseDto {
        private Long id;
        private Long orderId;
        private String status;
    }
}
