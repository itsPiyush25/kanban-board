package com.vibeflow.service;

import com.vibeflow.dto.TaskRequest;
import com.vibeflow.dto.TaskResponse;
import com.vibeflow.entity.Task;
import com.vibeflow.entity.User;
import com.vibeflow.repository.TaskRepository;
import com.vibeflow.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TaskService {
    private final TaskRepository taskRepository;
    private final UserRepository userRepository;
    
    public Task createTask(TaskRequest request, User createdBy) {
        Task task = new Task();
        task.setTitle(request.getTitle());
        task.setDescription(request.getDescription());
        task.setStatus(request.getStatus() != null ? request.getStatus() : "BACKLOG");
        task.setPriority(request.getPriority() != null ? request.getPriority() : "MEDIUM");
        task.setEstimatedHours(request.getEstimatedHours() != null ? request.getEstimatedHours() : 0);
        task.setCreatedBy(createdBy);
        
        if (request.getAssigneeId() != null) {
            userRepository.findById(request.getAssigneeId())
                .ifPresent(task::setAssignee);
        }
        
        if (request.getDueDate() != null) {
            task.setDueDate(request.getDueDate());
        }
        
        // Set position to end of the appropriate status section
        String status = task.getStatus();
        Integer maxPos = taskRepository.findMaxPositionByStatus(status);
        task.setPosition(maxPos != null ? maxPos + 1 : 0);
        
        return taskRepository.save(task);
    }
    
    public List<Task> getAllTasks() {
        return taskRepository.findAllByOrderByStatusAscPositionAsc();
    }
    
    public List<Task> getTasksByStatus(String status) {
        return taskRepository.findByStatusOrderByPositionAsc(status);
    }
    
    public Optional<Task> getTaskById(Long id) {
        return taskRepository.findById(id);
    }
    
    @Transactional
    public Task updateTask(Long id, TaskRequest request) {
        Task task = taskRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Task not found"));
        
        if (request.getTitle() != null) {
            task.setTitle(request.getTitle());
        }
        
        if (request.getDescription() != null) {
            task.setDescription(request.getDescription());
        }
        
        if (request.getStatus() != null) {
            task.setStatus(request.getStatus());
        }
        
        if (request.getPriority() != null) {
            task.setPriority(request.getPriority());
        }
        
        if (request.getEstimatedHours() != null) {
            task.setEstimatedHours(request.getEstimatedHours());
        }
        
        if (request.getAssigneeId() != null) {
            userRepository.findById(request.getAssigneeId())
                .ifPresent(task::setAssignee);
        } else {
            task.setAssignee(null);
        }
        
        if (request.getDueDate() != null) {
            task.setDueDate(request.getDueDate());
        }
        
        return taskRepository.save(task);
    }
    
    @Transactional
    public void deleteTask(Long id) {
        taskRepository.deleteById(id);
    }
    
    public TaskResponse convertToResponse(Task task) {
        TaskResponse response = new TaskResponse();
        response.setId(task.getId());
        response.setTitle(task.getTitle());
        response.setDescription(task.getDescription());
        response.setStatus(task.getStatus());
        response.setPriority(task.getPriority());
        response.setEstimatedHours(task.getEstimatedHours());
        response.setDueDate(task.getDueDate());
        response.setPosition(task.getPosition());
        response.setCreatedAt(task.getCreatedAt());
        
        if (task.getCreatedBy() != null) {
            TaskResponse.UserDto createdByDto = new TaskResponse.UserDto();
            createdByDto.setId(task.getCreatedBy().getId());
            createdByDto.setEmail(task.getCreatedBy().getEmail());
            response.setCreatedBy(createdByDto);
        }
        
        if (task.getAssignee() != null) {
            TaskResponse.UserDto assigneeDto = new TaskResponse.UserDto();
            assigneeDto.setId(task.getAssignee().getId());
            assigneeDto.setEmail(task.getAssignee().getEmail());
            response.setAssignee(assigneeDto);
        }
        
        return response;
    }
}