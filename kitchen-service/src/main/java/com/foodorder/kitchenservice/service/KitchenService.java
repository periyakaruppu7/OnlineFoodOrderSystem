package com.foodorder.kitchenservice.service;

import com.foodorder.kitchenservice.dto.KitchenRequest;
import com.foodorder.kitchenservice.dto.KitchenResponse;

public interface KitchenService {
    KitchenResponse createTicket(KitchenRequest request);
}
