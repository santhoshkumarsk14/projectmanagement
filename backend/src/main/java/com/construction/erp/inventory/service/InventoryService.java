package com.construction.erp.inventory.service;

import com.construction.erp.common.exception.ResourceNotFoundException;
import com.construction.erp.inventory.dto.InventoryRequest;
import com.construction.erp.inventory.dto.InventoryResponse;
import com.construction.erp.inventory.entity.Inventory;
import com.construction.erp.inventory.enums.InventoryStatus;
import com.construction.erp.inventory.repository.InventoryRepository;
import com.construction.erp.project.repository.ProjectRepository;
import com.construction.erp.notification.entity.NotificationPriority;
import com.construction.erp.notification.entity.NotificationType;
import com.construction.erp.notification.service.NotificationService;
import com.construction.erp.auth.enums.UserRole;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * Service for Inventory Management
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class InventoryService {

        private final InventoryRepository inventoryRepository;
        private final ProjectRepository projectRepository;
        private final NotificationService notificationService;
        private final ModelMapper modelMapper = new ModelMapper();

        public List<InventoryResponse> getAllInventory(UUID tenantId) {
                return inventoryRepository.findByTenantIdAndIsDeletedFalse(tenantId)
                                .stream()
                                .map(inv -> modelMapper.map(inv, InventoryResponse.class))
                                .collect(Collectors.toList());
        }

        public List<InventoryResponse> getInventoryByProject(UUID projectId, UUID tenantId) {
                return inventoryRepository.findByProjectIdAndTenantIdAndIsDeletedFalse(projectId, tenantId)
                                .stream()
                                .map(inv -> modelMapper.map(inv, InventoryResponse.class))
                                .collect(Collectors.toList());
        }

        public List<InventoryResponse> getLowStockItems(UUID tenantId) {
                return inventoryRepository.findByTenantIdAndStatusAndIsDeletedFalse(tenantId, InventoryStatus.LOW_STOCK)
                                .stream()
                                .map(inv -> modelMapper.map(inv, InventoryResponse.class))
                                .collect(Collectors.toList());
        }

        public InventoryResponse getInventoryById(UUID tenantId, UUID id) {
                Inventory inventory = inventoryRepository.findByIdAndTenantIdAndIsDeletedFalse(id, tenantId)
                                .orElseThrow(() -> new ResourceNotFoundException("Inventory", "id", id));
                return modelMapper.map(inventory, InventoryResponse.class);
        }

        public InventoryResponse getInventoryByQrCode(String qrCode, UUID tenantId) {
                Inventory inventory = inventoryRepository.findByQrCodeAndTenantIdAndIsDeletedFalse(qrCode, tenantId)
                                .orElseThrow(() -> new ResourceNotFoundException("Inventory", "qrCode", qrCode));
                return modelMapper.map(inventory, InventoryResponse.class);
        }

        @Transactional
        public InventoryResponse createInventory(UUID tenantId, InventoryRequest request) {
                Inventory inventory = modelMapper.map(request, Inventory.class);
                inventory.setTenantId(tenantId);

                Inventory savedInventory = inventoryRepository.save(inventory);
                log.info("Created inventory item: {}", savedInventory.getItemName());

                return modelMapper.map(savedInventory, InventoryResponse.class);
        }

        @Transactional
        public InventoryResponse updateInventory(UUID tenantId, UUID id, InventoryRequest request) {
                Inventory inventory = inventoryRepository.findByIdAndTenantIdAndIsDeletedFalse(id, tenantId)
                                .orElseThrow(() -> new ResourceNotFoundException("Inventory", "id", id));

                inventory.setItemName(request.getItemName());
                inventory.setItemCode(request.getItemCode());
                inventory.setDescription(request.getDescription());
                inventory.setCategory(request.getCategory());
                inventory.setUnit(request.getUnit());
                inventory.setQuantity(request.getQuantity());
                inventory.setMinStockLevel(request.getMinStockLevel());
                inventory.setUnitPrice(request.getUnitPrice());
                inventory.setProjectId(request.getProjectId());
                inventory.setLocation(request.getLocation());
                inventory.setSupplier(request.getSupplier());
                inventory.setStatus(request.getStatus());
                inventory.setQrCode(request.getQrCode());
                inventory.setRfidTag(request.getRfidTag());

                Inventory updatedInventory = inventoryRepository.save(inventory);

                // Check for Low Stock (compareTo <= 0)
                if (updatedInventory.getQuantity() != null && updatedInventory.getMinStockLevel() != null &&
                                updatedInventory.getQuantity().compareTo(updatedInventory.getMinStockLevel()) <= 0) {
                        notificationService.notifyAllByRole(
                                        tenantId,
                                        UserRole.ORG_ADMIN,
                                        "Inventory Alert",
                                        "Stock for " + updatedInventory.getItemName() + " is low ("
                                                        + updatedInventory.getQuantity()
                                                        + " left).",
                                        NotificationType.ALERT,
                                        NotificationPriority.URGENT,
                                        "INVENTORY",
                                        "/dashboard/inventory");

                        // Notify the specific Project Manager if item is assigned to a project
                        if (updatedInventory.getProjectId() != null) {
                                projectRepository.findById(updatedInventory.getProjectId()).ifPresent(project -> {
                                        if (project.getSupervisorId() != null) {
                                                notificationService.createNotification(
                                                                project.getSupervisorId().toString(),
                                                                tenantId,
                                                                "Inventory Alert - " + project.getName(),
                                                                "Stock for " + updatedInventory.getItemName()
                                                                                + " is low ("
                                                                                + updatedInventory.getQuantity()
                                                                                + " left) at site.",
                                                                NotificationType.ALERT,
                                                                NotificationPriority.URGENT,
                                                                "/dashboard/inventory",
                                                                "INVENTORY");
                                        }
                                });
                        } else {
                                // If no project, notify all Managers for visibility
                                notificationService.notifyAllByRole(
                                                tenantId,
                                                UserRole.PROJECT_MANAGER,
                                                "Inventory Alert",
                                                "Stock for " + updatedInventory.getItemName() + " is low ("
                                                                + updatedInventory.getQuantity()
                                                                + " left).",
                                                NotificationType.ALERT,
                                                NotificationPriority.URGENT,
                                                "INVENTORY",
                                                "/dashboard/inventory");
                        }
                }

                return modelMapper.map(updatedInventory, InventoryResponse.class);
        }

        @Transactional
        public void deleteInventory(UUID tenantId, UUID id) {
                Inventory inventory = inventoryRepository.findByIdAndTenantIdAndIsDeletedFalse(id, tenantId)
                                .orElseThrow(() -> new ResourceNotFoundException("Inventory", "id", id));

                inventory.setIsDeleted(true);
                inventoryRepository.save(inventory);
                log.info("Deleted inventory: {}", id);
        }

        public java.math.BigDecimal getTotalInventoryValue(UUID tenantId) {
                List<Inventory> allItems = inventoryRepository.findByTenantIdAndIsDeletedFalse(tenantId);
                return allItems.stream()
                                .map(item -> item.getTotalValue() != null ? item.getTotalValue()
                                                : java.math.BigDecimal.ZERO)
                                .reduce(java.math.BigDecimal.ZERO, java.math.BigDecimal::add);
        }
}
