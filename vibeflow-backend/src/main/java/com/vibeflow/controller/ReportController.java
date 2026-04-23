package com.vibeflow.controller;

import com.vibeflow.dto.TimeReportResponse;
import com.vibeflow.entity.Task;
import com.vibeflow.entity.WorkLog;
import com.vibeflow.repository.TaskRepository;
import com.vibeflow.repository.WorkLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/reports")
@RequiredArgsConstructor
public class ReportController {
    private final TaskRepository taskRepository;
    private final WorkLogRepository workLogRepository;
    
    @GetMapping("/time")
    public ResponseEntity<TimeReportResponse> getTimeReport(
            @RequestParam String startDate,
            @RequestParam String endDate,
            @RequestParam(required = false) Long userId) {
        
        // Parse dates
        LocalDate start = LocalDate.parse(startDate, DateTimeFormatter.ISO_DATE);
        LocalDate end = LocalDate.parse(endDate, DateTimeFormatter.ISO_DATE);
        LocalDateTime startDateTime = start.atStartOfDay();
        LocalDateTime endDateTime = end.atTime(23, 59, 59);
        
        // Fetch work logs based on filters
        List<WorkLog> workLogs;
        if (userId != null) {
            workLogs = workLogRepository.findByUserIdAndCreatedAtBetween(userId, startDateTime, endDateTime);
        } else {
            workLogs = workLogRepository.findByCreatedAtBetween(startDateTime, endDateTime);
        }
        
        // Group work logs by taskId
        Map<Long, List<WorkLog>> workLogsByTask = workLogs.stream()
                .collect(Collectors.groupingBy(WorkLog::getTaskId));
        
        // Fetch all tasks that have work logs (or all tasks? we'll filter tasks that have logs)
        List<Long> taskIdsWithLogs = workLogsByTask.keySet().stream().toList();
        List<Task> tasks = taskRepository.findAllById(taskIdsWithLogs);
        
        // Build response items
        List<TimeReportResponse.TimeReportItem> items = tasks.stream().map(task -> {
            TimeReportResponse.TimeReportItem item = new TimeReportResponse.TimeReportItem();
            item.setTaskId(task.getId());
            item.setTitle(task.getTitle());
            item.setStatus(task.getStatus());
            
            if (task.getAssignee() != null) {
                item.setAssigneeEmail(task.getAssignee().getEmail());
            }
            
            List<WorkLog> taskLogs = workLogsByTask.get(task.getId());
            Double totalHours = taskLogs.stream()
                    .mapToDouble(WorkLog::getHours)
                    .sum();
            item.setTotalHours(totalHours);
            
            // Map work logs to WorkLogItem DTOs
            List<TimeReportResponse.WorkLogItem> workLogItems = taskLogs.stream().map(log -> {
                TimeReportResponse.WorkLogItem wli = new TimeReportResponse.WorkLogItem();
                wli.setDate(log.getCreatedAt().toLocalDate().toString()); // format as date string
                wli.setHours(log.getHours());
                wli.setDescription(log.getDescription());
                return wli;
            }).collect(Collectors.toList());
            item.setWorkLogs(workLogItems);
            
            return item;
        }).collect(Collectors.toList());
        
        // Calculate grand total
        Double grandTotal = items.stream()
                .mapToDouble(TimeReportResponse.TimeReportItem::getTotalHours)
                .sum();
        
        TimeReportResponse response = new TimeReportResponse();
        response.setTasks(items);
        response.setGrandTotal(grandTotal);
        
        return ResponseEntity.ok(response);
    }
}