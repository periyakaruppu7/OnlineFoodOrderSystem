package com.foodorder.orderservice.service.impl;

import com.foodorder.orderservice.dto.OrderCreatedEvent;
import com.foodorder.orderservice.dto.OrderDto;
import com.foodorder.orderservice.dto.OrderRequest;
import com.foodorder.orderservice.entity.Order;
import com.foodorder.orderservice.exception.ResourceNotFoundException;
import com.foodorder.orderservice.producer.OrderEventProducer;
import com.foodorder.orderservice.repository.OrderRepository;
import com.foodorder.orderservice.service.OrderService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@Slf4j
public class OrderServiceImpl implements OrderService {

    private final OrderRepository orderRepository;
    private final OrderEventProducer orderEventProducer;

    @Autowired
    public OrderServiceImpl(OrderRepository orderRepository, OrderEventProducer orderEventProducer) {
        this.orderRepository = orderRepository;
        this.orderEventProducer = orderEventProducer;
    }

    @Override
    @Transactional
    public Long createOrder(OrderRequest orderRequest) {
        Order order = new Order();
        order.setCustomerName(orderRequest.getCustomerName());
        order.setItem(orderRequest.getItem());
        order.setAmount(orderRequest.getAmount());
        order.setStatus("PLACED");
        
        Order savedOrder = orderRepository.save(order);
        
        // Log placement status
        log.info("[OrderService] Order #{} - PLACED", savedOrder.getId());
        
        // Publish OrderCreatedEvent over JMS
        OrderCreatedEvent event = new OrderCreatedEvent(
                savedOrder.getId(),
                savedOrder.getCustomerName(),
                savedOrder.getItem(),
                savedOrder.getAmount()
        );
        orderEventProducer.sendOrderCreatedEvent(event);
        
        return savedOrder.getId();
    }

    @Override
    @Transactional(readOnly = true)
    public List<OrderDto> getAllOrders() {
        return orderRepository.findAll().stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public OrderDto getOrderById(Long id) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + id));
        return convertToDto(order);
    }

    private OrderDto convertToDto(Order order) {
        return new OrderDto(
                order.getId(),
                order.getCustomerName(),
                order.getItem(),
                order.getAmount(),
                order.getStatus(),
                order.getCreatedAt(),
                order.getUpdatedAt()
        );
    }

    @Override
    @Transactional(propagation = org.springframework.transaction.annotation.Propagation.REQUIRES_NEW)
    public void updateStatus(Long orderId, String status) {
        Order order = orderRepository.findById(orderId).orElse(null);
        if (order != null) {
            order.setStatus(status);
            orderRepository.saveAndFlush(order);
            log.info("[OrderService] Transaction committed order #{} status to {}", orderId, status);
        } else {
            log.error("Order #{} not found for status update to {}", orderId, status);
        }
    }
}
