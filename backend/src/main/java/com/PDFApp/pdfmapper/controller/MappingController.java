package com.PDFApp.pdfmapper.controller;

import com.PDFApp.pdfmapper.dto.FieldMappingDto;
import com.PDFApp.pdfmapper.entity.FieldMapping;
import com.PDFApp.pdfmapper.service.MappingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/mappings")
@CrossOrigin(origins = "http://localhost:5173") // Allow frontend requests
public class MappingController {

    private final MappingService mappingService;

    // Dependency injection of the service
    @Autowired
    public MappingController(MappingService mappingService) {
        this.mappingService = mappingService;
    }


    @PostMapping
    public ResponseEntity<FieldMapping> createMapping(@RequestBody FieldMappingDto mappingDto) {
        // Call the service to handle the business logic
        FieldMapping savedMapping = mappingService.saveMapping(mappingDto);
        return ResponseEntity.ok(savedMapping);
    }

    @GetMapping("/process/{processId}")
    public ResponseEntity<List<FieldMapping>> getMappings(@PathVariable int processId) {
        List<FieldMapping> mappings = mappingService.getMappingsByProcess(processId);
        return ResponseEntity.ok(mappings);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteMapping(@PathVariable String id) {
        mappingService.deleteMapping(id);
        return new ResponseEntity<>(HttpStatus.NO_CONTENT); // Standard response for successful deletion
    }

    @PutMapping("/{id}")
    public ResponseEntity<FieldMapping> updateMapping(@PathVariable String id, @RequestBody FieldMappingDto mappingDto) {
        FieldMapping updatedMapping = mappingService.updateMapping(id, mappingDto);
        return ResponseEntity.ok(updatedMapping);
    }

    // You can add other endpoints here later (e.g., GET to retrieve mappings)
}