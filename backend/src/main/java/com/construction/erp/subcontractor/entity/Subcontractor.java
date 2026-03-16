package com.construction.erp.subcontractor.entity;

import com.construction.erp.common.entity.BaseEntity;
import com.construction.erp.subcontractor.enums.SubcontractorStatus;
import jakarta.persistence.*;
import lombok.*;

import java.util.List;

/**
 * Subcontractor Entity
 */
@Entity
@Table(name = "subcontractors")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Subcontractor extends BaseEntity {

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, unique = true)
    private String registrationNumber; // UEN or similar

    @Column(nullable = false)
    private String trade; // e.g., Electrical, Plumbing, HVAC

    private String contactPerson;
    private String email;
    private String phone;
    private String address;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private SubcontractorStatus status;

    private Double rating; // 1-5 stars based on performance

    // Compliance & certifications
    private boolean bizSafeLevel3; // SG specific
    private boolean cidbRegistered; // MY specific

    @OneToMany(mappedBy = "subcontractor", cascade = CascadeType.ALL)
    private List<Bid> bids;
}
