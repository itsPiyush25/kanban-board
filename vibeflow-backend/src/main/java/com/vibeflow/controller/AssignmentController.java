package com.vibeflow.controller;

import com.vibeflow.dto.AssignTaskRequest;
import com.vibeflow.dto.AssignmentHistoryResponse;
import com.vibeflow.entity.AssignmentHistory;
import com.vibeflow.entity.Task;
import com.vibeflow.entity.User;
import com.vibeflow.repository.AssignmentHistoryRepository;
import com.vibeflow.repository.TaskRepository;
import com.vibeflow.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/tasks")
@RequiredArgsConstructor
public class AssignmentController {
    private final TaskRepository taskRepository;
    private final UserRepository userRepository;
    private final AssignmentHistoryRepository assignmentHistoryRepository;
    
    @PutMapping("/{id}/assign")
    @Transactional
    public ResponseEntity<Void> assignTask(
            @PathVariable Long id,
            @RequestBody AssignTaskRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        Task task = taskRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Task not found"));
        
        User changedBy = userRepository.findByEmail(userDetails.getUsername())
            .orElseThrow(() -> new RuntimeException("User not found"));
        
        Long oldAssigneeId = task.getAssignee() != null ? task.getAssignee().getId() : null;
        Long newAssigneeId = request.getUserId();
        
        // Update task assignee
        if (request.getUserId() == null) {
            task.setAssignee(null);
        } else {
            User assignee = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new RuntimeException("Assignee not found"));
            task.setAssignee(assignee);
        }
        taskRepository.save(task);
        
        // Record history
        AssignmentHistory history = new AssignmentHistory();
        history.setTaskId(task.getId());
        history.setOldAssigneeId(oldAssigneeId);
        history.setNewAssigneeId(newAssigneeId);
        history.setChangedBy(changedBy.getId());
        history.setChangedAt(LocalDateTime.now());
        assignmentHistoryRepository.save(history);
        
        return ResponseEntity.ok().build();
    }
    
    @GetMapping("/{id}/history")
    public ResponseEntity<List<AssignmentHistoryResponse>> getAssignmentHistory(@PathVariable Long id) {
        List<AssignmentHistory> histories = assignmentHistoryRepository.findByTaskIdOrderByChangedAtDesc(id);
        
        List<AssignmentHistoryResponse> responses = histories.stream().map(history -> {
            AssignmentHistoryResponse response = new AssignmentHistoryResponse();
            response.setId(history.getId());
            response.setTaskId(history.getTaskId());
            
            if (history.getOldAssigneeId() != null) {
                userRepository.findById(history.getOldAssigneeId())
                    .ifPresent(user -> response.setOldAssigneeEmail(user.getEmail()));
            }
            
            if (history.getNewAssigneeId() != null) {
                userRepository.findById(history.getNewAssigneeId())
                    .ifPresent(user -> response.setNewAssigneeEmail(user.getEmail()));
            }
            
            if (history.getChangedBy() != null) {
                userRepository.findById(history.getChangedBy())
                    .ifPresent(user -> response.setChangedByEmail(user.getEmail()));
            }
            
            response.setChangedAt(history.getChangedAt());
            return response;
        }).collect(Collectors.toList());
        
        return ResponseEntity.ok(responses);
    }
}