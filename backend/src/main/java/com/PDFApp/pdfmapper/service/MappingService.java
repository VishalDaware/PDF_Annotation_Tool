package com.PDFApp.pdfmapper.service;

import com.PDFApp.pdfmapper.dto.FieldMappingDto;
import com.PDFApp.pdfmapper.entity.FieldMapping;
import com.PDFApp.pdfmapper.repository.MappingRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class MappingService {

    private final MappingRepository mappingRepository;

    @Autowired
    public MappingService(MappingRepository mappingRepository) {
        this.mappingRepository = mappingRepository;
    }

    public FieldMapping saveMapping(FieldMappingDto dto) {
        FieldMapping mapping = new FieldMapping();

        mapping.setProcess(dto.getProcess());
        mapping.setFormId(dto.getFormId());
        mapping.setFieldId(dto.getFieldId());
        mapping.setFieldName(dto.getFieldName());
        mapping.setFieldHeader(dto.getFieldHeader());
        mapping.setBbox(dto.getBbox());
        mapping.setPage(dto.getPage());
        mapping.setScale(dto.getScale());
        mapping.setFieldType(dto.getFieldType());
        mapping.setMetadata(dto.getMetadata());
        mapping.setFileId(dto.getFileId());

        return mappingRepository.save(mapping);
    }

    public List<FieldMapping> getMappingsByProcess(int processId) {
        return mappingRepository.findByProcess(processId);
    }

    public void deleteMapping(String id) {
        if (!mappingRepository.existsById(id)) {
            throw new RuntimeException("Mapping not found with id: " + id);
        }
        mappingRepository.deleteById(id);
    }

    /**
     * Updates an existing mapping with new data.
     * @param id The ID of the mapping to update.
     * @param dto The DTO containing the new field information.
     * @return The updated FieldMapping object.
     */
    public FieldMapping updateMapping(String id, FieldMappingDto dto) {
        FieldMapping existingMapping = mappingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Mapping not found with id: " + id));

        // Update only the fields that are meant to be editable
        existingMapping.setFieldName(dto.getFieldName());
        existingMapping.setFieldHeader(dto.getFieldHeader());
        existingMapping.setFieldType(dto.getFieldType());

        return mappingRepository.save(existingMapping);
    }
}

