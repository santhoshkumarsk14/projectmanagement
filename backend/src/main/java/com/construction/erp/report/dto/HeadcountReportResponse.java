package com.construction.erp.report.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class HeadcountReportResponse {
    private String projectName;
    private Integer requiredHeadcount;
    private Integer actualDeployed;
    private Integer gap;
}
