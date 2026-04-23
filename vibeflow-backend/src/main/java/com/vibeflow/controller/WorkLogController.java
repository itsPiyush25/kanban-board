package com.vibeflow.controller;

import com.vibeflow.dto.WorkLogRequest;
import com.vibeflow.entity.Task;
import com.vibeflow.entity.User;
import com.vibeflow.entity.WorkLog;
import com.vibeflow.repository.TaskRepository;
import com.vibeflow.repository.UserRepository;
import com.vibeflow.repository.WorkLogRepository;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tasks")
@RequiredArgsConstructor
public class WorkLogController {
    private final WorkLogRepository workLogRepository;
    private final TaskRepository taskRepository;
    private final UserRepository userRepository;
    
    @PostMapping("/{id}/worklog")
    public ResponseEntity<Void> addWorkLog(
            @PathVariable Long id,
            @Valid @RequestBody WorkLogRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        Task task = taskRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Task not found"));
        
        User user = userRepository.findByEmail(userDetails.getUsername())
            .orElseThrow(() -> new RuntimeException("User not found"));
        
        WorkLog workLog = new WorkLog();
        workLog.setTaskId(task.getId());
        workLog.setUserId(user.getId());
        workLog.setHours(request.getHours());
        workLog.setDescription(request.getDescription());
        
        workLogRepository.save(workLog);
        return ResponseEntity.ok().build();
    }
    
    @GetMapping("/{id}/worklogs")
    public ResponseEntity<List<WorkLog>> getWorkLogs(@PathVariable Long id) {
        List<WorkLog> workLogs = workLogRepository.findByTaskId(id);
        return ResponseEntity.ok(workLogs);
    }
}