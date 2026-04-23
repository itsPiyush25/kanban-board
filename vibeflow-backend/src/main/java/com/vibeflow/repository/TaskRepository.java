package com.vibeflow.repository;

import com.vibeflow.entity.Task;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TaskRepository extends JpaRepository<Task, Long> {
    List<Task> findByStatusOrderByPositionAsc(String status);
    List<Task> findAllByOrderByStatusAscPositionAsc();
    
    @Query("SELECT MAX(t.position) FROM Task t WHERE t.status = ?1")
    Integer findMaxPositionByStatus(String status);
}