package com.construction.erp.inventory.entity;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.construction.erp.common.entity.BaseEntity;
import com.construction.erp.inventory.enums.InventoryStatus;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.util.UUID;

/**
 * Inventory Entity for Material Management
 */
@Entity
@Table(name = "inventory", indexes = {
        @Index(name = "idx_tenant_inventory", columnList = "tenant_id"),
        @Index(name = "idx_project_inventory", columnList = "project_id")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Inventory extends BaseEntity {

    @Column(nullable = false, length = 200)
    private String itemName;

    @Column(length = 100)
    private String itemCode;

    @Column(length = 1000)
    private String description;

    @Column(nullable = false, length = 100)
    private String category; // Concrete, Steel, Timber, etc.

    @Column(nullable = false, length = 50)
    private String unit; // kg, m3, pieces, etc.

    @Column(precision = 15, scale = 2, nullable = false)
    private BigDecimal quantity;

    @Column(precision = 15, scale = 2, nullable = false)
    private BigDecimal minStockLevel;

    @Column(precision = 15, scale = 2)
    private BigDecimal unitPrice;

    @Column(precision = 15, scale = 2)
    private BigDecimal totalValue;

    @Column
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID projectId;

    @Column(length = 200)
    private String location; // Warehouse, Site, etc.

    @Column(length = 200)
    private String supplier;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private InventoryStatus status;

    // QR/RFID tracking
    @Column(length = 200)
    private String qrCode;

    @Column(length = 200)
    private String rfidTag;

    @PrePersist
    protected void onCreate() {
        super.onCreate();
        if (status == null) {
            status = InventoryStatus.AVAILABLE;
        }
        calculateTotalValue();
    }

    @PreUpdate
    protected void onUpdate() {
        super.onUpdate();
        calculateTotalValue();
        checkStockLevel();
    }

    private void calculateTotalValue() {
        if (quantity != null && unitPrice != null) {
            totalValue = quantity.multiply(unitPrice);
        }
    }

    private void checkStockLevel() {
        if (quantity != null && minStockLevel != null && quantity.compareTo(minStockLevel) < 0) {
            status = InventoryStatus.LOW_STOCK;
        }
    }
}
