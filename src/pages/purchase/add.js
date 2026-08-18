import React, { useEffect, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Box, Button, Grid, IconButton, TextField, Typography } from '@mui/material';
import axios, { endpoints } from 'src/utils/axios';
import { useSnackbar } from 'src/components/snackbar';
import { useNavigate } from 'react-router';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers';
import CancelIcon from '@mui/icons-material/Cancel';
import { useBoolean } from 'src/hooks/use-boolean';
import { LoadingButton } from '@mui/lab';
import dayjs from 'dayjs';
import { useLocation } from 'react-router-dom';



const MAX_FILE_SIZE = (process.env.maxUploadSize || 10) * 1024 * 1024;

export default function AddPurchaseInvoice() {
  const { enqueueSnackbar } = useSnackbar();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [name, setName] = useState('');
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [invoiceAmount, setInvoiceAmount] = useState('');
  const [description, setDescription] = useState('');
  const [gstAmount, setGstAmount] = useState('');
  const [invoiceDate, setInvoiceDate] = useState(null);
  const [invoiceFile, setInvoiceFile] = useState(null);

  const location = useLocation();
  const [invoiceData, setInvoiceData] = useState({});
  const [isEditMode, setIsEditMode] = useState(false);
  const [isEditID, setIsEditID] = useState(null);


  // New states for the additional fields
  const [billVendorName, setBillVendorName] = useState('');
  const [billNumber, setBillNumber] = useState('');
  const [billDate, setBillDate] = useState(null);

  const isLoading = useBoolean();

  useEffect(() => {
    if (location.state) {
      setInvoiceData(location.state.row);
      setIsEditMode(true);
      updateFormValues(location.state.row);
      const invoiceId = location.state.row._id ;
    setIsEditID(invoiceId);
    } else {
      setIsEditMode(false);
    }
  }, [location.state]);

  const updateFormValues = (data) => {
    setName(data.name || '');
    setInvoiceNumber(data.number || ''); 
    setInvoiceAmount(data.totalAmount || ''); 
    setDescription(data.description || '');
    setGstAmount(data.gstAmount || '');
    setInvoiceDate(data.invoiceDate ? dayjs(data.invoiceDate) : null);
  
    setInvoiceFile(data.invoiceUrl || '');
  
    setBillVendorName(data.billVendorName || '');
    setBillNumber(data.billNumber || '');
    setBillDate(data.billDate ? dayjs(data.billDate) : null);
  };
  
  

  console.log("==========invoiceData=======" , invoiceData)
  console.log("==========isEditMode=======" , isEditMode)
  console.log("==========isEditID=======" , isEditID)

  const handleFileChange = (event) => {
    const file = event.target.files[0];

    if (file && file.size <= MAX_FILE_SIZE) {
      setInvoiceFile(file);
    } else {
      enqueueSnackbar('File size exceeds 10 MB limit. Please choose a smaller file.', { variant: 'warning' });
      if (fileInputRef.current) {
        fileInputRef.current.value = null;
      }
    }
  };

  const handleSubmit = async (event) => {
    if (window.confirm('Are you sure you want to submit?')) {
      event.preventDefault();
      isLoading.onTrue();

      if (!name || !invoiceNumber || !invoiceAmount || !invoiceDate || !invoiceFile) {
        enqueueSnackbar('Please fill in all required fields.', { variant: 'warning' });
        isLoading.onFalse();
        return;
      }

      const formData = new FormData();
      formData.append('name', name);
      formData.append('gstAmount', gstAmount);
      formData.append('invoiceNumber', invoiceNumber);
      formData.append('invoiceAmount', invoiceAmount);
      formData.append('invoiceDate', invoiceDate);
      formData.append('invoiceFile', invoiceFile);
      formData.append('description', description);
      // formData.append('billVendorName', billVendorName); 
      // formData.append('billNumber', billNumber);
      // formData.append('billDate', billDate);

      formData.forEach((value, key) => {
        console.log(`${key}: ${value}`);
      });

      
      try {
        const response = await axios.post(endpoints.invoice.purchase.add, formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });

        if (response.data.success) {
          enqueueSnackbar('Invoice added successfully!', { variant: 'success' });
          isLoading.onFalse();
          navigate(-1);
        }
      } catch (error) {
        isLoading.onFalse();
        enqueueSnackbar(error.error || 'Something went wrong!', { variant: 'error' });
      }
    }
  };

  const handleUpdate = async (event) => {
    event.preventDefault();
    if (window.confirm('Are you sure you want to update?')) {
      isLoading.onTrue();
  
      if (!name || !invoiceNumber || !invoiceAmount || !invoiceDate || !invoiceFile ) {
        enqueueSnackbar('Please fill in all required fields.', { variant: 'warning' });
        isLoading.onFalse();
        return;
      }
  
      const formData = new FormData();
      formData.append('name', name);
      formData.append('gstAmount', gstAmount);
      formData.append('invoiceNumber', invoiceNumber);
      formData.append('invoiceAmount', invoiceAmount);
      formData.append('invoiceDate', invoiceDate);
      formData.append('invoiceFile', invoiceFile);
      formData.append('description', description);
      // formData.append('billVendorName', billVendorName);
      // formData.append('billNumber', billNumber);
      // formData.append('billDate', billDate);
  
      formData.forEach((value, key) => {
        console.log(`${key}: ${value}`);
      });
  
      try {
        const response = await axios.put(`${endpoints.invoice.purchase.update}/${isEditID}`, formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });
  
        if (response.data.success) {
          enqueueSnackbar('Invoice updated successfully!', { variant: 'success' });
          isLoading.onFalse();
          navigate(-1);
        }
      } catch (error) {
        isLoading.onFalse();
        enqueueSnackbar(error.error || 'Something went wrong!', { variant: 'error' });
      }
    }
  };
  

  const handleRemoveFile = () => {
    setInvoiceFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = null;
    }
  };

  return (
    <>
      <Helmet>
        <title> PURCHASE : {isEditMode ? 'UPDATE' : 'ADD'}</title>
      </Helmet>

      <Grid container spacing={2}>
        <Grid item xs={12} md={12}>
          <Typography variant="h4" gutterBottom>
            {isEditMode ? 'UPDATE PURCHASE' : 'ADD PURCHASE'}
          </Typography>
        </Grid>

        <Grid item xs={6}>
          <TextField
            required
            fullWidth
            label="NAME"
            value={name}
            onChange={(e) => setName(e.target.value.toUpperCase())}
          />
        </Grid>
        <Grid item xs={6}>
          <TextField
            fullWidth
            label="DESCRIPTION"
            value={description}
            onChange={(e) => setDescription(e.target.value.toUpperCase())}
          />
        </Grid>
        <Grid item xs={6}>
          <TextField
            required
            fullWidth
            label="INVOICE NUMBER"
            value={invoiceNumber}
            onChange={(e) => setInvoiceNumber(e.target.value)}
          />
        </Grid>

        <Grid item xs={6}>
          <TextField
            fullWidth
            label="GST AMOUNT"
            type='number'
            value={gstAmount}
            onChange={(e) => setGstAmount(e.target.value)}
          />
        </Grid>

        <Grid item xs={6}>
          <TextField
            required
            fullWidth
            label="INVOICE AMOUNT"
            type='number'
            value={invoiceAmount}
            onChange={(e) => setInvoiceAmount(e.target.value)}
          />
        </Grid>

        <Grid item xs={6}>
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <DatePicker
              label="INVOICE DATE"
              value={invoiceDate}
              onChange={(date) => setInvoiceDate(date)}
              format="DD/MM/YYYY"
              maxDate={dayjs()}
              name='invoiceDate'
              slotProps={{ textField: { fullWidth: true, required: true } }}
            />
          </LocalizationProvider>
        </Grid>

        <Grid item xs={6} display='flex' flexDirection='row' alignItems='center'>
          <div>
            <Button
              variant="contained"
              component="label"
            >
              UPLOAD INVOICE DOCUMENT
              <input
                type="file"
                hidden
                ref={fileInputRef}
                onChange={handleFileChange}
              />
            </Button>
          </div>

          {invoiceFile && (
            <Box ml={1} display='flex' flexDirection='row' alignItems='center'>
              <Typography variant="body1">
                {invoiceFile.name}
              </Typography>
              <div>
                <IconButton
                  variant="contained"
                  color="error"
                  onClick={handleRemoveFile}
                >
                  <CancelIcon />
                </IconButton>
              </div>
            </Box>
          )}
        </Grid>

        {/* <Grid item xs={12}>
          <Typography variant="h6" gutterBottom>
            BILLS DETAIL
          </Typography>
        </Grid> */}

        {/* Vendor Name Field */}
        {/* <Grid item xs={6}>
          <TextField
            required
            fullWidth
            label="VENDOR NAME"
            value={billVendorName}
            onChange={(e) => setBillVendorName(e.target.value)}
            InputProps={{
              style: { textTransform: 'uppercase' }, 
            }}
          />
        </Grid> */}

        {/* Bill Number Field */}
        {/* <Grid item xs={6}>
          <TextField
            required
            fullWidth
            label="BILL NUMBER"
            type='number'
            value={billNumber}
            onChange={(e) => setBillNumber(e.target.value)}
          />
        </Grid> */}

        {/* Bill Date Field with DatePicker */}
        {/* <Grid item xs={6}>
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <DatePicker
              label="BILL DATE"
              value={billDate}
              onChange={(date) => setBillDate(date)}
              format="DD/MM/YYYY"
              maxDate={dayjs()}
              slotProps={{ textField: { fullWidth: true, required: true } }}
            />
          </LocalizationProvider>
        </Grid> */}

        <Grid item xs={12} display='flex' flexDirection='row' gap='10px' justifyContent='flex-end'>
        <LoadingButton
          loading={isLoading.value}
          variant="contained"
          onClick={isEditMode ? handleUpdate : handleSubmit}
        >
          {isEditMode ? 'UPDATE INVOICE' : 'ADD INVOICE'}
        </LoadingButton>

          <Button
            onClick={() => {
              navigate(-1);
            }}
            variant="contained"
            color="error"
          >
            CANCEL
          </Button>
        </Grid>
      </Grid>
    </>
  );
}
