package com.foodorder.deliveryservice.controller;

import com.foodorder.deliveryservice.dto.DeliveryRequest;
import com.foodorder.deliveryservice.dto.DeliveryResponse;
import com.foodorder.deliveryservice.service.DeliveryService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/deliveries")
public class DeliveryController {

    private final DeliveryService deliveryService;

    @Autowired
    public DeliveryController(DeliveryService deliveryService) {
        this.deliveryService = deliveryService;
    }

    @PostMapping
    public ResponseEntity<DeliveryResponse> assignDelivery(@Valid @RequestBody DeliveryRequest deliveryRequest) {
        DeliveryResponse response = deliveryService.assignDelivery(deliveryRequest);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }
}
