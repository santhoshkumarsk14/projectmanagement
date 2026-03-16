package com.construction.erp.common.controller;

import com.construction.erp.common.service.StorageService;
import com.construction.erp.security.annotation.RequireCapability;
import com.construction.erp.auth.enums.Capability;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.InputStreamResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.io.InputStream;
import java.nio.file.Path;
import java.nio.file.Paths;

/**
 * Controller to handle file access, especially for local storage fallback
 */
@RestController
@RequestMapping("/api/storage")
@RequiredArgsConstructor
@Slf4j
public class StorageController {

    private final StorageService storageService;

    @GetMapping("/file")
    @RequireCapability(Capability.STORAGE_VIEW)
    public ResponseEntity<InputStreamResource> getFile(@RequestParam String path) {
        // Path traversal protection: reject any path containing directory traversal sequences
        if (path == null || path.contains("..") || path.contains("\0")) {
            log.warn("Blocked path traversal attempt: {}", path);
            return ResponseEntity.badRequest().build();
        }

        // Normalize and validate path doesn't escape intended directory
        Path normalized = Paths.get(path).normalize();
        if (normalized.isAbsolute() || normalized.startsWith("..")) {
            log.warn("Blocked absolute/traversal path: {}", path);
            return ResponseEntity.badRequest().build();
        }

        log.info("Fetching file for path: {}", normalized);
        try {
            InputStream inputStream = storageService.downloadFile(normalized.toString());
            String fileName = normalized.getFileName().toString();

            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + fileName + "\"")
                    .contentType(MediaType.APPLICATION_OCTET_STREAM)
                    .body(new InputStreamResource(inputStream));
        } catch (Exception e) {
            log.error("Error retrieving file: {}", normalized, e);
            return ResponseEntity.notFound().build();
        }
    }
}
