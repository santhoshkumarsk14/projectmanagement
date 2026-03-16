package com.construction.erp.contract.controller;

import com.construction.erp.contract.dto.ContractRequest;
import com.construction.erp.contract.dto.ContractResponse;
import com.construction.erp.contract.service.ContractService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import com.construction.erp.security.annotation.RequireCapability;
import com.construction.erp.auth.enums.Capability;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/contracts")
@RequiredArgsConstructor
public class ContractController {

    private final ContractService contractService;

    @GetMapping
    @RequireCapability(Capability.CONTRACT_VIEW)
    public ResponseEntity<List<ContractResponse>> getAllContracts() {
        return ResponseEntity
                .ok(contractService.getAllContracts(com.construction.erp.security.TenantContext.getCurrentTenant()));
    }

    @GetMapping("/client/{clientId}")
    @RequireCapability(Capability.CONTRACT_VIEW)
    public ResponseEntity<List<ContractResponse>> getContractsByClient(@PathVariable UUID clientId) {
        return ResponseEntity.ok(contractService
                .getContractsByClient(com.construction.erp.security.TenantContext.getCurrentTenant(), clientId));
    }

    @GetMapping("/{id}")
    @RequireCapability(Capability.CONTRACT_VIEW)
    public ResponseEntity<ContractResponse> getContractById(@PathVariable UUID id) {
        return ResponseEntity.ok(
                contractService.getContractById(com.construction.erp.security.TenantContext.getCurrentTenant(), id));
    }

    @PostMapping
    @RequireCapability(Capability.CONTRACT_CREATE)
    public ResponseEntity<ContractResponse> createContract(@Valid @RequestBody ContractRequest contractRequest) {
        return ResponseEntity.ok(contractService
                .createContract(com.construction.erp.security.TenantContext.getCurrentTenant(), contractRequest));
    }

    @PutMapping("/{id}")
    @RequireCapability(Capability.CONTRACT_UPDATE)
    public ResponseEntity<ContractResponse> updateContract(@PathVariable UUID id,
            @Valid @RequestBody ContractRequest contractRequest) {
        return ResponseEntity.ok(contractService
                .updateContract(com.construction.erp.security.TenantContext.getCurrentTenant(), id, contractRequest));
    }

    @DeleteMapping("/{id}")
    @RequireCapability(Capability.CONTRACT_DELETE)
    public ResponseEntity<Void> deleteContract(@PathVariable UUID id) {
        contractService.deleteContract(com.construction.erp.security.TenantContext.getCurrentTenant(), id);
        return ResponseEntity.noContent().build();
    }
}
