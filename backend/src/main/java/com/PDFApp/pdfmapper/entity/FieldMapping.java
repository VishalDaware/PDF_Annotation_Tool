package com.PDFApp.pdfmapper.entity;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.util.Map;

@Document(collection = "field_mappings") // Specifies the collection name
@Data
public class FieldMapping {

    @Id
    private String id; // MongoDB uses a String ID

    private int process;
    private int formId;
    private int fieldId;
    private String fileId;
    private String fieldName;
    private String fieldHeader;
    private double[] bbox; // Storing an array is natural in MongoDB
    private int page;
    private double scale;
    private String fieldType;
    private Map<String, Object> metadata;
}
