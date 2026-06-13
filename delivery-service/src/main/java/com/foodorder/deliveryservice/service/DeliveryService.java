package com.foodorder.deliveryservice.service;

import com.foodorder.deliveryservice.dto.DeliveryRequest;
import com.foodorder.deliveryservice.dto.DeliveryResponse;

public interface DeliveryService {
    DeliveryResponse assignDelivery(DeliveryRequest request);
}
