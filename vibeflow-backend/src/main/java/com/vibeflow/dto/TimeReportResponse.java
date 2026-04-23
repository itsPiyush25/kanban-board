package com.vibeflow.dto;

import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class TimeReportResponse {
    private List<TimeReportItem> tasks;
    private Double grandTotal;
    
    @Getter
    @Setter
    public static class TimeReportItem {
        private Long taskId;
        private String title;
        private String status;
        private String assigneeEmail;
        private Double totalHours;
        private List<WorkLogItem> workLogs;
    }
    
    @Getter
    @Setter
    public static class WorkLogItem {
        private String date;
        private Double hours;
        private String description;
    }
}