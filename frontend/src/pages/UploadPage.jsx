import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  Button,
  Typography,
  Box,
  TextField,
  Divider,
  Paper,
  Alert,
} from "@mui/material";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";

function UploadPage() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadStatus, setUploadStatus] = useState("");
  const [fileName, setFileName] = useState("");
  const [reviewProcessId, setReviewProcessId] = useState("");
  const navigate = useNavigate();

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedFile(file);
      setFileName(file.name);
      setUploadStatus("");
    }
  };

  const handleUpload = () => {
    if (!selectedFile) {
      setUploadStatus("Please select a file first.");
      return;
    }
    const formData = new FormData();
    formData.append("file", selectedFile);
    setUploadStatus("Uploading...");
    axios
      .post("/api/upload", formData)
      .then((response) => {
        navigate(`/mapping/${response.data.fileId}`);
      })
      .catch((error) => {
        console.error("Error uploading file:", error);
        setUploadStatus(
          "Upload failed. Please ensure the backend is running."
        );
      });
  };

  const handleReview = () => {
    if (reviewProcessId) {
      navigate(`/review/${reviewProcessId}`);
    }
  };

  return (
    <Box
      display="flex"
      flexDirection="column"
      alignItems="center"
      justifyContent="flex-start"
      minHeight="90vh"
      gap={5}
      sx={{
        p: 4,
        background: "linear-gradient(135deg, #e3f2fd, #fce4ec)",
      }}
    >
      {/* Title */}
      <Typography
        variant="h3"
        gutterBottom
        sx={{
          fontWeight: "bold",
          color: "#121573",
          textAlign: "center",
          mb: 2,
        }}
      >
        PDF Annotation Tool
      </Typography>

      {/* Upload Section */}
      <Paper
        elevation={6}
        sx={{
          p: 4,
          borderRadius: 3,
          width: "100%",
          maxWidth: "500px",
          transition: "transform 0.3s, box-shadow 0.3s",
          "&:hover": {
            transform: "translateY(-5px)",
            boxShadow: "0 8px 20px rgba(0,0,0,0.2)",
          },
        }}
      >
        <Typography
          variant="h5"
          gutterBottom
          align="center"
          sx={{ color: "#333", fontWeight: 600 }}
        >
          Create New Mappings
        </Typography>
        <Box display="flex" flexDirection="column" gap={2}>
          <Button
            component="label"
            fullWidth
            variant="contained"
            startIcon={<CloudUploadIcon />}
            sx={{
              bgcolor: "#121573",
              "&:hover": { bgcolor: "#0d0f5a" },
              py: 1.5,
              fontWeight: "bold",
            }}
          >
            Choose PDF
            <input
              type="file"
              hidden
              accept="application/pdf"
              onChange={handleFileChange}
            />
          </Button>

          {fileName && (
            <Typography variant="body2" color="text.secondary" align="center">
              Selected: {fileName}
            </Typography>
          )}

          <Button
            variant="contained"
            fullWidth
            onClick={handleUpload}
            disabled={!selectedFile}
            sx={{
              bgcolor: "#2e7d32",
              "&:hover": { bgcolor: "#1b5e20" },
              py: 1.5,
              fontWeight: "bold",
            }}
          >
            Upload and Map Fields
          </Button>

          {uploadStatus && (
            <Alert
              severity={
                uploadStatus.toLowerCase().includes("failed")
                  ? "error"
                  : uploadStatus.toLowerCase().includes("uploading")
                  ? "info"
                  : "success"
              }
              sx={{ mt: 2 }}
            >
              {uploadStatus}
            </Alert>
          )}
        </Box>
      </Paper>

      <Divider sx={{ width: "50%" }}>OR</Divider>

      {/* Review Section */}
      <Paper
        elevation={6}
        sx={{
          p: 4,
          borderRadius: 3,
          width: "100%",
          maxWidth: "500px",
          transition: "transform 0.3s, box-shadow 0.3s",
          "&:hover": {
            transform: "translateY(-5px)",
            boxShadow: "0 8px 20px rgba(0,0,0,0.2)",
          },
        }}
      >
        <Typography
          variant="h5"
          gutterBottom
          align="center"
          sx={{ color: "#333", fontWeight: 600 }}
        >
          Review Existing Mappings
        </Typography>
        <Box display="flex" flexDirection="column" gap={2}>
          <TextField
            label="Enter Process ID"
            fullWidth
            variant="outlined"
            value={reviewProcessId}
            onChange={(e) => setReviewProcessId(e.target.value)}
          />
          <Button
            variant="contained"
            color="secondary"
            fullWidth
            onClick={handleReview}
            disabled={!reviewProcessId}
            sx={{
              py: 1.5,
              fontWeight: "bold",
            }}
          >
            Go to Review
          </Button>
        </Box>
      </Paper>
    </Box>
  );
}

export default UploadPage;
