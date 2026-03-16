package com.construction.erp.project.repository;

import com.construction.erp.project.entity.Task;
import com.construction.erp.project.entity.Task.TaskStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface TaskRepository extends JpaRepository<Task, UUID> {

    List<Task> findByProjectIdAndIsDeletedFalse(UUID projectId);

    List<Task> findByAssignedToIdAndIsDeletedFalse(UUID userId);

    List<Task> findByProjectIdAndAssignedToIdAndIsDeletedFalse(UUID projectId, UUID userId);

    List<Task> findByProjectIdAndStatusAndIsDeletedFalse(UUID projectId, TaskStatus status);

    @Query("SELECT t FROM Task t WHERE t.project.id IN :projectIds AND t.isDeleted = false")
    List<Task> findByProjectIdsAndIsDeletedFalse(@Param("projectIds") List<UUID> projectIds);

    @Query("SELECT t FROM Task t WHERE t.assignedTo.id = :userId AND t.status IN :statuses AND t.isDeleted = false")
    List<Task> findByAssignedToIdAndStatusInAndIsDeletedFalse(@Param("userId") UUID userId, @Param("statuses") List<TaskStatus> statuses);

    @Query("SELECT COUNT(t) FROM Task t WHERE t.project.id = :projectId AND t.status = :status AND t.isDeleted = false")
    long countByProjectIdAndStatus(@Param("projectId") UUID projectId, @Param("status") TaskStatus status);
}
