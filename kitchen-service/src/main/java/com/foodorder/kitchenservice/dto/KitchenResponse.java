package com.foodorder.kitchenservice.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class KitchenResponse {
    private Long id;
    private Long orderId;
    private String item;
    private String status;
    private LocalDateTime createdAt;
}
