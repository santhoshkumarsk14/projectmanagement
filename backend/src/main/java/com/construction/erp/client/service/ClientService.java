package com.construction.erp.client.service;

import com.construction.erp.client.dto.ClientRequest;
import com.construction.erp.client.dto.ClientResponse;
import com.construction.erp.client.entity.Client;
import com.construction.erp.client.repository.ClientRepository;
import com.construction.erp.common.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class ClientService {

    private final ClientRepository clientRepository;
    private final ModelMapper modelMapper;

    public List<ClientResponse> getAllClients(UUID tenantId) {
        return clientRepository.findByTenantIdAndIsDeletedFalse(tenantId)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public ClientResponse getClientById(UUID tenantId, UUID clientId) {
        Client client = clientRepository.findByIdAndTenantIdAndIsDeletedFalse(clientId, tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Client", "id", clientId));
        return mapToResponse(client);
    }

    @Transactional
    public ClientResponse createClient(UUID tenantId, ClientRequest request) {
        if (clientRepository.existsByClientNameAndTenantId(request.getClientName(), tenantId)) {
            throw new IllegalArgumentException("Client with this name already exists");
        }

        Client client = modelMapper.map(request, Client.class);
        client.setTenantId(tenantId);

        Client savedClient = clientRepository.save(client);
        log.info("Created client: {} for tenant: {}", savedClient.getClientName(), tenantId);
        return mapToResponse(savedClient);
    }

    @Transactional
    public ClientResponse updateClient(UUID tenantId, UUID clientId, ClientRequest request) {
        Client client = clientRepository.findByIdAndTenantIdAndIsDeletedFalse(clientId, tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Client", "id", clientId));

        modelMapper.map(request, client);
        Client updatedClient = clientRepository.save(client);
        log.info("Updated client: {}", updatedClient.getId());
        return mapToResponse(updatedClient);
    }

    @Transactional
    public void deleteClient(UUID tenantId, UUID clientId) {
        Client client = clientRepository.findByIdAndTenantIdAndIsDeletedFalse(clientId, tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Client", "id", clientId));
        client.setIsDeleted(true);
        clientRepository.save(client);
    }

    private ClientResponse mapToResponse(Client client) {
        return modelMapper.map(client, ClientResponse.class);
    }
}
