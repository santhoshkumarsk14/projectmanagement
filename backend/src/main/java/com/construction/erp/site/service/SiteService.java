package com.construction.erp.site.service;

import com.construction.erp.common.exception.ResourceNotFoundException;
import com.construction.erp.project.entity.Project;
import com.construction.erp.project.repository.ProjectRepository;
import com.construction.erp.site.dto.DailyLogRequest;
import com.construction.erp.site.dto.DailyLogResponse;
import com.construction.erp.site.dto.LogsSummaryResponse;
import com.construction.erp.site.dto.WeatherResponse;
import com.construction.erp.site.entity.DailyLog;
import com.construction.erp.site.entity.LogType;
import com.construction.erp.site.repository.DailyLogRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * Service for Site DailyLog management
 */
@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class SiteService {

    private final DailyLogRepository dailyLogRepository;
    private final ProjectRepository projectRepository;

    // Open-Meteo API base URL (free, no API key required)
    private static final String OPEN_METEO_API_URL = "https://api.open-meteo.com/v1/forecast";

    // Default coordinates (Singapore)
    private static final double DEFAULT_LATITUDE = 1.3521;
    private static final double DEFAULT_LONGITUDE = 103.8198;

    /**
     * Creates a new daily log
     */
    public DailyLogResponse createDailyLog(DailyLogRequest request, UUID tenantId) {
        log.info("Creating new daily log for tenant: {}", tenantId);

        Project project = projectRepository.findByIdAndTenantIdAndIsDeletedFalse(
                request.getProjectId(), tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Project", "id", request.getProjectId()));

        DailyLog dailyLog = DailyLog.builder()
                .project(project)
                .reportedBy(request.getReportedBy())
                .action(request.getAction())
                .type(request.getType())
                .logTime(request.getLogTime())
                .build();
        dailyLog.setTenantId(tenantId);

        DailyLog savedLog = dailyLogRepository.save(dailyLog);
        log.info("DailyLog created with ID: {}", savedLog.getId());

        return mapToResponse(savedLog);
    }

    /**
     * Gets a daily log by ID
     */
    @Transactional(readOnly = true)
    public DailyLogResponse getDailyLogById(UUID id, UUID tenantId) {
        log.info("Fetching daily log by ID: {} for tenant: {}", id, tenantId);

        DailyLog dailyLog = dailyLogRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("DailyLog", "id", id));

        if (!dailyLog.getTenantId().equals(tenantId)) {
            throw new ResourceNotFoundException("DailyLog", "id", id);
        }

        return mapToResponse(dailyLog);
    }

    /**
     * Gets all daily logs for tenant
     */
    @Transactional(readOnly = true)
    public List<DailyLogResponse> getAllDailyLogs(UUID tenantId) {
        log.info("Fetching all daily logs for tenant: {}", tenantId);

        return dailyLogRepository.findByTenantIdAndIsDeletedFalse(tenantId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    /**
     * Gets logs for a project
     */
    @Transactional(readOnly = true)
    public List<DailyLogResponse> getDailyLogsByProject(UUID projectId, UUID tenantId) {
        log.info("Fetching daily logs for project: {} and tenant: {}", projectId, tenantId);

        return dailyLogRepository.findByProjectIdAndTenantIdAndIsDeletedFalse(projectId, tenantId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    /**
     * Gets logs for a specific date
     */
    @Transactional(readOnly = true)
    public List<DailyLogResponse> getDailyLogsByDate(LocalDate date, UUID tenantId) {
        log.info("Fetching daily logs for date: {} and tenant: {}", date, tenantId);

        LocalDateTime startOfDay = date.atStartOfDay();
        LocalDateTime endOfDay = date.atTime(23, 59, 59);

        return dailyLogRepository.findByLogTimeBetweenAndTenantIdAndIsDeletedFalse(startOfDay, endOfDay, tenantId)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    /**
     * Gets logs in date range
     */
    @Transactional(readOnly = true)
    public List<DailyLogResponse> getDailyLogsByDateRange(LocalDate startDate, LocalDate endDate, UUID tenantId) {
        log.info("Fetching daily logs from: {} to: {} for tenant: {}", startDate, endDate, tenantId);

        LocalDateTime startDateTime = startDate.atStartOfDay();
        LocalDateTime endDateTime = endDate.atTime(23, 59, 59);

        return dailyLogRepository.findByLogTimeBetweenAndTenantIdAndIsDeletedFalse(startDateTime, endDateTime, tenantId)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    /**
     * Updates a daily log
     */
    public DailyLogResponse updateDailyLog(UUID id, DailyLogRequest request, UUID tenantId) {
        log.info("Updating daily log with ID: {} in tenant: {}", id, tenantId);

        DailyLog dailyLog = dailyLogRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("DailyLog", "id", id));

        if (!dailyLog.getTenantId().equals(tenantId)) {
            throw new ResourceNotFoundException("DailyLog", "id", id);
        }

        Project project = projectRepository.findByIdAndTenantIdAndIsDeletedFalse(
                request.getProjectId(), tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Project", "id", request.getProjectId()));

        dailyLog.setProject(project);
        dailyLog.setReportedBy(request.getReportedBy());
        dailyLog.setAction(request.getAction());
        dailyLog.setType(request.getType());
        dailyLog.setLogTime(request.getLogTime());

        DailyLog updatedLog = dailyLogRepository.save(dailyLog);
        log.info("DailyLog with ID: {} has been updated", id);

        return mapToResponse(updatedLog);
    }

    /**
     * Soft deletes a daily log
     */
    public void deleteDailyLog(UUID id, UUID tenantId) {
        log.info("Soft deleting daily log with ID: {} in tenant: {}", id, tenantId);

        DailyLog dailyLog = dailyLogRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("DailyLog", "id", id));

        if (!dailyLog.getTenantId().equals(tenantId)) {
            throw new ResourceNotFoundException("DailyLog", "id", id);
        }

        dailyLog.setIsDeleted(true);
        dailyLogRepository.save(dailyLog);
        log.info("DailyLog with ID: {} has been soft deleted", id);
    }

    /**
     * Gets weather conditions for a site using Open-Meteo API
     */
    @Transactional(readOnly = true)
    public WeatherResponse getWeather(UUID siteId, UUID tenantId) {
        log.info("Fetching weather conditions for site: {} and tenant: {}", siteId, tenantId);

        // Check if site/project exists
        Project project = projectRepository.findByIdAndTenantIdAndIsDeletedFalse(siteId, tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Site/Project", "id", siteId));

        // Get coordinates from project or use default
        double latitude = project.getLatitude() != null ? project.getLatitude() : DEFAULT_LATITUDE;
        double longitude = project.getLongitude() != null ? project.getLongitude() : DEFAULT_LONGITUDE;

        try {
            // Fetch real weather data from Open-Meteo API
            String urlString = String.format(
                    "%s?latitude=%.4f&longitude=%.4f&current_weather=true&timezone=auto",
                    OPEN_METEO_API_URL, latitude, longitude);

            log.info("Fetching weather from Open-Meteo API");

            URL url = new URL(urlString);
            HttpURLConnection conn = (HttpURLConnection) url.openConnection();
            conn.setRequestMethod("GET");
            conn.setConnectTimeout(5000);
            conn.setReadTimeout(5000);

            int responseCode = conn.getResponseCode();
            if (responseCode == 200) {
                BufferedReader in = new BufferedReader(new InputStreamReader(conn.getInputStream()));
                StringBuilder response = new StringBuilder();
                String line;
                while ((line = in.readLine()) != null) {
                    response.append(line);
                }
                in.close();

                // Parse the simple JSON response
                String jsonResponse = response.toString();
                log.info("Weather API response received");

                // Extract values from JSON (simple parsing)
                double temperature = extractDoubleValue(jsonResponse, "temperature");
                double windspeed = extractDoubleValue(jsonResponse, "windspeed");
                int weathercode = (int) extractDoubleValue(jsonResponse, "weathercode");
                String condition = getWeatherCondition(weathercode);
                int humidity = getEstimatedHumidity(weathercode);

                // Check for weather alerts
                String weatherAlert = null;
                if (weathercode >= 50) {
                    weatherAlert = "Rain expected - consider covering exposed materials";
                } else if (weathercode >= 95) {
                    weatherAlert = "Thunderstorm expected - halt outdoor work";
                }

                return WeatherResponse.builder()
                        .siteId(project.getId())
                        .siteName(project.getName())
                        .currentTemperature(temperature)
                        .currentCondition(condition)
                        .humidity(humidity)
                        .windSpeed(windspeed)
                        .precipitationProbability(getPrecipitationProbability(weathercode))
                        .forecastDate(LocalDate.now())
                        .forecastSummary(condition + ", " + temperature + "C")
                        .isOutdoorWorkRecommended(weathercode < 50)
                        .weatherAlert(weatherAlert)
                        .build();
            }
        } catch (Exception e) {
            log.error("Failed to fetch weather from Open-Meteo API, using fallback data", e);
        }

        // Fallback to simulated data if API fails
        return getFallbackWeatherResponse(project);
    }

    /**
     * Extracts double value from JSON string
     */
    private double extractDoubleValue(String json, String key) {
        try {
            int index = json.indexOf(key + "\":");
            if (index != -1) {
                int start = index + key.length() + 2;
                int end = Math.min(json.indexOf(",", start), json.indexOf("}", start));
                String value = json.substring(start, end).trim();
                return Double.parseDouble(value);
            }
        } catch (Exception e) {
            log.debug("Failed to extract value for key: {}", key);
        }
        return 0.0;
    }

    /**
     * Fallback weather data when API is unavailable
     */
    private WeatherResponse getFallbackWeatherResponse(Project project) {
        return WeatherResponse.builder()
                .siteId(project.getId())
                .siteName(project.getName())
                .currentTemperature(28.5)
                .currentCondition("Partly Cloudy")
                .humidity(75)
                .windSpeed(12.0)
                .precipitationProbability(20)
                .forecastDate(LocalDate.now())
                .forecastSummary("Partly cloudy with mild temperatures")
                .isOutdoorWorkRecommended(true)
                .build();
    }

    /**
     * Converts WMO weather code to human-readable condition
     */
    private String getWeatherCondition(int code) {
        if (code == 0)
            return "Clear Sky";
        if (code >= 1 && code <= 3)
            return code == 1 ? "Mainly Clear" : "Partly Cloudy";
        if (code >= 45 && code <= 48)
            return "Foggy";
        if (code >= 51 && code <= 67)
            return "Rainy";
        if (code >= 71 && code <= 77)
            return "Snowy";
        if (code >= 80 && code <= 82)
            return "Showers";
        if (code >= 95 && code <= 99)
            return "Thunderstorm";
        return "Unknown";
    }

    /**
     * Estimates humidity based on weather code
     */
    private int getEstimatedHumidity(int code) {
        if (code == 0)
            return 60;
        if (code <= 3)
            return 65;
        if (code <= 48)
            return 85;
        if (code <= 67)
            return 90;
        if (code <= 77)
            return 80;
        if (code <= 82)
            return 88;
        return 75;
    }

    /**
     * Gets precipitation probability based on weather code
     */
    private int getPrecipitationProbability(int code) {
        if (code == 0)
            return 0;
        if (code <= 3)
            return 10;
        if (code <= 48)
            return 30;
        if (code <= 67)
            return 80;
        if (code <= 77)
            return 60;
        if (code <= 82)
            return 85;
        if (code <= 99)
            return 90;
        return 0;
    }

    /**
     * Gets daily log summary for a site
     */
    @Transactional(readOnly = true)
    public LogsSummaryResponse getLogsSummary(UUID siteId, LocalDate date, UUID tenantId) {
        log.info("Fetching logs summary for site: {}, date: {} and tenant: {}", siteId, date, tenantId);

        // Check if site/project exists
        Project project = projectRepository.findByIdAndTenantIdAndIsDeletedFalse(siteId, tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Site/Project", "id", siteId));

        // Get logs for the specified date
        LocalDateTime startOfDay = date.atStartOfDay();
        LocalDateTime endOfDay = date.atTime(23, 59, 59);

        List<DailyLog> dailyLogs = dailyLogRepository.findByLogTimeBetweenAndTenantIdAndIsDeletedFalse(startOfDay,
                endOfDay, tenantId);

        // Count logs by type
        int safetyLogs = 0;
        int progressLogs = 0;
        int issueLogs = 0;
        int equipmentLogs = 0;
        int weatherLogs = 0;

        for (DailyLog log : dailyLogs) {
            if (log.getType() == LogType.SAFETY)
                safetyLogs++;
            else if (log.getType() == LogType.PROGRESS)
                progressLogs++;
            else if (log.getType() == LogType.ISSUE)
                issueLogs++;
            else if (log.getType() == LogType.EQUIPMENT)
                equipmentLogs++;
            else if (log.getType() == LogType.WEATHER)
                weatherLogs++;
        }

        // Get recent logs (last 10)
        List<DailyLogResponse> recentLogs = dailyLogs.stream()
                .limit(10)
                .map(this::mapToResponse)
                .collect(Collectors.toList());

        // Generate summary notes
        StringBuilder summaryNotes = new StringBuilder();
        if (safetyLogs > 0) {
            summaryNotes.append(String.format("%d safety logs recorded. ", safetyLogs));
        }
        if (issueLogs > 0) {
            summaryNotes.append(String.format("%d issues reported. ", issueLogs));
        }
        if (progressLogs > 0) {
            summaryNotes.append(String.format("Progress updates: %d. ", progressLogs));
        }
        if (summaryNotes.length() == 0) {
            summaryNotes.append("No logs recorded for this date.");
        }

        return LogsSummaryResponse.builder()
                .siteId(project.getId())
                .siteName(project.getName())
                .summaryDate(date)
                .totalLogs(dailyLogs.size())
                .safetyLogs(safetyLogs)
                .progressLogs(progressLogs)
                .issueLogs(issueLogs)
                .equipmentLogs(equipmentLogs)
                .weatherLogs(weatherLogs)
                .recentLogs(recentLogs)
                .summaryNotes(summaryNotes.toString())
                .generatedAt(LocalDateTime.now())
                .build();
    }

    /**
     * Maps DailyLog entity to DailyLogResponse DTO
     */
    private DailyLogResponse mapToResponse(DailyLog dailyLog) {
        return DailyLogResponse.builder()
                .id(dailyLog.getId())
                .projectId(dailyLog.getProject() != null ? dailyLog.getProject().getId() : null)
                .projectName(dailyLog.getProject() != null ? dailyLog.getProject().getName() : null)
                .reportedBy(dailyLog.getReportedBy())
                .action(dailyLog.getAction())
                .type(dailyLog.getType())
                .logTime(dailyLog.getLogTime())
                .createdAt(dailyLog.getCreatedAt())
                .updatedAt(dailyLog.getUpdatedAt())
                .build();
    }
}
