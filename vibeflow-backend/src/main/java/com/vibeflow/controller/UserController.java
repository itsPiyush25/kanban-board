package com.vibeflow.controller;

import com.vibeflow.entity.User;
import com.vibeflow.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class UserController {
    private final UserRepository userRepository;
    
    @GetMapping("/users")
    public ResponseEntity<List<UserResponse>> getUsers() {
        List<User> users = userRepository.findAll();
        List<UserResponse> response = users.stream()
            .map(user -> new UserResponse(user.getId(), user.getEmail()))
            .collect(Collectors.toList());
        return ResponseEntity.ok(response);
    }
    
    private static class UserResponse {
        private Long id;
        private String email;
        
        public UserResponse(Long id, String email) {
            this.id = id;
            this.email = email;
        }
        
        public Long getId() {
            return id;
        }
        
        public void setId(Long id) {
            this.id = id;
        }
        
        public String getEmail() {
            return email;
        }
        
        public void setEmail(String email) {
            this.email = email;
        }
    }
}