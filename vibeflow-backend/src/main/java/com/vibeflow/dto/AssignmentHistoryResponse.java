package com.vibeflow.dto;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
public class AssignmentHistoryResponse {
    private Long id;
    private Long taskId;
    private String oldAssigneeEmail;
    private String newAssigneeEmail;
    private String changedByEmail;
    private LocalDateTime changedAt;
}