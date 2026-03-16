package com.construction.erp.site.entity;

import com.construction.erp.common.entity.BaseEntity;
import com.construction.erp.project.entity.Project;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity(name = "SiteDailyLog")
@Table(name = "site_logs")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DailyLog extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "project_id", nullable = false)
    private Project project;

    @Column(nullable = false)
    private String reportedBy; // User name or ID

    @Column(nullable = false)
    private String action;

    @Enumerated(EnumType.STRING)
    private LogType type;

    private LocalDateTime logTime;
}
