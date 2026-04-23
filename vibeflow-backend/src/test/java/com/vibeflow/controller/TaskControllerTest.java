package com.vibeflow.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.vibeflow.dto.TaskRequest;
import com.vibeflow.dto.TaskResponse;
import com.vibeflow.entity.Task;
import com.vibeflow.entity.User;
import com.vibeflow.service.TaskService;
import com.vibeflow.service.UserService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class TaskControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private TaskService taskService;

    @MockBean
    private UserService userService;

    @Test
    @WithMockUser(username = "test@example.com")
    void testGetAllTasks() throws Exception {
        // Create mock Task entities
        Task task1 = new Task();
        task1.setId(1L);
        task1.setTitle("Task 1");
        task1.setStatus("TODO");
        task1.setPosition(0);
        task1.setCreatedAt(LocalDateTime.now());

        Task task2 = new Task();
        task2.setId(2L);
        task2.setTitle("Task 2");
        task2.setStatus("IN_PROGRESS");
        task2.setPosition(0);
        task2.setCreatedAt(LocalDateTime.now());

        List<Task> tasks = Arrays.asList(task1, task2);

        when(taskService.getAllTasks()).thenReturn(tasks);
        
        // Mock conversion
        when(taskService.convertToResponse(task1)).thenAnswer(invocation -> {
            TaskResponse response = new TaskResponse();
            response.setId(1L);
            response.setTitle("Task 1");
            response.setStatus("TODO");
            return response;
        });
        
        when(taskService.convertToResponse(task2)).thenAnswer(invocation -> {
            TaskResponse response = new TaskResponse();
            response.setId(2L);
            response.setTitle("Task 2");
            response.setStatus("IN_PROGRESS");
            return response;
        });

        mockMvc.perform(get("/api/tasks"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].title").value("Task 1"))
                .andExpect(jsonPath("$[1].title").value("Task 2"));
    }

    @Test
    @WithMockUser(username = "test@example.com")
    void testGetTaskById_Success() throws Exception {
        Task task = new Task();
        task.setId(1L);
        task.setTitle("Test Task");
        task.setStatus("TODO");
        task.setPosition(0);
        task.setCreatedAt(LocalDateTime.now());

        when(taskService.getTaskById(1L)).thenReturn(Optional.of(task));
        
        when(taskService.convertToResponse(task)).thenAnswer(invocation -> {
            TaskResponse response = new TaskResponse();
            response.setId(1L);
            response.setTitle("Test Task");
            response.setStatus("TODO");
            return response;
        });

        mockMvc.perform(get("/api/tasks/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.title").value("Test Task"))
                .andExpect(jsonPath("$.status").value("TODO"));
    }

    @Test
    @WithMockUser(username = "test@example.com")
    void testGetTaskById_NotFound() throws Exception {
        when(taskService.getTaskById(999L)).thenReturn(Optional.empty());

        mockMvc.perform(get("/api/tasks/999"))
                .andExpect(status().isNotFound());
    }

    @Test
    @WithMockUser(username = "test@example.com")
    void testCreateTask() throws Exception {
        TaskRequest request = new TaskRequest();
        request.setTitle("New Task");
        request.setAssigneeId(1L);
        request.setDueDate(LocalDate.now().plusDays(7));

        User mockUser = new User();
        mockUser.setId(1L);
        mockUser.setEmail("test@example.com");

        Task createdTask = new Task();
        createdTask.setId(1L);
        createdTask.setTitle("New Task");
        createdTask.setStatus("BACKLOG");
        createdTask.setPosition(0);
        createdTask.setCreatedBy(mockUser);
        createdTask.setCreatedAt(LocalDateTime.now());

        when(userService.findByEmail("test@example.com")).thenReturn(Optional.of(mockUser));
        when(taskService.createTask(any(TaskRequest.class), eq(mockUser))).thenReturn(createdTask);
        
        when(taskService.convertToResponse(createdTask)).thenAnswer(invocation -> {
            TaskResponse response = new TaskResponse();
            response.setId(1L);
            response.setTitle("New Task");
            response.setStatus("BACKLOG");
            TaskResponse.UserDto userDto = new TaskResponse.UserDto();
            userDto.setId(1L);
            userDto.setEmail("test@example.com");
            response.setCreatedBy(userDto);
            return response;
        });

        mockMvc.perform(post("/api/tasks")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.title").value("New Task"))
                .andExpect(jsonPath("$.status").value("BACKLOG"));
    }

    @Test
    @WithMockUser(username = "test@example.com")
    void testUpdateTask() throws Exception {
        TaskRequest request = new TaskRequest();
        request.setTitle("Updated Task");
        request.setAssigneeId(2L);

        Task updatedTask = new Task();
        updatedTask.setId(1L);
        updatedTask.setTitle("Updated Task");
        updatedTask.setStatus("BACKLOG");
        updatedTask.setPosition(0);

        when(taskService.updateTask(eq(1L), any(TaskRequest.class))).thenReturn(updatedTask);
        
        when(taskService.convertToResponse(updatedTask)).thenAnswer(invocation -> {
            TaskResponse response = new TaskResponse();
            response.setId(1L);
            response.setTitle("Updated Task");
            response.setStatus("BACKLOG");
            return response;
        });

        mockMvc.perform(put("/api/tasks/1")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Updated Task"));
    }

    @Test
    @WithMockUser(username = "test@example.com")
    void testDeleteTask() throws Exception {
        mockMvc.perform(delete("/api/tasks/1"))
                .andExpect(status().isNoContent());
    }
}