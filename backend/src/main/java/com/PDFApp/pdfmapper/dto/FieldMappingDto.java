package com.PDFApp.pdfmapper.dto;

import lombok.Data;
import java.util.Map;

// @Data from Lombok automatically adds getters, setters, toString, etc.
@Data
public class FieldMappingDto {

    private int process;
    private int formId;
    private int fieldId;
    private String fileId;
    private String fieldName;
    private String fieldHeader;
    private double[] bbox;
    private int page;
    private double scale;
    private String fieldType;
    private Map<String, Object> metadata;

}
