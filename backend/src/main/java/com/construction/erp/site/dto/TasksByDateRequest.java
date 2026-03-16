package com.construction.erp.site.dto;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.UUID;

/**
 * DTO for Tasks By Date Request - Request for date filtering of tasks
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TasksByDateRequest {
    private LocalDate date;
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID projectId;
    private String status;
    private String assignedTeam;
}
