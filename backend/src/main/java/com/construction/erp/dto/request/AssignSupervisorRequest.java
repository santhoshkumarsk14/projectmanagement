package com.construction.erp.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

/**
 * Request to assign supervisor to project
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AssignSupervisorRequest {
    
    @NotNull(message = "Supervisor ID is required")
    private UUID supervisorId;
}
