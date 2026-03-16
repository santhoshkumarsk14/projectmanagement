package com.construction.erp.client.dto;

import com.construction.erp.milestone.dto.MilestoneResponse;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProjectProgressResponse {
    private UUID projectId;
    private String projectName;
    private String status;
    private Integer totalMilestones;
    private Integer completedMilestones;
    private Integer overallProgress;
    private List<MilestoneResponse> milestones;
}
