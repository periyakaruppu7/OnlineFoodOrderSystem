package com.foodorder.orderservice.producer;

import com.foodorder.orderservice.config.ActiveMQConfig;
import com.foodorder.orderservice.dto.OrderCreatedEvent;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jms.core.JmsTemplate;
import org.springframework.stereotype.Component;

@Component
@Slf4j
public class OrderEventProducer {

    private final JmsTemplate jmsTemplate;

    @Autowired
    public OrderEventProducer(JmsTemplate jmsTemplate) {
        this.jmsTemplate = jmsTemplate;
    }

    public void sendOrderCreatedEvent(OrderCreatedEvent event) {
        log.info("Sending OrderCreatedEvent to queue '{}' for Order ID: {}", 
                ActiveMQConfig.ORDER_CREATED_QUEUE, event.getOrderId());
        
        jmsTemplate.convertAndSend(ActiveMQConfig.ORDER_CREATED_QUEUE, event);
    }
}
