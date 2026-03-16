package com.construction.erp.contract.service;

import com.construction.erp.client.entity.Client;
import com.construction.erp.client.repository.ClientRepository;
import com.construction.erp.common.exception.ResourceNotFoundException;
import com.construction.erp.contract.dto.ContractRequest;
import com.construction.erp.contract.dto.ContractResponse;
import com.construction.erp.contract.entity.Contract;
import com.construction.erp.contract.repository.ContractRepository;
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
public class ContractService {

    private final ContractRepository contractRepository;
    private final ClientRepository clientRepository;
    private final ModelMapper modelMapper;

    public List<ContractResponse> getAllContracts(UUID tenantId) {
        return contractRepository.findByTenantIdAndIsDeletedFalse(tenantId)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public List<ContractResponse> getContractsByClient(UUID tenantId, UUID clientId) {
        return contractRepository.findByClientIdAndTenantIdAndIsDeletedFalse(clientId, tenantId)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public ContractResponse getContractById(UUID tenantId, UUID contractId) {
        Contract contract = contractRepository.findByIdAndTenantIdAndIsDeletedFalse(contractId, tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Contract", "id", contractId));
        return mapToResponse(contract);
    }

    @Transactional
    public ContractResponse createContract(UUID tenantId, ContractRequest request) {
        Client client = clientRepository.findByIdAndTenantIdAndIsDeletedFalse(request.getClientId(), tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Client", "id", request.getClientId()));

        Contract contract = modelMapper.map(request, Contract.class);
        contract.setClient(client);
        contract.setTenantId(tenantId);

        Contract savedContract = contractRepository.save(contract);
        log.info("Created contract: {} for client: {}", savedContract.getContractName(), client.getClientName());
        return mapToResponse(savedContract);
    }

    @Transactional
    public ContractResponse updateContract(UUID tenantId, UUID contractId, ContractRequest request) {
        Contract contract = contractRepository.findByIdAndTenantIdAndIsDeletedFalse(contractId, tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Contract", "id", contractId));

        if (!contract.getClient().getId().equals(request.getClientId())) {
            Client client = clientRepository.findByIdAndTenantIdAndIsDeletedFalse(request.getClientId(), tenantId)
                    .orElseThrow(() -> new ResourceNotFoundException("Client", "id", request.getClientId()));
            contract.setClient(client);
        }

        modelMapper.map(request, contract);
        Contract updatedContract = contractRepository.save(contract);
        return mapToResponse(updatedContract);
    }

    @Transactional
    public void deleteContract(UUID tenantId, UUID contractId) {
        Contract contract = contractRepository.findByIdAndTenantIdAndIsDeletedFalse(contractId, tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Contract", "id", contractId));
        contract.setIsDeleted(true);
        contractRepository.save(contract);
    }

    private ContractResponse mapToResponse(Contract contract) {
        ContractResponse response = modelMapper.map(contract, ContractResponse.class);
        response.setClientId(contract.getClient().getId());
        response.setClientName(contract.getClient().getClientName());
        return response;
    }
}
