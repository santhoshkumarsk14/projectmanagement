package com.construction.erp.config;

import org.modelmapper.ModelMapper;
import org.modelmapper.convention.MatchingStrategies;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.Set;

/**
 * ModelMapper Configuration
 * SECURITY: Explicitly skips all BaseEntity fields to prevent mass assignment.
 * No DTO → Entity mapping should ever overwrite id, tenantId, version, or audit fields.
 */
@Configuration
public class ModelMapperConfig {

    /**
     * Fields inherited from BaseEntity that must NEVER be set from external input.
     */
    private static final Set<String> PROTECTED_FIELDS = Set.of(
            "id", "tenantId", "createdAt", "createdBy", "updatedAt", "updatedBy",
            "isDeleted", "deletedAt", "version"
    );

    @Bean
    public ModelMapper modelMapper() {
        ModelMapper modelMapper = new ModelMapper();
        modelMapper.getConfiguration()
                .setMatchingStrategy(MatchingStrategies.STRICT)
                .setSkipNullEnabled(true)
                .setPreferNestedProperties(false)
                .setPropertyCondition(context -> {
                    // Block any property that maps to a BaseEntity protected field
                    String destName = context.getMapping().getLastDestinationProperty().getName();
                    return !PROTECTED_FIELDS.contains(destName);
                });
        return modelMapper;
    }
}
