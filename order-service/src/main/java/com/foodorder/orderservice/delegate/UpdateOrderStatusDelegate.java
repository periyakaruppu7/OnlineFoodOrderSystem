package com.foodorder.orderservice.delegate;

import com.foodorder.orderservice.service.OrderService;
import lombok.extern.slf4j.Slf4j;
import org.camunda.bpm.engine.delegate.DelegateExecution;
import org.camunda.bpm.engine.delegate.JavaDelegate;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

@Component("updateOrderStatusDelegate")
@Slf4j
public class UpdateOrderStatusDelegate implements JavaDelegate {

    private final OrderService orderService;

    @Autowired
    public UpdateOrderStatusDelegate(OrderService orderService) {
        this.orderService = orderService;
    }

    @Override
    public void execute(DelegateExecution execution) throws Exception {
        Long orderId = (Long) execution.getVariable("orderId");
        log.info("Updating order status to DELIVERED for Order ID: {}", orderId);
        orderService.updateStatus(orderId, "DELIVERED");
    }
}
