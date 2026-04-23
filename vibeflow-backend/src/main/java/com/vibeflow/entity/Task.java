package com.vibeflow.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;

@Entity
@Table(name = "tasks")
@Getter
@Setter
public class Task {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Size(max = 255)
    @Column(nullable = false)
    private String title;

    @Column(nullable = false)
    private String status = "BACKLOG"; // BACKLOG, TODO, IN_PROGRESS, REVIEW, TESTING, DONE, BLOCKED, CANCELLED

    @ManyToOne
    @JoinColumn(name = "assignee_id")
    private User assignee;

    @ManyToOne
    @JoinColumn(name = "created_by_id", nullable = false)
    private User createdBy;

    private LocalDate dueDate;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column
    private String priority = "MEDIUM"; // HIGH, MEDIUM, LOW

    @Column(name = "estimated_hours")
    private Integer estimatedHours = 0;

    @Column(nullable = false)
    private Integer position = 0;

    @Column(name = "created_at", updatable = false)
    private java.time.LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) {
            createdAt = java.time.LocalDateTime.now();
        }
        if (position == null) {
            position = 0;
        }
        if (priority == null) {
            priority = "MEDIUM";
        }
        if (estimatedHours == null) {
            estimatedHours = 0;
        }
    }
}