package com.construction.erp.common.config;

import com.construction.erp.common.service.LocalStorageService;
import com.construction.erp.common.service.S3StorageService;
import com.construction.erp.common.service.StorageService;
import io.awspring.cloud.s3.S3Template;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class StorageConfig {

    @Bean
    @ConditionalOnProperty(name = "app.storage.type", havingValue = "s3")
    public StorageService s3StorageService(S3Template s3Template) {
        return new S3StorageService(s3Template);
    }

    @Bean
    @ConditionalOnProperty(name = "app.storage.type", havingValue = "local", matchIfMissing = true)
    public StorageService localStorageService() {
        return new LocalStorageService();
    }
}
