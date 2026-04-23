package com.vibeflow.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class MoveTaskRequest {
    private String newStatus;
    private Integer newPosition;
}