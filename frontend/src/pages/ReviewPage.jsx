import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Document, Page, pdfjs } from 'react-pdf';
import axios from 'axios';
import {
  Box,
  List,
  ListItem,
  ListItemText,
  Typography,
  Paper,
  IconButton,
  CircularProgress,
  Button
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import FieldInfoModal from '../components/FieldInfoModal.jsx';
import './ReviewPage.css';

// Set the path to the PDF.js worker script
pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.js';

function ReviewPage() {
  const { processId } = useParams();
  const [mappings, setMappings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [pdfError, setPdfError] = useState(null);
  const [highlightedIndex, setHighlightedIndex] = useState(null);
  const [numPages, setNumPages] = useState(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMapping, setEditingMapping] = useState(null);
  const [pageDimensions, setPageDimensions] = useState({ width: 0, height: 0 });

  // Dynamically get the fileId from the first mapping once data is loaded
  const fileId = mappings.length > 0 ? mappings[0].fileId : null;
  const pdfUrl = fileId ? `/api/files/${fileId}` : null;

  useEffect(() => {
    fetchMappings();
  }, [processId]);

  const fetchMappings = () => {
    setIsLoading(true);
    axios
      .get(`/api/mappings/process/${processId}`)
      .then(response => {
        setMappings(response.data);
      })
      .catch(error => {
        console.error('Error fetching mappings:', error);
        setMappings([]);
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  // Capture the rendered page dimensions to calculate annotation positions
  function onPageRenderSuccess(page) {
    setPageDimensions({ width: page.width, height: page.height });
  }

  function onDocumentLoadError(error) {
    console.error('Failed to load PDF:', error);
    setPdfError(
      `Failed to load PDF. Please ensure the file exists and the server is running. Message: ${error.message}`
    );
  }

  const handleFieldClick = index => {
    setHighlightedIndex(index);
    const selectedMapping = mappings[index];
    // Jump to the correct page when a field is clicked
    if (selectedMapping?.page) {
      setPageNumber(selectedMapping.page);
    }
  };

  const handleDelete = (mappingId, event) => {
    event.stopPropagation();
    axios
      .delete(`/api/mappings/${mappingId}`)
      .then(fetchMappings)
      .catch(console.error);
  };

  const handleEditOpen = (mapping, event) => {
    event.stopPropagation();
    setEditingMapping(mapping);
    setModalOpen(true);
  };

  const handleUpdateModal = updatedData => {
    if (!editingMapping) return;
    axios
      .put(`/api/mappings/${editingMapping.id}`, updatedData)
      .then(fetchMappings)
      .catch(console.error);
    setModalOpen(false);
    setEditingMapping(null);
  };

  const goToPrevPage = () => setPageNumber(p => Math.max(p - 1, 1));
  const goToNextPage = () =>
    setPageNumber(p => Math.min(p + 1, numPages));

  // --- RENDER LOGIC ---

  if (isLoading) {
    return (
      <Box className="loading-state">
        <CircularProgress />
        <Typography>Loading Mappings...</Typography>
      </Box>
    );
  }

  if (mappings.length === 0) {
    return (
      <Box className="empty-state">
        <Typography variant="h6">
          No mappings found for process ID: {processId}
        </Typography>
        <Button component={Link} to="/" variant="contained">
          Go Back Home
        </Button>
      </Box>
    );
  }

  return (
    <Box className="review-container">
      {/* Sidebar */}
      <Paper elevation={4} className="sidebar">
        <Typography variant="h6" gutterBottom>
          Mapped Fields
        </Typography>
        <List>
          {mappings.map((mapping, index) => (
            <ListItem
              button
              key={mapping.id}
              onClick={() => handleFieldClick(index)}
              selected={index === highlightedIndex}
              secondaryAction={
                <>
                  <IconButton
                    edge="end"
                    aria-label="edit"
                    onClick={e => handleEditOpen(mapping, e)}
                  >
                    <EditIcon />
                  </IconButton>
                  <IconButton
                    edge="end"
                    aria-label="delete"
                    onClick={e => handleDelete(mapping.id, e)}
                  >
                    <DeleteIcon />
                  </IconButton>
                </>
              }
            >
              <ListItemText
                primary={mapping.fieldName}
                secondary={`Page ${mapping.page} - ${mapping.fieldType}`}
              />
            </ListItem>
          ))}
        </List>
      </Paper>

      {/* PDF Viewer */}
      <Box className="pdf-viewer">
        {pdfError ? (
          <Typography color="error">{pdfError}</Typography>
        ) : (
          pdfUrl && (
            <>
              <Paper elevation={4} className="pdf-wrapper">
                <div style={{ position: 'relative' }}>
                  <Document
                    file={pdfUrl}
                    onLoadSuccess={({ numPages }) => setNumPages(numPages)}
                    onLoadError={onDocumentLoadError}
                  >
                    <Page
                      pageNumber={pageNumber}
                      onRenderSuccess={onPageRenderSuccess}
                    />
                  </Document>
                  {/* Only render boxes if we have the page dimensions */}
                  {pageDimensions.width > 0 &&
                    mappings
                      .filter(m => m.page === pageNumber)
                      .map(m => {
                        const isHighlighted =
                          mappings[highlightedIndex]?.id === m.id;
                        // Convert percentage coordinates back to pixels
                        const [x1p, y1p, x2p, y2p] = m.bbox;
                        const left = x1p * pageDimensions.width;
                        const top = y1p * pageDimensions.height;
                        const width =
                          (x2p - x1p) * pageDimensions.width;
                        const height =
                          (y2p - y1p) * pageDimensions.height;
                        return (
                          <div
                            key={m.id}
                            className={`drawn-box ${
                              isHighlighted ? 'highlighted' : ''
                            }`}
                            style={{
                              left: `${left}px`,
                              top: `${top}px`,
                              width: `${width}px`,
                              height: `${height}px`
                            }}
                          />
                        );
                      })}
                </div>
              </Paper>

              {/* PDF Navigation */}
              {numPages && (
                <Box className="pdf-navigation">
                  <IconButton
                    onClick={goToPrevPage}
                    disabled={pageNumber <= 1}
                  >
                    <ArrowBackIcon />
                  </IconButton>
                  <Typography>
                    Page {pageNumber} of {numPages}
                  </Typography>
                  <IconButton
                    onClick={goToNextPage}
                    disabled={!numPages || pageNumber >= numPages}
                  >
                    <ArrowForwardIcon />
                  </IconButton>
                </Box>
              )}
            </>
          )
        )}
      </Box>

      {/* Modal for Editing */}
      {editingMapping && (
        <FieldInfoModal
          open={modalOpen}
          handleClose={() => setModalOpen(false)}
          saveData={handleUpdateModal}
          fieldData={editingMapping}
        />
      )}
    </Box>
  );
}

export default ReviewPage;
