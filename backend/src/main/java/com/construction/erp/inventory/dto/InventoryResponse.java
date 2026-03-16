package com.construction.erp.inventory.dto;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.construction.erp.inventory.enums.InventoryStatus;

import java.math.BigDecimal;
import java.util.UUID;

public class InventoryResponse {
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID id;
    private String itemName;
    private String itemCode;
    private String description;
    private String category;
    private String unit;
    private BigDecimal quantity;
    private BigDecimal minStockLevel;
    private BigDecimal unitPrice;
    private BigDecimal totalValue;
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID projectId;
    private String location;
    private String supplier;
    private InventoryStatus status;
    private String qrCode;
    private String rfidTag;

    public InventoryResponse() {
    }

    private InventoryResponse(Builder builder) {
        this.id = builder.id;
        this.itemName = builder.itemName;
        this.itemCode = builder.itemCode;
        this.description = builder.description;
        this.category = builder.category;
        this.unit = builder.unit;
        this.quantity = builder.quantity;
        this.minStockLevel = builder.minStockLevel;
        this.unitPrice = builder.unitPrice;
        this.totalValue = builder.totalValue;
        this.projectId = builder.projectId;
        this.location = builder.location;
        this.supplier = builder.supplier;
        this.status = builder.status;
        this.qrCode = builder.qrCode;
        this.rfidTag = builder.rfidTag;
    }

    public static Builder builder() {
        return new Builder();
    }

    // Getters and Setters
    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public String getItemName() {
        return itemName;
    }

    public void setItemName(String itemName) {
        this.itemName = itemName;
    }

    public String getItemCode() {
        return itemCode;
    }

    public void setItemCode(String itemCode) {
        this.itemCode = itemCode;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public String getUnit() {
        return unit;
    }

    public void setUnit(String unit) {
        this.unit = unit;
    }

    public BigDecimal getQuantity() {
        return quantity;
    }

    public void setQuantity(BigDecimal quantity) {
        this.quantity = quantity;
    }

    public BigDecimal getMinStockLevel() {
        return minStockLevel;
    }

    public void setMinStockLevel(BigDecimal minStockLevel) {
        this.minStockLevel = minStockLevel;
    }

    public BigDecimal getUnitPrice() {
        return unitPrice;
    }

    public void setUnitPrice(BigDecimal unitPrice) {
        this.unitPrice = unitPrice;
    }

    public BigDecimal getTotalValue() {
        return totalValue;
    }

    public void setTotalValue(BigDecimal totalValue) {
        this.totalValue = totalValue;
    }

    public UUID getProjectId() {
        return projectId;
    }

    public void setProjectId(UUID projectId) {
        this.projectId = projectId;
    }

    public String getLocation() {
        return location;
    }

    public void setLocation(String location) {
        this.location = location;
    }

    public String getSupplier() {
        return supplier;
    }

    public void setSupplier(String supplier) {
        this.supplier = supplier;
    }

    public InventoryStatus getStatus() {
        return status;
    }

    public void setStatus(InventoryStatus status) {
        this.status = status;
    }

    public String getQrCode() {
        return qrCode;
    }

    public void setQrCode(String qrCode) {
        this.qrCode = qrCode;
    }

    public String getRfidTag() {
        return rfidTag;
    }

    public void setRfidTag(String rfidTag) {
        this.rfidTag = rfidTag;
    }

    public static class Builder {
        @JdbcTypeCode(SqlTypes.CHAR)
        private UUID id;
        private String itemName;
        private String itemCode;
        private String description;
        private String category;
        private String unit;
        private BigDecimal quantity;
        private BigDecimal minStockLevel;
        private BigDecimal unitPrice;
        private BigDecimal totalValue;
        @JdbcTypeCode(SqlTypes.CHAR)
        private UUID projectId;
        private String location;
        private String supplier;
        private InventoryStatus status;
        private String qrCode;
        private String rfidTag;

        public Builder id(UUID id) {
            this.id = id;
            return this;
        }

        public Builder itemName(String itemName) {
            this.itemName = itemName;
            return this;
        }

        public Builder itemCode(String itemCode) {
            this.itemCode = itemCode;
            return this;
        }

        public Builder description(String description) {
            this.description = description;
            return this;
        }

        public Builder category(String category) {
            this.category = category;
            return this;
        }

        public Builder unit(String unit) {
            this.unit = unit;
            return this;
        }

        public Builder quantity(BigDecimal quantity) {
            this.quantity = quantity;
            return this;
        }

        public Builder minStockLevel(BigDecimal minStockLevel) {
            this.minStockLevel = minStockLevel;
            return this;
        }

        public Builder unitPrice(BigDecimal unitPrice) {
            this.unitPrice = unitPrice;
            return this;
        }

        public Builder totalValue(BigDecimal totalValue) {
            this.totalValue = totalValue;
            return this;
        }

        public Builder projectId(UUID projectId) {
            this.projectId = projectId;
            return this;
        }

        public Builder location(String location) {
            this.location = location;
            return this;
        }

        public Builder supplier(String supplier) {
            this.supplier = supplier;
            return this;
        }

        public Builder status(InventoryStatus status) {
            this.status = status;
            return this;
        }

        public Builder qrCode(String qrCode) {
            this.qrCode = qrCode;
            return this;
        }

        public Builder rfidTag(String rfidTag) {
            this.rfidTag = rfidTag;
            return this;
        }

        public InventoryResponse build() {
            return new InventoryResponse(this);
        }
    }
}
