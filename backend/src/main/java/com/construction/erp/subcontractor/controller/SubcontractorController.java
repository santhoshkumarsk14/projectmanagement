package com.construction.erp.subcontractor.controller;

import com.construction.erp.auth.enums.Capability;
import com.construction.erp.security.annotation.RequireCapability;
import com.construction.erp.subcontractor.entity.Subcontractor;
import com.construction.erp.subcontractor.service.SubcontractorService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/subcontractors")
@RequiredArgsConstructor
public class SubcontractorController {

    private final SubcontractorService subcontractorService;

    @GetMapping
    @RequireCapability(Capability.SUBCONTRACTOR_VIEW)
    public ResponseEntity<List<Subcontractor>> getAllSubcontractors() {
        return ResponseEntity.ok(subcontractorService.getAllSubcontractors());
    }

    @GetMapping("/{id}")
    @RequireCapability(Capability.SUBCONTRACTOR_VIEW)
    public ResponseEntity<Subcontractor> getSubcontractorById(@PathVariable UUID id) {
        return ResponseEntity.ok(subcontractorService.getSubcontractorById(id));
    }

    @PostMapping
    @RequireCapability(Capability.SUBCONTRACTOR_CREATE)
    public ResponseEntity<Subcontractor> createSubcontractor(@RequestBody Subcontractor subcontractor) {
        return ResponseEntity.ok(subcontractorService.createSubcontractor(subcontractor));
    }

    @PutMapping("/{id}")
    @RequireCapability(Capability.SUBCONTRACTOR_UPDATE)
    public ResponseEntity<Subcontractor> updateSubcontractor(@PathVariable UUID id,
            @RequestBody Subcontractor subcontractor) {
        return ResponseEntity.ok(subcontractorService.updateSubcontractor(id, subcontractor));
    }

    @DeleteMapping("/{id}")
    @RequireCapability(Capability.SUBCONTRACTOR_DELETE)
    public ResponseEntity<Void> deleteSubcontractor(@PathVariable UUID id) {
        subcontractorService.deleteSubcontractor(id);
        return ResponseEntity.noContent().build();
    }
}
