package com.construction.erp.common.service;

import java.io.InputStream;
import java.util.UUID;

/**
 * Interface for file storage services (Local or Cloud)
 */
public interface StorageService {
    /**
     * Upload a file to storage
     */
    String uploadFile(UUID tenantId, String folder, String fileName, InputStream inputStream, long contentLength,
            String contentType);

    /**
     * Delete a file from storage
     */
    void deleteFile(String fileUrl);

    /**
     * Download a file as InputStream
     */
    InputStream downloadFile(String fileUrl);

    /**
     * Get a publicly accessible URL for the file
     */
    String getPublicUrl(String fileUrl);
}
