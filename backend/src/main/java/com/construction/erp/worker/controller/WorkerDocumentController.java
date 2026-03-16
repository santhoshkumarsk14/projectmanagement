package com.construction.erp.worker.controller;

import com.construction.erp.auth.enums.Capability;
import com.construction.erp.security.annotation.RequireCapability;
import com.construction.erp.security.TenantContext;
import com.construction.erp.worker.dto.WorkerDocumentRequest;
import com.construction.erp.worker.dto.WorkerDocumentResponse;
import com.construction.erp.worker.service.WorkerDocumentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/worker-documents")
@RequiredArgsConstructor
public class WorkerDocumentController {

    private final WorkerDocumentService documentService;

    @GetMapping("/worker/{workerId}")
    @RequireCapability(Capability.WORKER_VIEW_FULL)
    public ResponseEntity<List<WorkerDocumentResponse>> getWorkerDocuments(@PathVariable UUID workerId) {
        return ResponseEntity.ok(documentService.getWorkerDocuments(workerId));
    }

    @PostMapping(consumes = org.springframework.http.MediaType.MULTIPART_FORM_DATA_VALUE)
    @RequireCapability(Capability.WORKER_PROFILE_EDIT)
    public ResponseEntity<WorkerDocumentResponse> uploadDocument(
            @RequestPart("request") @Valid WorkerDocumentRequest docRequest,
            @RequestPart("file") org.springframework.web.multipart.MultipartFile file) {
        return ResponseEntity.ok(documentService.uploadDocument(TenantContext.getCurrentTenant(), docRequest, file));
    }

    @DeleteMapping("/{id}")
    @RequireCapability(Capability.WORKER_PROFILE_EDIT)
    public ResponseEntity<Void> deleteDocument(@PathVariable UUID id) {
        documentService.deleteDocument(TenantContext.getCurrentTenant(), id);
        return ResponseEntity.noContent().build();
    }
}
