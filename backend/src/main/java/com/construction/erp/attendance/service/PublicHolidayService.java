package com.construction.erp.attendance.service;

import com.construction.erp.attendance.entity.PublicHoliday;
import com.construction.erp.attendance.repository.PublicHolidayRepository;
import com.construction.erp.common.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PublicHolidayService {

    private final PublicHolidayRepository holidayRepository;

    public List<PublicHoliday> getAllHolidays(UUID tenantId) {
        return holidayRepository.findByTenantId(tenantId);
    }

    public boolean isHoliday(LocalDate date, UUID tenantId) {
        return holidayRepository.findByHolidayDateAndTenantId(date, tenantId).isPresent();
    }

    @Transactional
    public PublicHoliday createHoliday(PublicHoliday holiday, UUID tenantId) {
        holiday.setTenantId(tenantId);
        return holidayRepository.save(holiday);
    }

    @Transactional
    public void deleteHoliday(UUID id, UUID tenantId) {
        PublicHoliday holiday = holidayRepository.findById(id)
                .filter(h -> h.getTenantId().equals(tenantId))
                .orElseThrow(() -> new ResourceNotFoundException("PublicHoliday", "id", id));
        holidayRepository.delete(holiday);
    }
}
