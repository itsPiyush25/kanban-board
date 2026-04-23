package com.vibeflow.dto;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Setter
public class TaskResponse {
    private Long id;
    private String title;
    private String description;
    private String status;
    private String priority;
    private Integer estimatedHours;
    private UserDto assignee;
    private UserDto createdBy;
    private LocalDate dueDate;
    private Integer position;
    private LocalDateTime createdAt;
    
    @Getter
    @Setter
    public static class UserDto {
        private Long id;
        private String email;
    }
}