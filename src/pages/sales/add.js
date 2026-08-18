import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Container, TextField, Grid, MenuItem, Button, Typography, IconButton, FormControl, InputLabel, Select } from '@mui/material';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers';
import { allCountries, allStates } from 'src/utils/common';
import { useNavigate } from 'react-router';
import { useSnackbar } from 'src/components/snackbar';
import EditIcon from '@mui/icons-material/Edit';
import SaveIcon from '@mui/icons-material/Save';
import CancelIcon from '@mui/icons-material/Cancel';
import DeleteIcon from '@mui/icons-material/Delete';
import DataTable from 'react-data-table-component';
import AddIcon from '@mui/icons-material/Add';
import { useLocation } from 'react-router-dom';
import dayjs from 'dayjs';
import axios, { endpoints } from 'src/utils/axios';


export default function AddSalesInvoice() {
  const navigate = useNavigate()
  const { enqueueSnackbar } = useSnackbar();
  const location = useLocation();
  const [invoiceData, setInvoiceData] = useState({});
  const [isEditMode, setIsEditMode] = useState(false);
  const [isEditID, setIsEditID] = useState(null);
  const [overhead, setOverHead] = useState({
    name: '',
    hsnCode: '',
    qty: null,
    rate: null,
    exRate: null,
    taxRate: null,
  });

  const [editOverhead, setEditOverHead] = useState({
    name: '',
    hsnCode: '',
    qty: null,
    rate: null,
    exRate: null,
    taxRate: null,
  });

  const [editOverheadIndex, setEditOverHeadIndex] = useState(null);

  const [formValues, setFormValues] = useState({
    billTo: '',
    jobDate: null,
    meridianGST: '',
    shipperName: '',
    shipperAddress: '',
    consigneeName: '',
    consigneeAddress: '',
    billDate: null,
    gstNumber: '',
    stateCode: '',
    overheads: [],
    lessAdvance: '',
    jobNo: '',
    mblMawbNo: '',
    mblMawbDate: null,
    hblHawbNo: '',
    hblHawbDate: null,
    beSbNo: '',
    beSbDate: null,
    splrNo: '',
    splrDate: null,
    noOfPackage: '',
    chWtCbm: '',
    commodity: '',
    originCountry: '',
    destCountry: '',
    pol: '',
    pod: '',
    btpName: '' ,
    btpAddress: '' ,
    btpGST: '' ,
  });

  useEffect(() => {
    if (location.state) {
      setInvoiceData(location.state);
      setIsEditMode(true);
      updateFormValues(location.state.invoiceData);
      const invoiceId = location.state._id ;
    setIsEditID(invoiceId);
    } else {
      setIsEditMode(false);
    }
  }, [location.state]);



  const updateFormValues = (invoiceEditData) => {
    const {
        meridianGST = '',
        number = '',
        invoiceDate = '',
        date = '',
        consigneeName = '',
        consigneeAddress = '',
        shipperName = '',
        shipperAddress = '',
        description = '' ,
        stateCode = '',
        mblNo = '',
        mblDate = '',
        hblNo = '',
        hblDate = '',
        splrNo = '',
        splrDate = '',
        billOfEntryNo = '',
        billOfEntryDate = '',
        btpName = '',
        btpAddress = '',
        btpGST = '',
        quotation = {},
        inquiry = {}
    } = invoiceEditData || {};

    setFormValues(prevValues => ({
        ...prevValues,
        meridianGST,
        jobNo: number, // Mapping `number` from invoiceData to `jobNo`
        billDate: invoiceDate ? new Date(invoiceDate) : null,
        jobDate: date ? new Date(date) : null,
        consigneeName,
        consigneeAddress,
        shipperName,
        shipperAddress,
        description,
        stateCode,
        mblMawbNo: mblNo,
        mblMawbDate: mblDate ? new Date(mblDate) : null,
        hblHawbNo: hblNo,
        hblHawbDate: hblDate ? new Date(hblDate) : null,
        splrNo,
        splrDate: splrDate ? new Date(splrDate) : null,
        beSbNo: billOfEntryNo,
        beSbDate: billOfEntryDate ? new Date(billOfEntryDate) : null,
        btpName,
        btpAddress,
        btpGST,
        overheads: quotation.overheads || [], // Ensure `overheads` is an array
        chWtCbm: quotation.cbm || '',
        gstNumber: quotation.clientGSTNumber || '',
        noOfPackage: inquiry.form.numberOfPackages || '',
        originCountry: inquiry.form.portOfLoading || '',
        destCountry: inquiry.form.portOfDischarge || '',
        commodity: inquiry.form.commodity || ''
    }));
};



  const handleChange = (event) => {
    const { name } = event.target;
    let { value } = event.target;
    if (name === 'jobNo' || name === 'mblMawbNo' || name === 'hblHawbNo' || name === 'beSbNo' || name === 'splrNo' || name === 'commodity' || name === 'originCountry' || name === 'destCountry' ||
      name=== 'consigneeAddress' || name === 'shipperAddress' || name === 'consigneeName' || name === 'shipperName'|| name === 'description'
    ) {
      value = value.toUpperCase();
    }
    setFormValues({
      ...formValues,
      [name]: value,
    });
  };
 
  const handleSubmit = async (event) => {
    event.preventDefault();

    // Check if all the fields are filled only for bill to, invoice date
    const data = {
      meridianGST: formValues.meridianGST,
      number: formValues.jobNo,
      customInvoice: true,
      invoiceDate: formValues.billDate ? new Date(formValues.billDate) : '',
      date: formValues.jobDate ? new Date(formValues.jobDate) : '',
      consigneeName: formValues.consigneeName,
      leadId: {
        name: formValues.consigneeName
      },
      consigneeAddress: formValues.consigneeAddress,
      shipperName: formValues.shipperName,
      shipperAddress: formValues.shipperAddress,
      description: formValues.description,
      stateCode: formValues.stateCode,
      mblNo: formValues.mblMawbNo,
      mblDate: formValues.mblMawbDate ? new Date(formValues.mblMawbDate) : '',
      hblNo: formValues.hblHawbNo,
      hblDate: formValues.hblHawbDate ? new Date(formValues.hblHawbDate) : '',
      splrNo: formValues.splrNo,
      splrDate: formValues.splrDate ? new Date(formValues.splrDate) : '',
      billOfEntryNo: formValues.beSbNo,
      billOfEntryDate: formValues.beSbDate ? new Date(formValues.beSbDate) : '',
      btpName: formValues.btpName,
      btpAddress: formValues.btpAddress,
      btpGST: formValues.btpGST,
      quotation: {
        overheads: formValues.overheads,
        cbm: formValues.chWtCbm,
        clientGSTNumber: formValues.gstNumber
      },
      inquiry: {
        form: {
          numberOfPackages: formValues.noOfPackage,
          portOfLoading: formValues.originCountry,
          portOfDischarge: formValues.destCountry,
          commodity: formValues.commodity
        }
      }
    };
    console.log("🚀 ~ handleSubmit ~ data:", data)
    navigate('/dashboard/sales/custom-invoice/view', { state: data });
  };

  const handleUpdate = async (event) => {
    event.preventDefault();
  
    const updatedData = {
      meridianGST: formValues.meridianGST,
      number: formValues.jobNo,
      // customInvoice: true,
      invoiceDate: formValues.billDate ? new Date(formValues.billDate) : '',
      date: formValues.jobDate ? new Date(formValues.jobDate) : '',
      consigneeName: formValues.consigneeName,
      leadId: {
        name: formValues.consigneeName
      },
      consigneeAddress: formValues.consigneeAddress,
      shipperName: formValues.shipperName,
      shipperAddress: formValues.shipperAddress,
      description: formValues.description,
      stateCode: formValues.stateCode,
      mblNo: formValues.mblMawbNo,
      mblDate: formValues.mblMawbDate ? new Date(formValues.mblMawbDate) : '',
      hblNo: formValues.hblHawbNo,
      hblDate: formValues.hblHawbDate ? new Date(formValues.hblHawbDate) : '',
      splrNo: formValues.splrNo,
      splrDate: formValues.splrDate ? new Date(formValues.splrDate) : '',
      billOfEntryNo: formValues.beSbNo,
      billOfEntryDate: formValues.beSbDate ? new Date(formValues.beSbDate) : '',
      btpName: formValues.btpName,
      btpAddress: formValues.btpAddress,
      btpGST: formValues.btpGST,
      quotation: {
        overheads: formValues.overheads,
        cbm: formValues.chWtCbm,
        clientGSTNumber: formValues.gstNumber
      },
      inquiry: {
        form: {
          numberOfPackages: formValues.noOfPackage,
          portOfLoading: formValues.originCountry,
          portOfDischarge: formValues.destCountry,
          commodity: formValues.commodity
        }
      }
    };

    let otherStateCode = false;
    console.log({ stateCode: updatedData.stateCode })
    if (updatedData.stateCode && parseFloat(updatedData.stateCode) !== 27) {
        otherStateCode = true;
    };


    let totalAmountValue = 0;
    let taxableAmountValue = 0;
    let totalCgst = 0;
    let totalSgst = 0;
    let totalIgst = 0;
    let grandTotalValue = 0;

    updatedData.quotation.overheads.forEach((overhead1, index) => {
        const totalAmount = (Number(overhead1.rate) * Number(overhead1.exRate) * Number(overhead1.qty));
        const taxableValue = totalAmount;
        const taxRate = Number(overhead1.taxRate);
        let igst = '';
        let cgst = '';
        let sgst = '';
        if (otherStateCode) {
            igst = (taxableValue * taxRate) / 100;
        } else {
            cgst = ((taxRate / 2) * taxableValue) / 100;
            sgst = ((taxRate / 2) * taxableValue) / 100;
        };

        const taxableValueOnTotalAmount = overhead1.taxRate ? ((taxableValue * taxRate) / 100) : 0;

        const grandTotalRow = totalAmount + taxableValueOnTotalAmount;


        totalAmountValue += totalAmount;
        taxableAmountValue += taxableValueOnTotalAmount;
        totalCgst += overhead1.taxRate ? Number(cgst) : 0;
        totalSgst += overhead1.taxRate ? Number(sgst) : 0;
        totalIgst += overhead1.taxRate ? Number(igst) : 0;
        grandTotalValue += grandTotalRow;
        // console.log("taxableAmountValue",taxableAmountValue)

    });


    const roundOffAmount = grandTotalValue - Math.round(grandTotalValue);
    const totalValueAfterRoundOff = Math.round(grandTotalValue);
    const grossTotal = totalValueAfterRoundOff;
    // console.log("grossTotal", grossTotal)

  
    try {
      const response = await axios.put(`${endpoints.invoice.sales.update}/${isEditID}`, {updatedData, grossTotal, taxableAmountValue});
  
      if (response.data.status) {
        enqueueSnackbar('Invoice updated successfully!', { variant: 'success' });
        navigate('/dashboard/sales/custom-invoice/view', { state: response.data.data });
      }
    } catch (error) {
      console.log("error response" , error) ;
      enqueueSnackbar(error.response?.data?.message || 'Something went wrong!', { variant: 'error' });
    }
  };

  const handleExistingOverheadChange = (ovhd, index) => {
    setEditOverHeadIndex(index);
    setEditOverHead((prev) => ({
      ...prev,
      name: ovhd.name,
      rate: ovhd.rate,
      exRate: ovhd.exRate,
      taxRate: ovhd.taxRate,
      qty: ovhd.qty,
      hsnCode: ovhd.hsnCode,
    }));
  };

  const overheadColumns = [
    {
      name: 'S. N',
      selector: (row, index) => index + 1,
    },
    {
      name: 'PARTICULAR NAME',
      selector: (row, index) => row.name,
      width: '20%'
    },
    {
      name: 'RATE',
      selector: (row, index) => (editOverheadIndex === index ? editOverhead.rate : row.rate),
      cell: (row, index) => (
        <div>
          {editOverheadIndex === index ? (
            <TextField
              size='small'
              type='number'
              value={editOverhead.rate}
              onChange={(e) => setEditOverHead((prev) => ({ ...prev, rate: e.target.value }))}
            />
          ) : (
            row.rate
          )}
        </div>
      ),
    },
    {
      name: 'EX RATE',
      selector: (row, index) => (editOverheadIndex === index ? editOverhead.exRate : row.exRate),
      cell: (row, index) => (
        <div>
          {editOverheadIndex === index ? (
            <TextField
              size='small'
              type='number'
              value={editOverhead.exRate}
              onChange={(e) => setEditOverHead((prev) => ({ ...prev, exRate: e.target.value }))}
            />
          ) : (
            row.exRate
          )}
        </div>
      ),
    },
    {
      name: 'HSN CODE',
      selector: (row, index) => (editOverheadIndex === index ? editOverhead.hsnCode : row.hsnCode),
      cell: (row, index) => (
        <div>
          {editOverheadIndex === index ? (
            <TextField
              size='small'
              type='number'
              value={editOverhead.hsnCode}
              onChange={(e) => setEditOverHead((prev) => ({ ...prev, hsnCode: e.target.value }))}
            />
          ) : (
            row.hsnCode
          )}
        </div>
      ),
    },
    {
      name: 'TAX RATE',
      selector: (row, index) => (editOverheadIndex === index ? editOverhead.taxRate : row.taxRate),
      cell: (row, index) => (
        <div>
          {editOverheadIndex === index ? (
            <TextField
              size='small'
              type='number'
              value={editOverhead.taxRate}
              onBlur={() => {
                if (editOverhead.taxRate && parseFloat(editOverhead.taxRate) > 100) {
                  enqueueSnackbar('Tax Rate cannot be greater than 100%', { variant: 'error' });
                  setOverHead((prev) => ({ ...prev, taxRate: '' }));

                };
              }}
              onChange={(e) => setEditOverHead((prev) => ({ ...prev, taxRate: e.target.value }))}
            />
          ) : (
            row.taxRate
          )}
        </div>
      ),
    },
    {
      name: 'QTY',
      selector: (row, index) => (editOverheadIndex === index ? editOverhead.qty : row.qty),
      cell: (row, index) => (
        <div>
          {editOverheadIndex === index ? (
            <TextField
              size='small'
              type='number'
              value={editOverhead.qty}
              onChange={(e) => setEditOverHead((prev) => ({ ...prev, qty: e.target.value }))}
            />
          ) : (
            row.qty
          )}
        </div>
      ),
    },
    {
      name: 'Action',
      cell: (row, index) => (
        <>
          {editOverheadIndex === index ? (
            <>
              <IconButton
                onClick={() => {
                  if (!editOverhead.name || !editOverhead.rate || !editOverhead.exRate || !editOverhead.qty || !editOverhead.hsnCode) {
                    enqueueSnackbar('Please fill all the fields!!', { variant: 'error' })
                    return;
                  };

                  // Check if the values are greater than 0
                  if (
                    editOverhead.rate <= 0 ||
                    editOverhead.exRate <= 0 ||
                    editOverhead.qty <= 0
                  ) {
                    enqueueSnackbar('Please enter values greater than 0 for Rate, Ex. Rate, and Quantity!', { variant: 'error' });
                    return;
                  }

                  if (editOverhead.taxRate && parseFloat(editOverhead.taxRate) > 100) {
                    enqueueSnackbar('Tax Rate cannot be greater than 100%', { variant: 'error' });
                    return;
                  }

                  const existingQuote = { ...formValues };
                  if (!editOverhead.taxRate) editOverhead.taxRate = 0;
                  const newOverhead = {
                    ...editOverhead,
                    totalAmount: editOverhead.rate * editOverhead.exRate * editOverhead.qty,
                  };
                  existingQuote.overheads[editOverheadIndex] = newOverhead;
                  setFormValues(existingQuote);
                  setEditOverHeadIndex(null);
                }} color='success'>
                <SaveIcon color='success' />
              </IconButton>
              <IconButton onClick={() => setEditOverHeadIndex(null)} color='error'>
                <CancelIcon color='error' />
              </IconButton>
            </>
          ) : (
            <>

              <IconButton onClick={() => handleExistingOverheadChange(row, index)}>
                <EditIcon color='success' />
              </IconButton>
              <IconButton
                onClick={() => {
                  const newOverheads = formValues.overheads.filter((_, i) => i !== index);
                  setFormValues((prev) => ({ ...prev, overheads: newOverheads }));
                }}
              >
                <DeleteIcon color='error' />
              </IconButton>
            </>
          )}

        </>
      ),
    },
  ];

  console.log(formValues)
  return (
    <>
      <Helmet>
        <title>SALES : ADD</title>
      </Helmet>

      <Container>

      <Typography variant="h4" gutterBottom sx={{ mb: 2 }}>
        {isEditMode ? 'EDIT SALES INVOICE FORM' : 'CREATE SALES INVOICE FORM'}
      </Typography>
        <Grid container spacing={3}>

          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="CONSIGNEE NAME"
              name="consigneeName"
              value={formValues.consigneeName}
              onChange={handleChange}
              InputLabelProps={{
                style: { textTransform: 'uppercase' },
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="CONSIGNEE ADDRESS"
              name="consigneeAddress"
              value={formValues.consigneeAddress}
              onChange={handleChange}
              InputLabelProps={{
                style: { textTransform: 'uppercase' },
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="SHIPPER NAME"
              name="shipperName"
              value={formValues.shipperName}
              onChange={handleChange}
              InputLabelProps={{
                style: { textTransform: 'uppercase' },
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="SHIPPER ADDRESS"
              name="shipperAddress"
              value={formValues.shipperAddress}
              onChange={handleChange}
              InputLabelProps={{
                style: { textTransform: 'uppercase' },
              }}
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="DESCRIPTION"
              name="description"
              value={formValues.description}
              onChange={handleChange}
              InputLabelProps={{
                style: { textTransform: 'uppercase' },
              }}
            />
          </Grid>

          <Grid item xs={6} >
            <FormControl fullWidth required>
              <InputLabel id="gst-select-label">SELECT GST NUMBER</InputLabel>
              <Select
                labelId="gst-select-label"
                id="gst-select"
                value={formValues.meridianGST}
                label="SELECT GST NUMBER"
                name='gstNumber'
                onChange={(event) => setFormValues((prev) => ({ ...prev, meridianGST: event.target.value }))}
              >
                <MenuItem value="27ABRFM5746K1ZH">{"Meridian Logistics Solutions".toUpperCase()}</MenuItem>
                <MenuItem value="27AFBPV5577K1ZQ">{"Meridian Cargo Services".toUpperCase()}</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6}>
            {/* <LocalizationProvider dateAdapter={AdapterDayjs} >
              <DatePicker
                label="INVOICE DATE"
                value={formValues.billDate}
                onChange={(date) => setFormValues((prev) => ({ ...prev, billDate: date }))}
                format="DD/MM/YYYY"
                name="billDate"
                slotProps={{ textField: { fullWidth: true, required: true } }}
              />
            </LocalizationProvider> */}
            <LocalizationProvider dateAdapter={AdapterDayjs}>
          <DatePicker
            label="INVOICE DATE"
            value={formValues.billDate ? dayjs(formValues.billDate) : null}
            // onChange={(date) => setFormValues((prev) => ({ ...prev, billDate: date ? date.toISOString() : null }))}
            onChange={(date) => setFormValues((prev) => ({ ...prev, billDate: date && date.isValid() ? date.toISOString() : null }))}
            format="DD/MM/YYYY"
            name="billDate"
            slotProps={{ textField: { fullWidth: true, required: true } }}
          />
        </LocalizationProvider>
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="CLIENT GST NUMBER"
              name="gstNumber"
              value={formValues.gstNumber}
              onChange={handleChange}
              InputLabelProps={{
                style: { textTransform: 'uppercase' },
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              select
              // required
              fullWidth
              label="STATE CODE"
              name="stateCode"
              value={formValues.stateCode}
              onChange={handleChange}
              InputLabelProps={{
                style: { textTransform: 'uppercase' },
              }}
            >
              {allStates.map((option, index) => (
                <MenuItem key={index} value={option.code}>
                  {`${option.name} - ${option.code}`}
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          {/* Particulars */}

          <Grid item xs={12}>
            <Typography variant="h6" gutterBottom>
              BILL TO PART
            </Typography>
            </Grid>

            <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="BILL TO PARTY NAME"
              name="btpName"
              value={formValues.btpName}
              onChange={handleChange}
              InputLabelProps={{
                style: { textTransform: 'uppercase' },
              }}
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="BILL TO PARTY ADDRESS"
              name="btpAddress"
              value={formValues.btpAddress}
              onChange={handleChange}
              InputLabelProps={{
                style: { textTransform: 'uppercase' },
              }}
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="BILL TO PARTY GST"
              name="btpGST"
              value={formValues.btpGST}
              onChange={handleChange}
              InputLabelProps={{
                style: { textTransform: 'uppercase' },
              }}
            />
          </Grid>
          

          <Grid item xs={12}>
            <Typography variant="h6" gutterBottom>
              PARTICULARS
            </Typography>

          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              required
              fullWidth
              label="PARTICULAR NAME"
              name="particularName"
              value={overhead.name}
              onChange={(e) => {
                setOverHead((prev) => ({ ...prev, name: e.target.value.toUpperCase() }));
              }}
              InputLabelProps={{
                style: { textTransform: 'uppercase' },
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              required
              fullWidth
              type='number'
              label="HSN CODE"
              name="hsnCode"
              value={overhead.hsnCode}
              onChange={(e) => {
                setOverHead((prev) => ({ ...prev, hsnCode: e.target.value.toUpperCase() }));
              }}
              InputLabelProps={{
                style: { textTransform: 'uppercase' },
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              required
              fullWidth
              type="number"
              label="QTY"
              name="qty"
              value={overhead.qty}
              onChange={(e) => {
                setOverHead((prev) => ({ ...prev, qty: e.target.value.toUpperCase() }));
              }}
              InputLabelProps={{
                style: { textTransform: 'uppercase' },
              }}
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              required
              fullWidth
              type="number"
              label="RATE"
              name="rate"
              value={overhead.rate}
              onChange={(e) => {
                setOverHead((prev) => ({ ...prev, rate: e.target.value.toUpperCase() }));
              }}
              InputLabelProps={{
                style: { textTransform: 'uppercase' },
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              required
              fullWidth
              type="number"
              label="EX. RATE"
              value={overhead.exRate}
              onChange={(e) => {
                setOverHead((prev) => ({ ...prev, exRate: e.target.value.toUpperCase() }));
              }}
              InputLabelProps={{
                style: { textTransform: 'uppercase' },
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              required
              fullWidth
              type="number"
              label="TAX RATE IN PERCENTAGE"
              name="taxRate"
              value={overhead.taxRate}
              onChange={(e) => {
                setOverHead((prev) => ({ ...prev, taxRate: e.target.value.toUpperCase() }));
              }}
              onBlur={() => {
                if (parseFloat(overhead.taxRate) > 100) {
                  enqueueSnackbar('Tax Rate cannot be greater than 100%', { variant: 'error' });
                  setOverHead((prev) => ({ ...prev, taxRate: '' }));

                };
              }}
              InputLabelProps={{
                style: { textTransform: 'uppercase' },
              }}
            />
          </Grid>

          <Grid item xs={12} display='flex' justifyContent='flex-end'>
            <Button
              disabled={!overhead.name || !overhead.rate || !overhead.exRate || !overhead.qty || !overhead.hsnCode}
              variant='contained' color='primary' startIcon={<AddIcon />} onClick={
                () => {
                  if (overhead.name === '' || overhead.rate === null || overhead.exRate === null || overhead.qty === null) {
                    enqueueSnackbar('Please fill all the fields!!', { variant: 'error' })
                    return;
                  };
                  // Check if the values are greater than 0
                  if (
                    overhead.rate <= 0 ||
                    overhead.exRate <= 0 ||
                    overhead.qty <= 0
                  ) {
                    enqueueSnackbar('Please enter values greater than 0 for Rate, Ex. Rate, and Quantity!', { variant: 'error' });
                    return;
                  }

                  if (!overhead.taxRate) overhead.taxRate = 0;
                  // Calculate totalAmount and create a new overhead object
                  const newOverhead = {
                    ...overhead,
                    totalAmount: overhead.rate * overhead.exRate * overhead.qty,
                  };
                  setFormValues((prev) => ({ ...prev, overheads: [...prev.overheads, newOverhead] }));
                  setOverHead({
                    name: '',
                    rate: '',
                    exRate: '',
                    qty: '',
                    hsnCode: '',
                    taxRate: '',
                  });
                }
              }>ADD CUSTOM OVERHEAD</Button>
          </Grid>



          <Grid item xs={12} sx={{ p: 2 }}>
            <DataTable
              columns={overheadColumns}
              data={formValues.overheads}
            />
          </Grid>


          <Grid item xs={12}>
            <Typography variant="h6" gutterBottom>
              OTHER DETAILS
            </Typography>
          </Grid>

          {/* Less Advance */}


          {/* Manual Add Fields */}
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="JOB NO."
              name="jobNo"
              // type='text'
              value={formValues.jobNo}
              onChange={handleChange}
              InputLabelProps={{
                style: { textTransform: 'uppercase' },
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            {/* <LocalizationProvider dateAdapter={AdapterDayjs} >
              <DatePicker
                label="JOB DATE"
                value={formValues.jobDate}
                onChange={(date) => setFormValues((prev) => ({ ...prev, jobDate: date }))}
                format="DD/MM/YYYY"
                name="jobDate"
                slotProps={{ textField: { fullWidth: true } }}
              />
            </LocalizationProvider> */}
            <LocalizationProvider dateAdapter={AdapterDayjs}>
          <DatePicker
            label="JOB DATE"
            value={formValues.jobDate ? dayjs(formValues.jobDate) : null}
            // onChange={(date) => setFormValues((prev) => ({ ...prev, jobDate: date ? date.toISOString() : null }))}
            onChange={(date) => setFormValues((prev) => ({ ...prev, jobDate: date && date.isValid() ? date.toISOString() : null }))}
            format="DD/MM/YYYY"
            name="jobDate"
            slotProps={{ textField: { fullWidth: true } }}
          />
        </LocalizationProvider>
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="MBL NO."
              name="mblMawbNo"
              value={formValues.mblMawbNo}
              onChange={handleChange}
              InputLabelProps={{
                style: { textTransform: 'uppercase' },
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            {/* <LocalizationProvider dateAdapter={AdapterDayjs} >
              <DatePicker
                label="MBL DATE"
                value={formValues.mblMawbDate}
                onChange={(date) => setFormValues((prev) => ({ ...prev, mblMawbDate: date }))}
                format="DD/MM/YYYY"
                name="mblMawbDate"
                slotProps={{ textField: { fullWidth: true } }}
              />
            </LocalizationProvider> */}
            <LocalizationProvider dateAdapter={AdapterDayjs}>
          <DatePicker
            label="MBL DATE"
            value={formValues.mblMawbDate ? dayjs(formValues.mblMawbDate) : null}
            // onChange={(date) => setFormValues((prev) => ({ ...prev, mblMawbDate: date ? date.toISOString() : null }))}
             onChange={(date) => setFormValues((prev) => ({ ...prev, mblMawbDate: date && date.isValid() ? date.toISOString() : null}))}
            format="DD/MM/YYYY"
            name="mblMawbDate"
            slotProps={{ textField: { fullWidth: true } }}
          />
        </LocalizationProvider>
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="HBL NO."
              name="hblHawbNo"
              value={formValues.hblHawbNo}
              onChange={handleChange}
              InputLabelProps={{
                style: { textTransform: 'uppercase' },
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            {/* <LocalizationProvider dateAdapter={AdapterDayjs} >
              <DatePicker
                label="HBL DATE"
                value={formValues.hblHawbDate}
                onChange={(date) => setFormValues((prev) => ({ ...prev, hblHawbDate: date }))}
                format="DD/MM/YYYY"
                name="hblHawbDate"
                slotProps={{ textField: { fullWidth: true } }}
              />
            </LocalizationProvider> */}
            <LocalizationProvider dateAdapter={AdapterDayjs}>
          <DatePicker
            label="HBL DATE"
            value={formValues.hblHawbDate ? dayjs(formValues.hblHawbDate) : null}
            // onChange={(date) => setFormValues((prev) => ({ ...prev, hblHawbDate: date ? date.toISOString() : null }))}
            onChange={(date) => setFormValues((prev) => ({ ...prev, hblHawbDate: date && date.isValid() ? date.toISOString() : null,}))}
            format="DD/MM/YYYY"
            name="hblHawbDate"
            slotProps={{ textField: { fullWidth: true } }}
          />
        </LocalizationProvider>
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="BE/SB NO."
              name="beSbNo"
              value={formValues.beSbNo}
              onChange={handleChange}
              InputLabelProps={{
                style: { textTransform: 'uppercase' },
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            {/* <LocalizationProvider dateAdapter={AdapterDayjs} >
              <DatePicker
                label="BE DATE"
                value={formValues.beSbDate}
                onChange={(date) => setFormValues((prev) => ({ ...prev, beSbDate: date }))}
                format="DD/MM/YYYY"
                name="beSbDate"
                slotProps={{ textField: { fullWidth: true } }}
              />
            </LocalizationProvider> */}
            <LocalizationProvider dateAdapter={AdapterDayjs}>
          <DatePicker
            label="BE DATE"
            value={formValues.beSbDate ? dayjs(formValues.beSbDate) : null}
            // onChange={(date) => setFormValues((prev) => ({ ...prev, beSbDate: date ? date.toISOString() : null }))}
             onChange={(date) => setFormValues((prev) => ({ ...prev, beSbDate: date && date.isValid() ? date.toISOString() : null }))}
            format="DD/MM/YYYY"
            name="beSbDate"
            slotProps={{ textField: { fullWidth: true } }}
          />
        </LocalizationProvider>
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="SPLR NO."
              name="splrNo"
              value={formValues.splrNo}
              onChange={handleChange}
              InputLabelProps={{
                style: { textTransform: 'uppercase' },
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            {/* <LocalizationProvider dateAdapter={AdapterDayjs} >
              <DatePicker
                label="SPLR DATE"
                value={formValues.splrDate}
                onChange={(date) => setFormValues((prev) => ({ ...prev, splrDate: date }))}
                format="DD/MM/YYYY"
                name="splrDate"
                slotProps={{ textField: { fullWidth: true } }}
              />
            </LocalizationProvider> */}
            <LocalizationProvider dateAdapter={AdapterDayjs}>
          <DatePicker
            label="SPLR DATE"
            value={formValues.splrDate ? dayjs(formValues.splrDate) : null}
            // onChange={(date) => setFormValues((prev) => ({ ...prev, splrDate: date ? date.toISOString() : null }))}
            onChange={(date) => setFormValues((prev) => ({ ...prev, splrDate: date && date.isValid() ? date.toISOString() : null }))}
            format="DD/MM/YYYY"
            name="splrDate"
            slotProps={{ textField: { fullWidth: true } }}
          />
        </LocalizationProvider>
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="NO OF PACKAGE"
              name="noOfPackage"
              type='number'
              value={formValues.noOfPackage}
              onChange={handleChange}
              InputLabelProps={{
                style: { textTransform: 'uppercase' },
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="CH. WT/CBM"
              name="chWtCbm"
              type='number'
              value={formValues.chWtCbm}
              onChange={handleChange}
              InputLabelProps={{
                style: { textTransform: 'uppercase' },
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="COMMODITY"
              name="commodity"
              value={formValues.commodity}
              onChange={handleChange}
              InputLabelProps={{
                style: { textTransform: 'uppercase' },
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              // select
              fullWidth
              label="ORIGIN (COUNTRY) POL"
              name="originCountry"
              value={formValues.originCountry}
              onChange={handleChange}
              InputLabelProps={{
                style: { textTransform: 'uppercase' },
              }}
            />
            {/* {allCountries.map((option, index) => (
                <MenuItem key={index} value={option.name}>
                  {option.name}
                </MenuItem>
              ))}
            </TextField> */}
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              // select
              fullWidth
              label="DEST. (COUNTRY) POD"
              name="destCountry"
              value={formValues.destCountry}
              onChange={handleChange}
              InputLabelProps={{
                style: { textTransform: 'uppercase' },
              }}
            />
            {/* {allCountries.map((option, index) => (
                <MenuItem key={index} value={option.name}>
                  {option.name}
                </MenuItem>
              ))}
            </TextField> */}
          </Grid>

          {/* <Grid xs={12} display='flex' flexDirection='row' justifyContent='flex-end' gap='10px'>
            <Button onClick={handleSubmit} disabled={
              !formValues.meridianGST ||
              !formValues.consigneeName ||
              !formValues.shipperName ||
              !formValues.billDate ||
              !formValues.stateCode ||
              !formValues.overheads.length
            } variant="contained" color="primary">
              CREATE INVOICE
            </Button>
            <Button variant="contained" color="error" onClick={() => navigate(-1)}>
              CANCEL
            </Button>
          </Grid> */}
          <Grid xs={12} display='flex' flexDirection='row' justifyContent='flex-end' gap='10px'>
  {isEditMode ? (
    <Button 
      onClick={handleUpdate} 
      disabled={
        !formValues.meridianGST ||
        !formValues.consigneeName ||
        !formValues.shipperName ||
        !formValues.billDate ||
        // !formValues.stateCode ||
        !formValues.overheads.length
      } 
      variant="contained" 
      color="primary"
    >
      UPDATE INVOICE
    </Button>
  ) : (
    <Button 
      onClick={handleSubmit} 
      disabled={
        !formValues.meridianGST ||
        !formValues.consigneeName ||
        !formValues.shipperName ||
        !formValues.billDate ||
        // !formValues.stateCode ||
        !formValues.overheads.length
      } 
      variant="contained" 
      color="primary"
    >
      CREATE INVOICE
    </Button>
  )}
  <Button variant="contained" color="error" onClick={() => navigate(-1)}>
    CANCEL
  </Button>
</Grid>

        </Grid>

      </Container>
    </>
  );
}
