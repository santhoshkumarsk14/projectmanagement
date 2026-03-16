package com.construction.erp.settings.dto;

/**
 * DTO for Settings Response
 */
public class SettingsResponse<T> {
    private boolean success;
    private String message;
    private T data;
    private Long timestamp;

    public SettingsResponse() {
    }

    private SettingsResponse(Builder<T> builder) {
        this.success = builder.success;
        this.message = builder.message;
        this.data = builder.data;
        this.timestamp = builder.timestamp;
    }

    public static <T> Builder<T> builder() {
        return new Builder<>();
    }

    // Getters and Setters
    public boolean isSuccess() {
        return success;
    }

    public void setSuccess(boolean success) {
        this.success = success;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public T getData() {
        return data;
    }

    public void setData(T data) {
        this.data = data;
    }

    public Long getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(Long timestamp) {
        this.timestamp = timestamp;
    }

    public static <T> SettingsResponse<T> success(T data) {
        return SettingsResponse.<T>builder()
                .success(true)
                .message("Operation successful")
                .data(data)
                .timestamp(System.currentTimeMillis())
                .build();
    }

    public static <T> SettingsResponse<T> success(T data, String message) {
        return SettingsResponse.<T>builder()
                .success(true)
                .message(message)
                .data(data)
                .timestamp(System.currentTimeMillis())
                .build();
    }

    public static <T> SettingsResponse<T> error(String message) {
        return SettingsResponse.<T>builder()
                .success(false)
                .message(message)
                .data(null)
                .timestamp(System.currentTimeMillis())
                .build();
    }

    public static class Builder<T> {
        private boolean success;
        private String message;
        private T data;
        private Long timestamp;

        public Builder<T> success(boolean success) {
            this.success = success;
            return this;
        }

        public Builder<T> message(String message) {
            this.message = message;
            return this;
        }

        public Builder<T> data(T data) {
            this.data = data;
            return this;
        }

        public Builder<T> timestamp(Long timestamp) {
            this.timestamp = timestamp;
            return this;
        }

        public SettingsResponse<T> build() {
            return new SettingsResponse<>(this);
        }
    }
}
