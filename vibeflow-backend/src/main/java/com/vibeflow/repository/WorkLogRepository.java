package com.vibeflow.repository;

import com.vibeflow.entity.WorkLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface WorkLogRepository extends JpaRepository<WorkLog, Long> {
    List<WorkLog> findByTaskId(Long taskId);
    
    @Query("SELECT SUM(w.hours) FROM WorkLog w WHERE w.taskId = ?1")
    Double sumHoursByTaskId(Long taskId);
    
    @Query("SELECT SUM(w.hours) FROM WorkLog w")
    Double sumTotalHours();
    
    @Query("SELECT w FROM WorkLog w WHERE w.createdAt BETWEEN ?1 AND ?2")
    List<WorkLog> findByCreatedAtBetween(LocalDateTime start, LocalDateTime end);
    
    @Query("SELECT w FROM WorkLog w WHERE w.userId = ?1 AND w.createdAt BETWEEN ?2 AND ?3")
    List<WorkLog> findByUserIdAndCreatedAtBetween(Long userId, LocalDateTime start, LocalDateTime end);
    
    @Query("SELECT SUM(w.hours) FROM WorkLog w WHERE w.taskId = ?1 AND w.createdAt BETWEEN ?2 AND ?3")
    Double sumHoursByTaskIdAndDateRange(Long taskId, LocalDateTime start, LocalDateTime end);
    
    @Query("SELECT SUM(w.hours) FROM WorkLog w WHERE w.userId = ?1 AND w.createdAt BETWEEN ?2 AND ?3")
    Double sumHoursByUserIdAndDateRange(Long userId, LocalDateTime start, LocalDateTime end);
}