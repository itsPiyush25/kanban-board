package com.vibeflow.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
public class TaskRequest {
    @NotBlank
    @Size(max = 255)
    private String title;
    
    private String description;
    private String status;
    private Long assigneeId;
    private String priority;
    private Integer estimatedHours;
    private LocalDate dueDate;
}