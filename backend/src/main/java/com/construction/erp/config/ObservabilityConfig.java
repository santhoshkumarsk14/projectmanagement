package com.construction.erp.config;

import com.construction.erp.security.TenantContext;
import io.micrometer.core.instrument.Meter;
import io.micrometer.core.instrument.Tag;
import io.micrometer.core.instrument.config.MeterFilter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.UUID;

/**
 * Configuration for application observability and monitoring.
 * Adds tenant_id to all metrics for multi-tenant analytics.
 */
@Configuration
public class ObservabilityConfig {

    @Bean
    public MeterFilter tenantMeterFilter() {
        return new MeterFilter() {
            @Override
            public Meter.Id map(Meter.Id id) {
                UUID tenantId = TenantContext.getCurrentTenant();
                if (tenantId != null) {
                    return id.withTag(Tag.of("tenant_id", tenantId.toString()));
                }
                return id.withTag(Tag.of("tenant_id", "GLOBAL"));
            }
        };
    }
}
