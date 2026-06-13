package com.foodorder.paymentservice.service;

import com.foodorder.paymentservice.dto.PaymentRequest;
import com.foodorder.paymentservice.dto.PaymentResponse;

public interface PaymentService {
    PaymentResponse processPayment(PaymentRequest paymentRequest);
}
