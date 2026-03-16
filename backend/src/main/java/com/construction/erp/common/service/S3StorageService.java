package com.construction.erp.common.service;

import com.construction.erp.common.exception.StorageException;
import io.awspring.cloud.s3.S3Template;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;

import java.io.IOException;
import java.io.InputStream;
import java.util.UUID;

/**
 * AWS S3 Implementation of StorageService
 */
@Slf4j
@RequiredArgsConstructor
public class S3StorageService implements StorageService {

    private final S3Template s3Template;

    @Value("${spring.cloud.aws.s3.bucket}")
    private String bucketName;

    @Override
    public String uploadFile(UUID tenantId, String folder, String fileName, InputStream inputStream, long contentLength,
            String contentType) {
        String key = String.format("%s/%s/%s", tenantId, folder, fileName);
        log.info("Uploading file to S3: {}/{}", bucketName, key);
        s3Template.upload(bucketName, key, inputStream);
        return key;
    }

    @Override
    public void deleteFile(String fileUrl) {
        log.info("Deleting file from S3: {}/{}", bucketName, fileUrl);
        s3Template.deleteObject(bucketName, fileUrl);
    }

    @Override
    public InputStream downloadFile(String fileUrl) {
        log.info("Downloading file from S3: {}/{}", bucketName, fileUrl);
        try {
            return s3Template.download(bucketName, fileUrl).getInputStream();
        } catch (IOException e) {
            log.error("Failed to download file from S3: {}", fileUrl, e);
            throw new StorageException("Could not download file: " + fileUrl, e);
        }
    }

    @Override
    public String getPublicUrl(String fileUrl) {
        // Return a standard S3 public URL.
        // Note: For private buckets, this would require pre-signed URLs.
        return String.format("https://%s.s3.amazonaws.com/%s", bucketName, fileUrl);
    }
}
