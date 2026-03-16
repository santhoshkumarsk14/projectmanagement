package com.construction.erp.worker.service;

import com.construction.erp.common.exception.OperationFailedException;
import com.construction.erp.common.exception.ResourceNotFoundException;
import com.construction.erp.common.service.StorageService;
import com.construction.erp.notification.entity.NotificationPriority;
import com.construction.erp.notification.entity.NotificationType;
import com.construction.erp.notification.service.NotificationService;
import com.construction.erp.worker.dto.WorkerDocumentRequest;
import com.construction.erp.worker.dto.WorkerDocumentResponse;
import com.construction.erp.worker.entity.Worker;
import com.construction.erp.worker.entity.WorkerDocument;
import com.construction.erp.worker.repository.WorkerDocumentRepository;
import com.construction.erp.worker.repository.WorkerRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class WorkerDocumentService {

    private final WorkerDocumentRepository documentRepository;
    private final WorkerRepository workerRepository;
    private final NotificationService notificationService;
    private final StorageService storageService;
    private final ModelMapper modelMapper;

    public List<WorkerDocumentResponse> getWorkerDocuments(UUID workerId) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        return documentRepository.findByWorkerIdAndTenantId(workerId, tenantId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public WorkerDocumentResponse uploadDocument(UUID tenantId, WorkerDocumentRequest request, MultipartFile file) {
        Worker worker = workerRepository.findByIdAndTenantId(request.getWorkerId(), tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Worker", "id", request.getWorkerId()));

        String filePath;
        try {
            String fileName = UUID.randomUUID().toString() + "_" + file.getOriginalFilename();
            filePath = storageService.uploadFile(
                    tenantId,
                    "worker-docs/" + worker.getId(),
                    fileName,
                    file.getInputStream(),
                    file.getSize(),
                    file.getContentType());
        } catch (IOException e) {
            log.error("Failed to upload document file", e);
            throw new OperationFailedException("uploadDocument", "File upload failed", e);
        }

        WorkerDocument doc = WorkerDocument.builder()
                .worker(worker)
                .docType(request.getDocType())
                .docNo(request.getDocNo())
                .issueDate(request.getIssueDate())
                .expiryDate(request.getExpiryDate())
                .filePath(filePath)
                .status(request.getStatus())
                .build();
        doc.setTenantId(tenantId);

        return mapToResponse(documentRepository.save(doc));
    }

    @Transactional
    public void deleteDocument(UUID tenantId, UUID docId) {
        WorkerDocument doc = documentRepository.findById(docId)
                .filter(d -> d.getTenantId().equals(tenantId))
                .orElseThrow(() -> new ResourceNotFoundException("WorkerDocument", "id", docId));
        documentRepository.delete(doc);
    }

    /**
     * Scheduled task logic to check for expiring documents
     */
    public void checkDocumentExpirations(UUID tenantId) {
        LocalDate today = LocalDate.now();
        List<WorkerDocument> allDocs = documentRepository.findByTenantIdAndExpiryDateBefore(tenantId, today.plusDays(91));

        for (WorkerDocument doc : allDocs) {
            if (doc.getExpiryDate() == null)
                continue;

            long daysUntilExpiry = ChronoUnit.DAYS.between(today, doc.getExpiryDate());

            if (daysUntilExpiry <= 0) {
                notifyExpiry(doc, "CRITICAL: Document Expired", NotificationPriority.URGENT);
            } else if (daysUntilExpiry <= 7) {
                notifyExpiry(doc, "CRITICAL: Document expiring in " + daysUntilExpiry + " days",
                        NotificationPriority.URGENT);
            } else if (daysUntilExpiry <= 30) {
                notifyExpiry(doc, "Warning: Document expiring in " + daysUntilExpiry + " days",
                        NotificationPriority.HIGH);
            } else if (daysUntilExpiry <= 90) {
                notifyExpiry(doc, "Notice: Document expiring in " + daysUntilExpiry + " days",
                        NotificationPriority.NORMAL);
            }
        }
    }

    private void notifyExpiry(WorkerDocument doc, String title, NotificationPriority priority) {
        String message = String.format("Worker %s: %s (%s) expires on %s",
                doc.getWorker().getFullName(),
                doc.getDocType(),
                doc.getDocNo(),
                doc.getExpiryDate());

        notificationService.createNotification(
                null, // Target all admin/HR roles logic should be inside notificationService or
                      // specific here
                doc.getTenantId(),
                title,
                message,
                NotificationType.ALERT,
                priority,
                "/dashboard/workers/profile/" + doc.getWorker().getId(),
                "WORKER_DOC");
    }

    private WorkerDocumentResponse mapToResponse(WorkerDocument doc) {
        WorkerDocumentResponse response = modelMapper.map(doc, WorkerDocumentResponse.class);
        response.setWorkerId(doc.getWorker().getId());
        response.setWorkerName(doc.getWorker().getFullName());
        return response;
    }
}
