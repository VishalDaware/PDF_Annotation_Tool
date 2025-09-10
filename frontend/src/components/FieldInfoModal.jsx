import React, { useState, useEffect } from 'react';
import { Modal, Box, TextField, Button, Typography } from '@mui/material';

// Style for the modal
const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 400,
  bgcolor: 'background.paper',
  border: '2px solid #000',
  boxShadow: 24,
  p: 4,
};

function FieldInfoModal({ open, handleClose, saveData, fieldData }) {
  const [formData, setFormData] = useState({ field_name: '', field_header: '', field_type: 'CharField' });

  useEffect(() => {
    // Pre-fill form if editing an existing field
    if (fieldData) {
      setFormData({
        field_name: fieldData.field_name || '',
        field_header: fieldData.field_header || '',
        field_type: fieldData.field_type || 'CharField',
      });
    }
  }, [fieldData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = () => {
    saveData(formData);
    handleClose();
  };

  return (
    <Modal open={open} onClose={handleClose}>
      <Box sx={style}>
        <Typography variant="h6" component="h2">
          Enter Field Information
        </Typography>
        <TextField
          name="field_name"
          label="Field Name (e.g., 'first_name')"
          value={formData.field_name}
          onChange={handleChange}
          fullWidth
          margin="normal"
        />
        <TextField
          name="field_header"
          label="Field Header (e.g., 'First Name')"
          value={formData.field_header}
          onChange={handleChange}
          fullWidth
          margin="normal"
        />
        <TextField
          name="field_type"
          label="Field Type"
          value={formData.field_type}
          onChange={handleChange}
          fullWidth
          margin="normal"
        />
        <Button onClick={handleSave} variant="contained">Save Field</Button>
      </Box>
    </Modal>
  );
}

export default FieldInfoModal;