package com.vibeflow.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class WorkLogRequest {
    @NotNull
    @Positive
    private Double hours;
    
    private String description;
}