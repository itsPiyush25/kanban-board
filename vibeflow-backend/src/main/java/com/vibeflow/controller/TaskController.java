package com.vibeflow.controller;

import com.vibeflow.dto.StatsResponse;
import com.vibeflow.dto.TaskRequest;
import com.vibeflow.dto.TaskResponse;
import com.vibeflow.entity.Task;
import com.vibeflow.entity.User;
import com.vibeflow.service.TaskService;
import com.vibeflow.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/tasks")
@RequiredArgsConstructor
public class TaskController {
    private final TaskService taskService;
    private final UserService userService;
    
    @GetMapping
    public ResponseEntity<List<TaskResponse>> getAllTasks() {
        List<Task> tasks = taskService.getAllTasks();
        List<TaskResponse> responses = tasks.stream()
            .map(taskService::convertToResponse)
            .collect(Collectors.toList());
        return ResponseEntity.ok(responses);
    }
    
    @GetMapping("/stats")
    public ResponseEntity<StatsResponse> getStats() {
        List<Task> tasks = taskService.getAllTasks();
        long totalTasks = tasks.size();
        long completedTasks = tasks.stream().filter(t -> "DONE".equals(t.getStatus())).count();
        long inProgressTasks = tasks.stream().filter(t -> "IN_PROGRESS".equals(t.getStatus())).count();
        long blockedTasks = tasks.stream().filter(t -> "BLOCKED".equals(t.getStatus())).count();
        
        StatsResponse stats = new StatsResponse(totalTasks, completedTasks, inProgressTasks, blockedTasks);
        return ResponseEntity.ok(stats);
    }
    
    @PostMapping
    public ResponseEntity<TaskResponse> createTask(
            @Valid @RequestBody TaskRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        User createdBy = userService.findByEmail(userDetails.getUsername())
            .orElseThrow(() -> new RuntimeException("User not found"));
        
        Task task = taskService.createTask(request, createdBy);
        return ResponseEntity.ok(taskService.convertToResponse(task));
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<TaskResponse> updateTask(
            @PathVariable Long id,
            @Valid @RequestBody TaskRequest request) {
        Task task = taskService.updateTask(id, request);
        return ResponseEntity.ok(taskService.convertToResponse(task));
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTask(@PathVariable Long id) {
        taskService.deleteTask(id);
        return ResponseEntity.noContent().build();
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<TaskResponse> getTask(@PathVariable Long id) {
        Task task = taskService.getTaskById(id)
            .orElseThrow(() -> new RuntimeException("Task not found"));
        return ResponseEntity.ok(taskService.convertToResponse(task));
    }
}