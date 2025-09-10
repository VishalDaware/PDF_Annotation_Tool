import React, { useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Document, Page, pdfjs } from "react-pdf";
import axios from "axios";
import FieldInfoModal from "../components/FieldInfoModal.jsx";
import {
  Button,
  Box,
  Typography,
  IconButton,
  Snackbar,
  Alert,
  Paper,
  Tooltip,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import SaveIcon from "@mui/icons-material/Save";
import DeleteIcon from "@mui/icons-material/Delete";
import "./MappingPage.css";

pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.js";

function MappingPage() {
  const { fileId } = useParams();
  const navigate = useNavigate();
  const pdfUrl = `/api/files/${fileId}`;

  const [numPages, setNumPages] = useState(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [mappings, setMappings] = useState([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [startPoint, setStartPoint] = useState({ x: 0, y: 0 });
  const [modalOpen, setModalOpen] = useState(false);
  const [currentMappingIndex, setCurrentMappingIndex] = useState(null);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [pageDimensions, setPageDimensions] = useState({
    width: 0,
    height: 0,
  });
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });
  const pdfWrapperRef = useRef(null);

  const processIdForReview = 1;

  function onDocumentLoadSuccess({ numPages }) {
    setNumPages(numPages);
  }

  function onPageRenderSuccess(page) {
    setPageDimensions({ width: page.width, height: page.height });
  }

  // --- Page Navigation Handlers ---
  const goToPrevPage = () => setPageNumber((p) => Math.max(p - 1, 1));
  const goToNextPage = () => setPageNumber((p) => Math.min(p + 1, numPages));

  // --- Drawing Handlers ---
  const handleMouseDown = (event) => {
    if (event.target.closest(".react-pdf__Page__canvas") === null) return;
    setSelectedIndex(null);
    const rect = pdfWrapperRef.current.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    setIsDrawing(true);
    setStartPoint({ x, y });
    setMappings((prev) => [
      ...prev,
      { pixel_bbox: { x, y, width: 0, height: 0 }, page: pageNumber },
    ]);
  };

  const handleMouseMove = (event) => {
    if (!isDrawing) return;
    const rect = pdfWrapperRef.current.getBoundingClientRect();
    const currentX = event.clientX - rect.left;
    const currentY = event.clientY - rect.top;
    setMappings((prev) => {
      const newMappings = [...prev];
      const lastMapping = newMappings[newMappings.length - 1];
      lastMapping.pixel_bbox.width = currentX - startPoint.x;
      lastMapping.pixel_bbox.height = currentY - startPoint.y;
      return newMappings;
    });
  };

  const handleMouseUp = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    const lastMapping = mappings[mappings.length - 1];
    if (
      Math.abs(lastMapping.pixel_bbox.width) > 5 ||
      Math.abs(lastMapping.pixel_bbox.height) > 5
    ) {
      setCurrentMappingIndex(mappings.length - 1);
      setModalOpen(true);
    } else {
      setMappings((prev) => prev.slice(0, -1));
    }
  };

  // --- Data Handlers ---
  const handleSaveModal = (data) => {
    setMappings((prev) => {
      const newMappings = [...prev];
      newMappings[currentMappingIndex] = {
        ...newMappings[currentMappingIndex],
        ...data,
      };
      return newMappings;
    });
    setCurrentMappingIndex(null);
  };

  const handleDeleteSelected = () => {
    if (selectedIndex === null) return;
    setMappings((prev) => prev.filter((_, index) => index !== selectedIndex));
    setSelectedIndex(null);
  };

  const handleSaveAll = () => {
    const savePromises = mappings.map((mapping) => {
      const { x, y, width, height } = mapping.pixel_bbox;
      const { width: pageWidth, height: pageHeight } = pageDimensions;
      const normalizedBbox = [
        x / pageWidth,
        y / pageHeight,
        (x + width) / pageWidth,
        (y + height) / pageHeight,
      ];
      const payload = {
        ...mapping,
        bbox: normalizedBbox,
        pixel_bbox: undefined,
        fileId: fileId,
        process: processIdForReview,
        formId: 1,
      };
      return axios.post("/api/mappings", payload);
    });

    Promise.all(savePromises)
      .then(() => {
        setSnackbar({
          open: true,
          message: "All mappings saved successfully!",
          severity: "success",
        });
      })
      .catch((error) => {
        console.error("An error occurred while saving mappings:", error);
        setSnackbar({
          open: true,
          message: "An error occurred while saving.",
          severity: "error",
        });
      });
  };

  const handleCloseSnackbar = (event, reason) => {
    if (reason === "clickaway") return;
    setSnackbar({ ...snackbar, open: false });
  };

  return (
    <Box
      sx={{
        p: 3,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 3,
        bgcolor: "#f9f9fb",
        minHeight: "90vh",
      }}
    >
      <Typography
        variant="h4"
        gutterBottom
        sx={{ fontWeight: "bold", color: "#121573" }}
      >
        Mapping Fields for: {fileId}
      </Typography>

      {/* PDF Container */}
      <Paper
        elevation={6}
        sx={{
          p: 2,
          borderRadius: 3,
          overflow: "hidden",
          background: "#fff",
        }}
      >
        <div
          ref={pdfWrapperRef}
          className="pdf-wrapper"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
        >
          <Document file={pdfUrl} onLoadSuccess={onDocumentLoadSuccess}>
            <Page pageNumber={pageNumber} onRenderSuccess={onPageRenderSuccess} />
          </Document>

          {mappings
            .filter((m) => m.page === pageNumber)
            .map(
              (m, index) =>
                m.pixel_bbox.width && (
                  <div
                    key={index}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedIndex(index);
                    }}
                    className="drawn-box"
                    style={{
                      left: `${Math.min(
                        m.pixel_bbox.x,
                        m.pixel_bbox.x + m.pixel_bbox.width
                      )}px`,
                      top: `${Math.min(
                        m.pixel_bbox.y,
                        m.pixel_bbox.y + m.pixel_bbox.height
                      )}px`,
                      width: `${Math.abs(m.pixel_bbox.width)}px`,
                      height: `${Math.abs(m.pixel_bbox.height)}px`,
                      border:
                        selectedIndex === index
                          ? "3px solid #e53935"
                          : "2px solid #1976d2",
                      backgroundColor:
                        selectedIndex === index
                          ? "rgba(229, 57, 53, 0.3)"
                          : "rgba(25, 118, 210, 0.2)",
                    }}
                  />
                )
            )}
        </div>
      </Paper>

      {/* Navigation */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 2,
        }}
      >
        <Tooltip title="Previous Page">
          <span>
            <IconButton
              onClick={goToPrevPage}
              disabled={pageNumber <= 1}
              color="primary"
              size="large"
            >
              <ArrowBackIcon />
            </IconButton>
          </span>
        </Tooltip>

        <Typography variant="body1">
          Page {pageNumber} of {numPages}
        </Typography>

        <Tooltip title="Next Page">
          <span>
            <IconButton
              onClick={goToNextPage}
              disabled={!numPages || pageNumber >= numPages}
              color="primary"
              size="large"
            >
              <ArrowForwardIcon />
            </IconButton>
          </span>
        </Tooltip>
      </Box>

      {/* Actions */}
      <Box sx={{ display: "flex", gap: 2 }}>
        <Button
          variant="contained"
          color="primary"
          startIcon={<SaveIcon />}
          onClick={handleSaveAll}
        >
          Save All Mappings
        </Button>

        {selectedIndex !== null && (
          <Button
            variant="outlined"
            color="error"
            startIcon={<DeleteIcon />}
            onClick={handleDeleteSelected}
          >
            Delete Selected
          </Button>
        )}
      </Box>

      {/* Navigate after saving */}
      {snackbar.open && snackbar.severity === "success" && (
        <Button
          variant="contained"
          color="success"
          sx={{ mt: 2 }}
          onClick={() => navigate(`/review/${processIdForReview}`)}
        >
          Go to Review Page
        </Button>
      )}

      <FieldInfoModal
        open={modalOpen}
        handleClose={() => setModalOpen(false)}
        saveData={handleSaveModal}
        fieldData={
          currentMappingIndex !== null ? mappings[currentMappingIndex] : null
        }
      />

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}

export default MappingPage;
