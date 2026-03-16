package com.construction.erp.attendance.controller;

import com.construction.erp.attendance.entity.PublicHoliday;
import com.construction.erp.attendance.service.PublicHolidayService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import com.construction.erp.security.annotation.RequireCapability;
import com.construction.erp.auth.enums.Capability;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/holidays")
@RequiredArgsConstructor
public class PublicHolidayController {

    private final PublicHolidayService holidayService;

    @GetMapping
    @RequireCapability(Capability.HOLIDAY_VIEW)
    public ResponseEntity<List<PublicHoliday>> getAllHolidays() {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        return ResponseEntity.ok(holidayService.getAllHolidays(tenantId));
    }

    @PostMapping
    @RequireCapability(Capability.HOLIDAY_CREATE)
    public ResponseEntity<PublicHoliday> createHoliday(@RequestBody PublicHoliday holiday) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        return ResponseEntity.ok(holidayService.createHoliday(holiday, tenantId));
    }

    @DeleteMapping("/{id}")
    @RequireCapability(Capability.HOLIDAY_DELETE)
    public ResponseEntity<Void> deleteHoliday(@PathVariable UUID id) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        holidayService.deleteHoliday(id, tenantId);
        return ResponseEntity.noContent().build();
    }
}
