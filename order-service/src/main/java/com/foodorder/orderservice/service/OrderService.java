package com.foodorder.orderservice.service;

import com.foodorder.orderservice.dto.OrderDto;
import com.foodorder.orderservice.dto.OrderRequest;

import java.util.List;

public interface OrderService {
    Long createOrder(OrderRequest orderRequest);
    List<OrderDto> getAllOrders();
    OrderDto getOrderById(Long id);
    void updateStatus(Long orderId, String status);
}
