package com.construction.erp.common.service;

import com.construction.erp.common.exception.StorageException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

/**
 * Local Filesystem Implementation of StorageService
 */
@Slf4j
public class LocalStorageService implements StorageService {

    @Value("${app.storage.local-path:./storage}")
    private String storagePath;

    @Override
    public String uploadFile(UUID tenantId, String folder, String fileName, InputStream inputStream, long contentLength,
            String contentType) {
        try {
            Path tenantDir = Paths.get(storagePath, tenantId.toString(), folder);
            if (!Files.exists(tenantDir)) {
                Files.createDirectories(tenantDir);
            }
            Path targetPath = tenantDir.resolve(fileName);
            Files.copy(inputStream, targetPath, StandardCopyOption.REPLACE_EXISTING);
            log.info("Stored file locally at: {}", targetPath);
            return targetPath.toString();
        } catch (IOException e) {
            log.error("Failed to store file locally", e);
            throw new StorageException("Local storage failure", e);
        }
    }

    @Override
    public void deleteFile(String fileUrl) {
        try {
            Files.deleteIfExists(Paths.get(fileUrl));
            log.info("Deleted local file: {}", fileUrl);
        } catch (IOException e) {
            log.error("Failed to delete local file: {}", fileUrl, e);
        }
    }

    @Override
    public InputStream downloadFile(String fileUrl) {
        try {
            return Files.newInputStream(Paths.get(fileUrl));
        } catch (IOException e) {
            log.error("Failed to read local file: {}", fileUrl, e);
            throw new StorageException("Failed to read local file", e);
        }
    }

    @Override
    public String getPublicUrl(String fileUrl) {
        // In local development, we expose a download endpoint
        return "/api/storage/file?path=" + fileUrl;
    }
}
