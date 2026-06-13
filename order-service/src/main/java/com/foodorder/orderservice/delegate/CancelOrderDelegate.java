package com.foodorder.orderservice.delegate;

import com.foodorder.orderservice.service.OrderService;
import lombok.extern.slf4j.Slf4j;
import org.camunda.bpm.engine.delegate.DelegateExecution;
import org.camunda.bpm.engine.delegate.JavaDelegate;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

@Component("cancelOrderDelegate")
@Slf4j
public class CancelOrderDelegate implements JavaDelegate {

    private final OrderService orderService;

    @Autowired
    public CancelOrderDelegate(OrderService orderService) {
        this.orderService = orderService;
    }

    @Override
    public void execute(DelegateExecution execution) throws Exception {
        Long orderId = (Long) execution.getVariable("orderId");
        log.warn("Updating order status to CANCELLED for Order ID: {}", orderId);
        orderService.updateStatus(orderId, "CANCELLED");
    }
}
