package com.vibeflow.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class StatsResponse {
    private long totalTasks;
    private long completedTasks;
    private long inProgressTasks;
    private long blockedTasks;
    
    public StatsResponse() {}
    
    public StatsResponse(long totalTasks, long completedTasks, long inProgressTasks, long blockedTasks) {
        this.totalTasks = totalTasks;
        this.completedTasks = completedTasks;
        this.inProgressTasks = inProgressTasks;
        this.blockedTasks = blockedTasks;
    }
}