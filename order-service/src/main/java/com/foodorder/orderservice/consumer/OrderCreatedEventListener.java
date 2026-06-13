package com.foodorder.orderservice.consumer;

import com.foodorder.orderservice.config.ActiveMQConfig;
import com.foodorder.orderservice.dto.OrderCreatedEvent;
import lombok.extern.slf4j.Slf4j;
import org.camunda.bpm.engine.RuntimeService;
import org.camunda.bpm.engine.runtime.ProcessInstance;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jms.annotation.JmsListener;
import org.springframework.stereotype.Component;

import java.util.HashMap;
import java.util.Map;

@Component
@Slf4j
public class OrderCreatedEventListener {

    private final RuntimeService runtimeService;

    @Autowired
    public OrderCreatedEventListener(RuntimeService runtimeService) {
        this.runtimeService = runtimeService;
    }

    @JmsListener(destination = ActiveMQConfig.ORDER_CREATED_QUEUE)
    public void receiveOrderCreatedEvent(OrderCreatedEvent event) {
        log.info("Received OrderCreatedEvent from ActiveMQ for Order ID: {}", event.getOrderId());
        
        try {
            // Prepare execution variables for the Camunda process instance
            Map<String, Object> variables = new HashMap<>();
            variables.put("orderId", event.getOrderId());
            variables.put("customerName", event.getCustomerName());
            variables.put("item", event.getItem());
            variables.put("amount", event.getAmount());

            // Start process instance using key 'order-process'
            ProcessInstance processInstance = runtimeService.startProcessInstanceByKey("order-process", variables);
            
            log.info("Successfully started Camunda process instance ID: {} for Order ID: {}", 
                    processInstance.getId(), event.getOrderId());
        } catch (Exception e) {
            log.error("Error initiating Camunda process for Order ID: {}", event.getOrderId(), e);
        }
    }
}
