package com.vibeflow.controller;

import com.vibeflow.dto.MoveTaskRequest;
import com.vibeflow.entity.Task;
import com.vibeflow.repository.TaskRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tasks")
@RequiredArgsConstructor
public class MoveController {
    private final TaskRepository taskRepository;
    
    @PutMapping("/{id}/move")
    @Transactional
    public ResponseEntity<Void> moveTask(
            @PathVariable Long id,
            @RequestBody MoveTaskRequest request) {
        Task task = taskRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Task not found"));
        
        String oldStatus = task.getStatus();
        String newStatus = request.getNewStatus();
        Integer newPosition = request.getNewPosition();
        
        if (newStatus != null && !newStatus.equals(oldStatus)) {
            // Move to different column
            // Shift positions in old column (decrease positions for tasks after the moved task)
            List<Task> oldColumnTasks = taskRepository.findByStatusOrderByPositionAsc(oldStatus);
            for (Task t : oldColumnTasks) {
                if (t.getPosition() > task.getPosition()) {
                    t.setPosition(t.getPosition() - 1);
                }
            }
            taskRepository.saveAll(oldColumnTasks);
            
            // Shift positions in new column to make room
            List<Task> newColumnTasks = taskRepository.findByStatusOrderByPositionAsc(newStatus);
            if (newPosition == null || newPosition > newColumnTasks.size()) {
                newPosition = newColumnTasks.size();
            }
            for (Task t : newColumnTasks) {
                if (t.getPosition() >= newPosition) {
                    t.setPosition(t.getPosition() + 1);
                }
            }
            taskRepository.saveAll(newColumnTasks);
            
            // Update the moved task
            task.setStatus(newStatus);
            task.setPosition(newPosition);
            taskRepository.save(task);
        } else if (newPosition != null) {
            // Reorder within same column
            List<Task> columnTasks = taskRepository.findByStatusOrderByPositionAsc(oldStatus);
            int oldPos = task.getPosition();
            int newPos = newPosition;
            
            if (newPos >= columnTasks.size()) {
                newPos = columnTasks.size() - 1;
            }
            if (newPos < 0) {
                newPos = 0;
            }
            
            // Update positions
            for (Task t : columnTasks) {
                if (t.getId().equals(id)) {
                    t.setPosition(newPos);
                } else if (oldPos < newPos && t.getPosition() > oldPos && t.getPosition() <= newPos) {
                    t.setPosition(t.getPosition() - 1);
                } else if (oldPos > newPos && t.getPosition() >= newPos && t.getPosition() < oldPos) {
                    t.setPosition(t.getPosition() + 1);
                }
            }
            taskRepository.saveAll(columnTasks);
        }
        
        return ResponseEntity.ok().build();
    }
}