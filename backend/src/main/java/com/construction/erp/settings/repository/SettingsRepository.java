package com.construction.erp.settings.repository;

import com.construction.erp.settings.entity.Settings;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface SettingsRepository extends JpaRepository<Settings, UUID> {

    Optional<Settings> findBySettingKeyAndTenantId(String settingKey, UUID tenantId);

    List<Settings> findByCategoryAndTenantId(String category, UUID tenantId);

    boolean existsBySettingKeyAndTenantId(String settingKey, UUID tenantId);

    void deleteBySettingKeyAndTenantId(String settingKey, UUID tenantId);
}
