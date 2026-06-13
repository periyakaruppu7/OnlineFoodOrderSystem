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

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Map;

@Component("processPaymentDelegate")
@Slf4j
public class ProcessPaymentDelegate implements JavaDelegate {

    private final RestTemplate restTemplate = new RestTemplate();
    private static final String PAYMENT_SERVICE_URL = "http://localhost:8082/api/payments";
    private final OrderService orderService;

    @Autowired
    public ProcessPaymentDelegate(OrderService orderService) {
        this.orderService = orderService;
    }

    @Override
    public void execute(DelegateExecution execution) throws Exception {
        Long orderId = (Long) execution.getVariable("orderId");
        BigDecimal amount = (BigDecimal) execution.getVariable("amount");

        log.info("Executing Payment delegate for Order ID: {} with amount: {}", orderId, amount);

        // Prepare request payload for Payment API
        Map<String, Object> request = new HashMap<>();
        request.put("orderId", orderId);
        request.put("amount", amount);

        try {
            // Post payload to Payment Service REST API
            ResponseEntity<PaymentResponseDto> responseEntity = restTemplate.postForEntity(
                    PAYMENT_SERVICE_URL, 
                    request, 
                    PaymentResponseDto.class
            );

            PaymentResponseDto response = responseEntity.getBody();

            if (response != null && "SUCCESS".equalsIgnoreCase(response.getStatus())) {
                log.info("Payment SUCCESS response received for Order ID: {}", orderId);
                execution.setVariable("paymentSuccess", true);
                updateOrderStatus(orderId, "PAYMENT_SUCCESS");
            } else {
                log.warn("Payment FAILED response received for Order ID: {}", orderId);
                execution.setVariable("paymentSuccess", false);
                updateOrderStatus(orderId, "PAYMENT_FAILED");
            }
        } catch (Exception e) {
            log.error("Payment REST API connection failed for Order ID: {}", orderId, e);
            execution.setVariable("paymentSuccess", false);
            updateOrderStatus(orderId, "PAYMENT_FAILED");
        }
    }

    private void updateOrderStatus(Long orderId, String status) {
        orderService.updateStatus(orderId, status);
    }

    // Helper static class to deserialize Payment response
    @Data
    private static class PaymentResponseDto {
        private Long id;
        private Long orderId;
        private BigDecimal amount;
        private String status;
    }
}
