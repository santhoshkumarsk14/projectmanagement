package com.construction.erp.site.dto;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

/**
 * DTO for Weather Response - Site weather conditions and forecast
 */
public class WeatherResponse {
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID siteId;
    private String siteName;
    private Double currentTemperature;
    private String currentCondition;
    private Integer humidity;
    private Double windSpeed;
    private String windDirection;
    private Integer precipitationProbability;
    private LocalDate forecastDate;
    private String forecastSummary;
    private List<DailyForecast> forecast;
    private String weatherAlert;
    private Boolean isOutdoorWorkRecommended;

    public WeatherResponse() {
    }

    private WeatherResponse(Builder builder) {
        this.siteId = builder.siteId;
        this.siteName = builder.siteName;
        this.currentTemperature = builder.currentTemperature;
        this.currentCondition = builder.currentCondition;
        this.humidity = builder.humidity;
        this.windSpeed = builder.windSpeed;
        this.windDirection = builder.windDirection;
        this.precipitationProbability = builder.precipitationProbability;
        this.forecastDate = builder.forecastDate;
        this.forecastSummary = builder.forecastSummary;
        this.forecast = builder.forecast;
        this.weatherAlert = builder.weatherAlert;
        this.isOutdoorWorkRecommended = builder.isOutdoorWorkRecommended;
    }

    public static Builder builder() {
        return new Builder();
    }

    // Getters and Setters
    public UUID getSiteId() {
        return siteId;
    }

    public void setSiteId(UUID siteId) {
        this.siteId = siteId;
    }

    public String getSiteName() {
        return siteName;
    }

    public void setSiteName(String siteName) {
        this.siteName = siteName;
    }

    public Double getCurrentTemperature() {
        return currentTemperature;
    }

    public void setCurrentTemperature(Double currentTemperature) {
        this.currentTemperature = currentTemperature;
    }

    public String getCurrentCondition() {
        return currentCondition;
    }

    public void setCurrentCondition(String currentCondition) {
        this.currentCondition = currentCondition;
    }

    public Integer getHumidity() {
        return humidity;
    }

    public void setHumidity(Integer humidity) {
        this.humidity = humidity;
    }

    public Double getWindSpeed() {
        return windSpeed;
    }

    public void setWindSpeed(Double windSpeed) {
        this.windSpeed = windSpeed;
    }

    public String getWindDirection() {
        return windDirection;
    }

    public void setWindDirection(String windDirection) {
        this.windDirection = windDirection;
    }

    public Integer getPrecipitationProbability() {
        return precipitationProbability;
    }

    public void setPrecipitationProbability(Integer precipitationProbability) {
        this.precipitationProbability = precipitationProbability;
    }

    public LocalDate getForecastDate() {
        return forecastDate;
    }

    public void setForecastDate(LocalDate forecastDate) {
        this.forecastDate = forecastDate;
    }

    public String getForecastSummary() {
        return forecastSummary;
    }

    public void setForecastSummary(String forecastSummary) {
        this.forecastSummary = forecastSummary;
    }

    public List<DailyForecast> getForecast() {
        return forecast;
    }

    public void setForecast(List<DailyForecast> forecast) {
        this.forecast = forecast;
    }

    public String getWeatherAlert() {
        return weatherAlert;
    }

    public void setWeatherAlert(String weatherAlert) {
        this.weatherAlert = weatherAlert;
    }

    public Boolean getIsOutdoorWorkRecommended() {
        return isOutdoorWorkRecommended;
    }

    public void setIsOutdoorWorkRecommended(Boolean isOutdoorWorkRecommended) {
        this.isOutdoorWorkRecommended = isOutdoorWorkRecommended;
    }

    public static class Builder {
        @JdbcTypeCode(SqlTypes.CHAR)
        private UUID siteId;
        private String siteName;
        private Double currentTemperature;
        private String currentCondition;
        private Integer humidity;
        private Double windSpeed;
        private String windDirection;
        private Integer precipitationProbability;
        private LocalDate forecastDate;
        private String forecastSummary;
        private List<DailyForecast> forecast;
        private String weatherAlert;
        private Boolean isOutdoorWorkRecommended;

        public Builder siteId(UUID siteId) {
            this.siteId = siteId;
            return this;
        }

        public Builder siteName(String siteName) {
            this.siteName = siteName;
            return this;
        }

        public Builder currentTemperature(Double currentTemperature) {
            this.currentTemperature = currentTemperature;
            return this;
        }

        public Builder currentCondition(String currentCondition) {
            this.currentCondition = currentCondition;
            return this;
        }

        public Builder humidity(Integer humidity) {
            this.humidity = humidity;
            return this;
        }

        public Builder windSpeed(Double windSpeed) {
            this.windSpeed = windSpeed;
            return this;
        }

        public Builder windDirection(String windDirection) {
            this.windDirection = windDirection;
            return this;
        }

        public Builder precipitationProbability(Integer precipitationProbability) {
            this.precipitationProbability = precipitationProbability;
            return this;
        }

        public Builder forecastDate(LocalDate forecastDate) {
            this.forecastDate = forecastDate;
            return this;
        }

        public Builder forecastSummary(String forecastSummary) {
            this.forecastSummary = forecastSummary;
            return this;
        }

        public Builder forecast(List<DailyForecast> forecast) {
            this.forecast = forecast;
            return this;
        }

        public Builder weatherAlert(String weatherAlert) {
            this.weatherAlert = weatherAlert;
            return this;
        }

        public Builder isOutdoorWorkRecommended(Boolean isOutdoorWorkRecommended) {
            this.isOutdoorWorkRecommended = isOutdoorWorkRecommended;
            return this;
        }

        public WeatherResponse build() {
            return new WeatherResponse(this);
        }
    }

    public static class DailyForecast {
        private LocalDate date;
        private Double highTemperature;
        private Double lowTemperature;
        private String condition;
        private Integer precipitationProbability;

        public DailyForecast() {
        }

        public DailyForecast(LocalDate date, Double highTemperature, Double lowTemperature, String condition,
                Integer precipitationProbability) {
            this.date = date;
            this.highTemperature = highTemperature;
            this.lowTemperature = lowTemperature;
            this.condition = condition;
            this.precipitationProbability = precipitationProbability;
        }

        public static Builder builder() {
            return new Builder();
        }

        public LocalDate getDate() {
            return date;
        }

        public void setDate(LocalDate date) {
            this.date = date;
        }

        public Double getHighTemperature() {
            return highTemperature;
        }

        public void setHighTemperature(Double highTemperature) {
            this.highTemperature = highTemperature;
        }

        public Double getLowTemperature() {
            return lowTemperature;
        }

        public void setLowTemperature(Double lowTemperature) {
            this.lowTemperature = lowTemperature;
        }

        public String getCondition() {
            return condition;
        }

        public void setCondition(String condition) {
            this.condition = condition;
        }

        public Integer getPrecipitationProbability() {
            return precipitationProbability;
        }

        public void setPrecipitationProbability(Integer precipitationProbability) {
            this.precipitationProbability = precipitationProbability;
        }

        public static class Builder {
            private LocalDate date;
            private Double highTemperature;
            private Double lowTemperature;
            private String condition;
            private Integer precipitationProbability;

            public Builder date(LocalDate date) {
                this.date = date;
                return this;
            }

            public Builder highTemperature(Double highTemperature) {
                this.highTemperature = highTemperature;
                return this;
            }

            public Builder lowTemperature(Double lowTemperature) {
                this.lowTemperature = lowTemperature;
                return this;
            }

            public Builder condition(String condition) {
                this.condition = condition;
                return this;
            }

            public Builder precipitationProbability(Integer precipitationProbability) {
                this.precipitationProbability = precipitationProbability;
                return this;
            }

            public DailyForecast build() {
                return new DailyForecast(date, highTemperature, lowTemperature, condition, precipitationProbability);
            }
        }
    }
}
