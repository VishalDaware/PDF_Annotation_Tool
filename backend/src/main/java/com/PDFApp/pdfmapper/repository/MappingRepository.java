package com.PDFApp.pdfmapper.repository;

import com.PDFApp.pdfmapper.entity.FieldMapping;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List; // Import the List class

@Repository
public interface MappingRepository extends MongoRepository<FieldMapping, String> {

    /**
     * Finds all FieldMapping documents that have a matching 'process' field.
     * Spring Data MongoDB automatically implements this method based on its name.
     * @param process The process ID to search for.
     * @return A list of matching FieldMapping documents.
     */
    List<FieldMapping> findByProcess(int process);
}

