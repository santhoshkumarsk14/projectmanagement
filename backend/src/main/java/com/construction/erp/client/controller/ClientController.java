package com.construction.erp.client.controller;

import com.construction.erp.auth.enums.Capability;
import com.construction.erp.security.annotation.RequireCapability;
import com.construction.erp.client.dto.ClientRequest;
import com.construction.erp.client.dto.ClientResponse;
import com.construction.erp.client.service.ClientService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/clients")
@RequiredArgsConstructor
public class ClientController {

    private final ClientService clientService;

    @GetMapping
    @RequireCapability(Capability.CLIENT_VIEW)
    public ResponseEntity<List<ClientResponse>> getAllClients() {
        return ResponseEntity
                .ok(clientService.getAllClients(com.construction.erp.security.TenantContext.getCurrentTenant()));
    }

    @GetMapping("/{id}")
    @RequireCapability(Capability.CLIENT_VIEW)
    public ResponseEntity<ClientResponse> getClientById(@PathVariable UUID id) {
        return ResponseEntity
                .ok(clientService.getClientById(com.construction.erp.security.TenantContext.getCurrentTenant(), id));
    }

    @PostMapping
    @RequireCapability(Capability.CLIENT_CREATE)
    public ResponseEntity<ClientResponse> createClient(@Valid @RequestBody ClientRequest clientRequest) {
        return ResponseEntity.ok(clientService
                .createClient(com.construction.erp.security.TenantContext.getCurrentTenant(), clientRequest));
    }

    @PutMapping("/{id}")
    @RequireCapability(Capability.CLIENT_UPDATE)
    public ResponseEntity<ClientResponse> updateClient(@PathVariable UUID id,
            @Valid @RequestBody ClientRequest clientRequest) {
        return ResponseEntity.ok(clientService
                .updateClient(com.construction.erp.security.TenantContext.getCurrentTenant(), id, clientRequest));
    }

    @DeleteMapping("/{id}")
    @RequireCapability(Capability.CLIENT_DELETE)
    public ResponseEntity<Void> deleteClient(@PathVariable UUID id) {
        clientService.deleteClient(com.construction.erp.security.TenantContext.getCurrentTenant(), id);
        return ResponseEntity.noContent().build();
    }
}
