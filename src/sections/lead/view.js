// @mui
import React, { useState, useEffect, useRef } from 'react';
// components
import { useSettingsContext } from 'src/components/settings';
import { useNavigate } from 'react-router-dom';
import { Button, FormControl, Typography, Box, Container, Grid, IconButton, InputLabel, MenuItem, Modal, Paper, Select, TextField, Menu, Dialog, DialogTitle, DialogContent, DialogActions, Divider, List, ListItem, ListItemText, InputAdornment, Autocomplete, Stack } from '@mui/material';
import { createFilterOptions } from '@mui/material/Autocomplete';
import AddIcon from '@mui/icons-material/Add';
import DataTable from 'react-data-table-component';
import DeleteIcon from '@mui/icons-material/Delete';
import { amountInWords, formattedDateForComp } from 'src/utils/common';
import axios, { endpoints } from 'src/utils/axios';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import Label from 'src/components/label';
import { useSnackbar } from 'src/components/snackbar';
import EditIcon from '@mui/icons-material/Edit';
import SaveIcon from '@mui/icons-material/Save';
import CancelIcon from '@mui/icons-material/Cancel';
import html2canvas from 'html2canvas';
import JsPDF from 'jspdf';
import DeleteForeverIcon from '@mui/icons-material/DeleteForever';
import { paths } from 'src/routes/paths';
import RouterLink from 'src/routes/components/router-link';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DateTimePicker, DatePicker } from '@mui/x-date-pickers';
import dayjs from 'dayjs';
import { LoadingButton } from '@mui/lab';
import { useAuthContext } from 'src/auth/hooks';
// ----------------------------------------------------------------------

const formatDateUTC = (dateValue) => dayjs(dateValue).format('DD/MM/YYYY');

const filterClientOptions = createFilterOptions({
  stringify: (option) => (typeof option === 'string' ? option : option?.name || ''),
});

const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: "85%",
  bgcolor: 'background.paper',
  borderRadius: "10px",
  boxShadow: 24,
  height: "auto",
  p: 2,
};

const styleForQuotation = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: "80%",
  bgcolor: 'background.paper',
  borderRadius: "10px",
  boxShadow: 24,
  height: "100%",
  p: 4,
};

const inquiryFormState = {
  commodity: '',
  hsCode: '',
  shipmentTerm: '',
  mode: '',
  typeOfPacking: '',
  numberOfPackages: '',
  dimensions: [
    // { qty: '', length: '', breadth: '', height: '' }
  ],
  netWeight: '',
  grossWeight: '',
  pickUpAddress: '',
  pickUpAddressCode: '',
  deliveryAddress: '',
  deliveryAddressCode: '',
  portOfLoading: '',
  portOfDischarge: '',
  rFactor: null
};

const quotationState = {
  number: '',
  clientCode: '',
  incoTerm: '',
  cargoType: '',
  pol: '',
  grossWeight: '',
  pod: '',
  cbm: '',
  overheads: [],
  deliveryAddress: '',
  stackable: '',
  carrier: '',
  cutoffDate: null,
  etd: null,
  eta: null,
  tt: '',
  tradeType: '',
  clientAddress: '',
  clientGSTNumber: '',
  clientContactNumber: '',
  clientEmail: '',
  date: null,
};

export default function LeadView() {
  const settings = useSettingsContext();
  const navigate = useNavigate();
  const componentRef = useRef();
  const { enqueueSnackbar } = useSnackbar();
  const { user } = useAuthContext();
  console.log("🚀 ~ LeadView ~ user:", user)
  // Define a state to hold the index of the dimension being edited
  const [editingIndex, setEditingIndex] = useState(null);

  // For Add Lead
  const [isQuotationScroll, setIsQuotationScroll] = useState(false);
  const [open, setOpen] = useState(false);
  const [inquiryForm, setInquiryForm] = useState(false);
  const [quotation, setQuotation] = useState(quotationState);
  const [editUser, setEditUser] = useState(false);
  const [clients, setClients] = useState([]);
  const [isAddingClientMaster, setIsAddingClientMaster] = useState(false);

  const fetchClients = async () => {
    try {
      const response = await axios.post(endpoints.client.list);
      const raw = response?.data?.data ?? response?.data ?? [];
      const list = Array.isArray(raw) ? raw : [];
      setClients(list);
    } catch (err) {
      enqueueSnackbar(err?.msg || err?.error || 'Failed to fetch clients', { variant: 'error' });
      setClients([]);
    }
  };

  const handleAddClientToMaster = async () => {
    const raw = (lead.name || '').trim();
    if (!raw) {
      enqueueSnackbar('Enter a client name first.', { variant: 'error' });
      return;
    }
    const uid = user?._id || user?.id;
    if (!uid) {
      enqueueSnackbar('Unable to read logged-in user.', { variant: 'error' });
      return;
    }
    const nameUpper = raw.toUpperCase();
    setIsAddingClientMaster(true);
    try {
      await axios.post(endpoints.client.add, { name: nameUpper, createdBy: uid });
      enqueueSnackbar('Client added to master.', { variant: 'success' });
      await fetchClients();
      setLead((p) => ({ ...p, name: nameUpper }));
    } catch (err) {
      enqueueSnackbar(err?.msg || err?.error || 'Failed to add client', { variant: 'error' });
    } finally {
      setIsAddingClientMaster(false);
    }
  };

  const handleOpen = () => {
    setOpen(true);
    setEditUser(false);
    fetchClients();
  };
  const handleClose = () => setOpen(false);

  const [isLeadLoading, setIsLeadLoading] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [leads, setLeads] = useState([]);
  const [overhead, setOverHead] = useState({
    name: '',
    rate: null,
    gst: null,
    exRate: null,
    qty: null,
    totalAmount: 0
  });


  const [editOverhead, setEditOverHead] = useState({
    name: '',
    rate: null,
    exRate: null,
    qty: null,
    gst: null,
    totalAmount: 0,
  });

  const [editOverheadIndex, setEditOverHeadIndex] = useState(null);

  const [dimension, setDimension] = useState({
    length: '',
    breadth: '',
    height: '',
    qty: '',
    grossWeight: '',
    netWeight: '',
  });

  const [editDimension, setEditDimension] = useState({
    length: '',
    breadth: '',
    height: '',
    qty: '',
    grossWeight: '',
    netWeight: '',
  });

  // Quotation 
  const [quotationModal, setQuotationModal] = useState(false);


  const [lead, setLead] = useState({
    id: '',
    name: '',
    meetingScheduleDate: null,
    inquiry: {
      number: '',
      source: '',
      place: '',
      date: null,
      form: inquiryFormState
    },
    quotation: {},
    status: ''
  });



  // For Delete Customer
  const [openDialog, setOpenDialog] = useState(false);

  // For Actions Dropdown
  const [anchorEl, setAnchorEl] = useState(null);
  const openMenu = Boolean(anchorEl);

  // Temporary State
  const [tempData, setTempData] = useState({});


  // Quotation
  const [showQuotation, setShowQuotation] = useState(false);

  // ADD Existing overhead
  const [anchorElForOverhead, setAnchorElForOverhead] = useState(null);
  const openForOverhead = Boolean(anchorElForOverhead);

  const handleInputChange = (field, value) => {
    setLead((prev) => ({
      ...prev,
      inquiry: {
        ...prev.inquiry,
        form: {
          ...prev.inquiry.form,
          [field]: value,
        },
      },
    }));
  };


  const handleDimensionChange = (field, value) => {
    setDimension((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleEditDimensionChange = (field, value) => {
    setEditDimension((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleExistingOverheadChange = (ovhd, index) => {
    setEditOverHeadIndex(index);
    setEditOverHead((prev) => ({
      ...prev,
      name: ovhd.name,
      rate: ovhd.rate,
      exRate: ovhd.exRate,
      gst: ovhd.gst,
      qty: ovhd.qty,
    }));
  };

  const handleExportToPDF = async () => {
    try {
      const quotationElement = document.getElementById('quotation'); // Get the quotation div element

      // Use html2canvas to create a canvas from the invoice content
      const canvas = await html2canvas(quotationElement);

      // Get the canvas data as a URL and add it to the PDF
      const imgData = canvas.toDataURL('image/png');

      const doc = new JsPDF('p', 'mm', 'a4');

      const width = doc.internal.pageSize.getWidth();
      const height = doc.internal.pageSize.getHeight();

      doc.addImage(imgData, 'PNG', 0, 0, width, height);

      // Download the PDF
      doc.save('quotation.pdf');

    } catch (error) {
      console.error('Error exporting to PDF:', error);
    }
  };

  const overheadColumns = [
    {
      name: '#',
      selector: (row, index) => index + 1,
    },
    {
      name: 'OVERHEAD',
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
      name: 'EX. RATE',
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
    // {
    //   name: 'GST',
    //   selector: (row, index) => (editOverheadIndex === index ? editOverhead.gst : row.gst),
    //   cell: (row, index) => (
    //     <div>
    //       {editOverheadIndex === index ? (
    //         <TextField
    //           size='small'
    //           type='number'
    //           value={editOverhead.gst}
    //           onChange={(e) => setEditOverHead((prev) => ({ ...prev, gst: e.target.value }))}
    //         />
    //       ) : (
    //         row.gst
    //       )}
    //     </div>
    //   ),
    // },
    {
      name: 'QUANTITY',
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
      name: 'TOTAL AMOUNT',
      selector: (row, index) => row.totalAmount.toFixed(2),
    },
    {
      name: 'ACTIONS',
      cell: (row, index) => (
        <>
          {editOverheadIndex === index ? (
            <>
              <IconButton
                onClick={() => {
                  if (editOverhead.name === '' || editOverhead.rate === null || editOverhead.exRate === null || editOverhead.qty === null) {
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

                  const existingQuote = { ...quotation };
                  const newOverhead = {
                    ...editOverhead,
                    totalAmount: editOverhead.rate * editOverhead.exRate * editOverhead.qty,
                  };
                  existingQuote.overheads[editOverheadIndex] = newOverhead;
                  setQuotation(existingQuote);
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
                  const newOverheads = quotation.overheads.filter((_, i) => i !== index);
                  setQuotation((prev) => ({ ...prev, overheads: newOverheads }));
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


  const fetchData = async () => {
    try {

      const response = await axios.post(endpoints.lead.list);
      if (response) {
        setIsLeadLoading(false);
        const mpdifiedData = response.data.data.map((data, index) => ({ ...data, index: index + 1 }))
        setLeads(mpdifiedData);
      }
    } catch (err) {
      enqueueSnackbar('Failed to fetch leads!', { variant: 'error' });
      setIsLeadLoading(false);
    }
  };


  const [termsModal, setTermsModal] = useState(false);
  const [terms, setTerms] = useState([]);
  const [newTerm, setNewTerm] = useState('');

  const [existingTermsModal, setExistingTermsModal] = useState(false);
  const [existingTerms, setExistingTerms] = useState([]); // Sample existing terms

  const addTerm = () => {
    if (newTerm.trim() !== '') {
      // Check if the term already exists in the list
      if (!terms.includes(newTerm.trim())) {
        setTerms([...terms, newTerm.trim()]);
      } else {
        // If the term already exists, display a message or handle it as desired
        enqueueSnackbar('Term already exists', { variant: 'error' });
        // Optionally, you can set an error state here or show a snackbar/message
      }
      setNewTerm(''); // Clear input after adding
    }
  };

  const addExistingTerm = (term) => {
    // Check if the term already exists in the list
    if (!terms.includes(term.trim())) {
      setTerms([...terms, term.trim()]);
      setNewTerm(''); // Clear input after adding
      setExistingTermsModal(false);
    } else {
      // If the term already exists, display a message or handle it as desired
      enqueueSnackbar('Term already exists', { variant: 'error' });
      // Optionally, you can set an error state here or show a snackbar/message
    }
    // Close the modal after adding the term
  };

  const removeTerm = (index) => {
    const updatedTerms = [...terms];
    updatedTerms.splice(index, 1);
    setTerms(updatedTerms);
  };

  const fetchTerms = async () => {

    try {
      const response = await axios.post(endpoints.terms.list);
      if (response) {
        setExistingTerms(response.data.data.map((term) => term.name));
      }
    } catch (err) {
      enqueueSnackbar('Failed to fetch jobcards!', { variant: 'error' });
    }
  };



  const [quotationView, setQuotationView] = useState({
    name: '',
    clientCode: '',
    quotationNo: '',
    date: '',
    commodity: '',
    noOfPackages: '',
    netWeight: '',
    grossWeight: '',
    cbm: '',
    stackable: '',
    incoTerm: '',
    mode: '',
    pickUpAddress: '',
    pol: '',
    pod: '',
    deliveryAddress: '',
    tradeType: '',
    carrier: '',
    cutOffDate: '',
    etd: '',
    eta: '',
    tt: '',
    overheads: [],
    subtotalAmount: '',
    gstAmount: '',
    totalAmount: '',
    termsAndConditions: []
  });

  useEffect(() => {
    setIsLeadLoading(true);
    fetchData();
    fetchTerms();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAddLead = async () => {

    setIsLoading(true);
    if (!lead.status) {
      enqueueSnackbar('Please select status!', { variant: 'error' });
      setIsLoading(false);
      return;
    };
    axios.post(endpoints.lead.add, { ...lead, terms })
      .then((res) => {
        enqueueSnackbar('Lead created successfully!', { variant: 'success' });
        fetchData();
        handleCancelAllStates();
        fetchTerms();
        setOpen(false);
        setIsLoading(false);
      }).catch((err) => {
        setIsLoading(false);
        enqueueSnackbar(err.error || err.msg, { variant: 'error' });
      })
  };


  const handleCancelAllStates = () => {
    setOverHead({
      name: '',
      rate: null,
      exRate: null,
      qty: null,
      totalAmount: 0
    });
    setLead({
      name: '',
      meetingScheduleDate: null,
      inquiry: {
        source: '',
        place: '',
        date: null,
        form: inquiryFormState
      },
      quotation: {},
      status: ''
    });
    setQuotation(quotationState);
    setTerms([]);
  };


  const handleViewQuotation = () => {
    setAnchorEl(null);

    const newOverheads = tempData.quotation.overheads.map(obj => {
      const gstAmount = obj.rate * obj.exRate * obj.qty * obj.gst / 100;
      const subtotalAmount = obj.rate * obj.exRate * obj.qty;
      const totalAmount = gstAmount + subtotalAmount;
      return {
        name: obj.name,
        rate: obj.rate,
        exRate: obj.exRate,
        qty: obj.qty,
        gst: obj.gst,
        subtotalAmount: subtotalAmount.toFixed(2),
        gstAmount: gstAmount.toFixed(2),
        totalAmount: totalAmount.toFixed(2)
      };
    });

    const subtotalAmount = newOverheads.reduce((sum, obj) => sum + parseFloat(obj.subtotalAmount), 0);
    const gstAmount = newOverheads.reduce((sum, obj) => sum + parseFloat(obj.gstAmount), 0);
    const totalAmount = newOverheads.reduce((sum, obj) => sum + parseFloat(obj.totalAmount), 0);
    setQuotationView((prev) => ({
      ...prev,
      name: tempData.name,
      clientCode: tempData.quotation.clientCode,
      quotationNo: tempData.quotation.number,
      date: tempData.quotation.date,
      commodity: tempData.inquiry.form.commodity,
      noOfPackages: tempData.inquiry.form.numberOfPackages,
      netWeight: tempData.inquiry.form.netWeight,
      grossWeight: tempData.quotation.grossWeight,
      cbm: tempData.quotation.cbm,
      stackable: tempData.quotation.stackable,
      incoTerm: tempData.quotation.incoTerm,
      mode: tempData.quotation.tradeType,
      pickUpAddress: tempData.inquiry.form.pickUpAddress,
      pol: tempData.quotation.pol,
      pod: tempData.quotation.pod,
      deliveryAddress: tempData.quotation.deliveryAddress,
      tradeType: tempData.quotation.tradeType,
      carrier: tempData.quotation.carrier,
      cutOffDate: tempData.quotation.cutoffDate,
      etd: tempData.quotation.etd,
      eta: tempData.quotation.eta,
      tt: tempData.quotation.tt,
      overheads: newOverheads,
      subtotalAmount: subtotalAmount?.toFixed(2),
      gstAmount: gstAmount?.toFixed(2),
      totalAmount: subtotalAmount?.toFixed(2),
      termsAndConditions: tempData.terms,
      clientAddress: tempData.quotation.clientAddress,
      clientEmail: tempData.quotation.clientEmail,
      clientGSTNumber: tempData.quotation.clientGSTNumber,
      clientContactNumber: tempData.quotation.clientContactNumber,

    }));

    setShowQuotation(true);
  };

  const overheadQuotationViewColumn = [
    {
      name: 'SR. NO.',
      selector: (row, index) => index + 1,
      center: 'true'
    },
    {
      name: 'DESCRIPTION',
      selector: (row, index) => row.name.toUpperCase(),
    },
    {
      name: 'QTY',
      selector: (row, index) => row.qty,
      center: 'true'
    },
    {
      name: 'RATE',
      selector: (row, index) => row.rate,
      center: 'true'
    },
    {
      name: 'EX. RATE',
      selector: (row, index) => row.exRate,
      center: 'true'
    },
    {
      name: 'NET TOTAL',
      selector: (row, index) => row.subtotalAmount,
      center: 'true',
    },
    // {
    //   name: 'GST ( % )',
    //   selector: (row, index) => `${row.gst}%`,
    //   center: 'true'
    // },
    // {
    //   name: 'Amount With GST',
    //   selector: (row, index) => row.totalAmount,
    //   center: 'true',
    // },
  ];
  // const handleExportToPDF = async () => {
  //   setAnchorEl(null);
  //   const invoice = document.getElementById("quotation");

  //   // Use html2canvas to create a canvas from the invoice content
  //   const canvas = await html2canvas(invoice);

  //   // Get the canvas data as a URL and add it to the PDF
  //   const imgData = canvas.toDataURL("image/png");

  //   const doc = new JsPDF('p', 'mm', 'a4');
  //   doc.addImage(imgData, "PNG", 0, 0);

  //   // Download the PDF
  //   doc.save("quotation.pdf");
  // };

  const leadColumns = [
    {
      name: '#',
      selector: (row, index) => row.index,
      sortable: true,
      width: '5%',
    },
    {
      name: 'CLIENT NAME',
      selector: (row) => row.name.toUpperCase(),
      sortable: true,
      width: '35%'
    },
    {
      name: 'STATUS',
      selector: (row) => {
        if (!row.quotation || row.quotation.overheads.length === 0) {
          return 'QUOTATION PENDING';
        };
        return row.status;
      },
      cell: (row) => {
        let color;
        if (!row.quotation || row.quotation.overheads.length === 0) {
          row.status = 'QUOTATION PENDING';
        };
        if (row.status === 'PENDING') {
          color = 'info';
        } else if (row.status === 'CONFIRMED') {
          color = 'success';
        } else {
          color = 'error';
        }

        return (
          <Label color={color} variant="filled">
            {row.status}
          </Label>
        );
      },
      sortable: true,
      width: 'auto',
    },
    {
      name: 'CREATED ON',
      selector: (row) => formatDateUTC(row.createdAt),
      sortable: true,
    },
    {
      name: 'ACTIONS',
      width: '30%',
      center: true,
      cell: (row) => (
        <>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>


            <Button
              onClick={(event) => {
                setAnchorEl(event.currentTarget);
                setTempData(row);
              }}
              color="info"
              variant="outlined"
              endIcon={<ArrowDropDownIcon />}
            >
              ACTION
            </Button>
            <Button color="info" variant="outlined" startIcon={<AddIcon />} disabled={

              !row.quotation ||
              row?.quotation?.overheads.length < 1 ||
              !row.inquiry ||
              row?.inquiry?.form?.numberOfPackages === null ||
              row?.inquiry?.form?.numberOfPackages <= 0 ||
              row.status !== 'CONFIRMED' ||
              user?.roleId?.name === 'MARKETING'
            }
              onClick={() => handleRedirectionToJCPage(row)}>
              JOB CARD
            </Button>
          </div>
          <Menu
            id="basic-menu"
            anchorEl={anchorEl}
            open={openMenu}
            onClose={() => {
              setAnchorEl(null);
              setTempData({});
            }}
            MenuListProps={{
              'aria-labelledby': 'basic-button',
            }}
          >
            <MenuItem onClick={() => handleEditDetails()}>EDIT DETAILS</MenuItem>
            <MenuItem onClick={() => handleViewQuotation()}>VIEW QUOTATION</MenuItem>
            <MenuItem onClick={() => handleDeleteDetails()}>REMOVE</MenuItem>
          </Menu>
        </>
      ),
    },
  ];

  //  use effects to
  useEffect(() => {
    if (lead.inquiry.form.dimensions.length > 0) {
      const netWeight = lead.inquiry.form.dimensions.reduce((acc, sum) => {
        const net = parseFloat(sum.netWeight) * parseFloat(sum.qty);
        return acc + net;
      }, 0);

      const grossWeight = lead.inquiry.form.dimensions.reduce((acc, sum) => {
        const gross = parseFloat(sum.grossWeight) * parseFloat(sum.qty);
        return acc + gross;
      }, 0);

      setQuotation((prev) => ({ ...prev, grossWeight }));
      setLead((prev) => ({
        ...prev,
        inquiry: {
          ...prev.inquiry,
          form: {
            ...prev.inquiry.form,
            netWeight,
            grossWeight
          },
        },
      }));

    }
  }, [lead.inquiry.form.dimensions]);

  const handleDeleteDetails = () => {
    setLead((prev) => ({ ...prev, id: tempData._id }));
    setOpenDialog(true);
    setAnchorEl(null);
  };

  const handleConfirmDelete = () => {
    axios.post(endpoints.lead.delete, { id: lead.id })
      .then((res) => {
        if (res) {
          enqueueSnackbar('Lead deleted successfully!', { variant: 'success' });
          setOpenDialog(false);
          handleCancelAllStates();
          fetchData();
        };
      }).catch((err) => {
        enqueueSnackbar(err.msg || err.error, { variant: 'error' });
      })
  };
  console.log({ lead })
  const handleEditDetails = () => {
    setEditUser(true);
    setAnchorEl(null);
    fetchClients();
    console.log({ tempData })
    const leadData = {
      id: tempData._id,
      name: tempData.name,
      status: tempData.status === 'QUOTATION PENDING' ? 'PENDING' : tempData.status,
      meetingScheduleDate: dayjs(tempData.meetingScheduleDate),
      inquiry: {
        place: tempData.inquiry.place,
        date: dayjs(tempData.inquiry.date),
        source: tempData.inquiry.source,
        form: tempData.inquiry.form,
        number: tempData.inquiry.number
      },
    };

    if (tempData.terms && tempData.terms.length) {
      setTerms(tempData.terms);
    }

    setLead(leadData);

    // IF lead has value of inco then set it to quotation
    const quot = { ...tempData.quotation };

    if (!tempData?.quotation?.cutoffDate) {
      quot.cutoffDate = null;
    } else {
      quot.cutoffDate = dayjs(quot.cutoffDate);
    }

    if (!tempData?.quotation?.etd) {
      quot.etd = null;
    } else {
      quot.etd = dayjs(quot.etd);
    }

    if (!tempData?.quotation?.eta) {
      quot.eta = null;
    } else {
      quot.eta = dayjs(quot.eta);
    };

    if (!tempData?.quotation?.date) {
      quot.date = null;
    } else {
      quot.date = dayjs(quot.date);
    };

    if (!tempData?.quotation?.overheads) {
      quot.overheads = [];
    }

    setQuotation(quot);
    setOpen(true);
  };

  const handleUpdateData = async () => {

    setIsLoading(true);
    axios.post(endpoints.lead.update, { ...lead, terms })
      .then((res) => {
        enqueueSnackbar('Lead updated successfully!', { variant: 'success' });
        fetchData();
        fetchTerms();
        handleCancelAllStates();
        setOpen(false);
        setIsLoading(false);
      }).catch((err) => {
        console.log("🚀 ~ .then ~ err:", err)
        setIsLoading(false);
        enqueueSnackbar(err.error || 'Something went wrong!', { variant: 'error' });
      })

  };


  // Existing Overheads
  const overheadDetails = [
    { name: 'OCEAN FREIGHT', rate: 20, exRate: 84, qty: 3.67, gst: 18 },
    { name: 'DESTINATION THC', rate: 1350, exRate: 1, qty: 3.67, gst: 18 },
    { name: 'D/O FEES', rate: 3800, exRate: 1, qty: 1, gst: 18 },
    { name: 'WAREHOUSE', rate: 15000, exRate: 1, qty: 1, gst: 18 },
    { name: 'AGENCY CHARGES', rate: 5000, exRate: 1, qty: 1, gst: 18 },
    { name: 'LOADING UNLOADING', rate: 1000, exRate: 1, qty: 1, gst: 18 },
    { name: 'TRANSPORTATION', rate: 18000, exRate: 1, qty: 1, gst: 18 },
  ];

  const handleAddOverhead = (prevOverhead) => {
    const newOverhead = {
      ...prevOverhead,
      totalAmount: prevOverhead.rate * prevOverhead.exRate * prevOverhead.qty,
    };
    setQuotation((prev) => ({ ...prev, overheads: [...prev.overheads, newOverhead] }));
    setAnchorElForOverhead(null);
  };

  const handleRedirectionToJCPage = (row) => {
    // Redirection to Job Card page
    const routeWithState = { state: row, }
    navigate(paths.dashboard.internationalGroup.createJobcard, routeWithState);
  };

  // Function to handle edit
  const handleEdit = (index) => {
    const dimensionToEdit = lead.inquiry.form.dimensions[index];
    // Set the dimension values to the state for editing
    setEditDimension({
      length: dimensionToEdit.length,
      breadth: dimensionToEdit.breadth,
      height: dimensionToEdit.height,
      qty: dimensionToEdit.qty,
      netWeight: dimensionToEdit.netWeight,
      grossWeight: dimensionToEdit.grossWeight,
    });
    // Set the editing index
    setEditingIndex(index);
  }

  const handleQuotationScrollable = () => {
    setIsQuotationScroll(!isQuotationScroll);
  };

  useEffect(() => {
    const totalGrossWeight = lead.inquiry.form.dimensions.reduce((acc, curr) => acc + (parseFloat(curr.grossWeight) * parseFloat(curr.qty)), 0);
    const totalVolumetricWeight = lead.inquiry.form.dimensions.reduce((acc, curr) => {
      const dimensionVolume = (parseFloat(curr.length) * parseFloat(curr.breadth) * parseFloat(curr.height)) / parseFloat(lead.inquiry.form.rFactor);
      const dimensionWeight = dimensionVolume * parseFloat(curr.qty);
      return acc + dimensionWeight;
    }, 0);

    setQuotation((prev) => ({ ...prev, cbm: Math.max(totalGrossWeight, totalVolumetricWeight) }));

  }, [lead.inquiry.form.dimensions, lead.inquiry.form.rFactor])

  const trimmedLeadName = (lead.name || '').trim();
  const showAddToMaster =
    trimmedLeadName.length > 0 &&
    !clients.some((c) => (c.name || '').trim().toUpperCase() === trimmedLeadName.toUpperCase());

  return (
    <Container maxWidth={settings.themeStretch ? false : 'xl'}>
      <Typography variant="h4"> LEAD MANAGEMENT </Typography>

      <div style={{ paddingTop: "10px", display: "flex", justifyContent: "flex-end", gap: "10px" }}>
        <Button component={RouterLink} href={paths.dashboard.internationalGroup.clientMaster} variant='outlined' color='secondary'>
          CLIENT MASTER
        </Button>
        <Button variant='outlined' color='primary' onClick={handleOpen}>
          ADD LEAD
        </Button>

        <Modal
          open={open}
          aria-labelledby="modal-modal-title"
          aria-describedby="modal-modal-description"
        >
          <Box sx={style}>
            <div style={{ height: "100%" }}>

              <Typography id="modal-modal-title" variant="h6" component="h2">
                ADD LEAD
              </Typography>

              <Grid container spacing={2} display='flex' sx={{ pt: 3 }}>
                <Grid item xs={6} >
                  <Stack direction="row" spacing={1} alignItems="flex-start">
                    <Autocomplete
                      sx={{ flex: 1, minWidth: 0 }}
                      freeSolo
                      options={clients}
                      filterOptions={(options, params) => filterClientOptions(options, params)}
                      getOptionLabel={(option) => {
                        if (typeof option === 'string') return option;
                        return option?.name ? String(option.name).toUpperCase() : '';
                      }}
                      isOptionEqualToValue={(option, value) => {
                        if (option === value) return true;
                        const optLabel = typeof option === 'string' ? option : option?.name || '';
                        const valLabel = typeof value === 'string' ? value : value?.name || '';
                        return optLabel.toUpperCase() === valLabel.toUpperCase();
                      }}
                      value={
                        clients.find((c) => (c.name || '').trim().toUpperCase() === trimmedLeadName.toUpperCase()) ||
                        (lead.name ? lead.name : null)
                      }
                      onChange={(e, newValue) => {
                        if (typeof newValue === 'string') {
                          setLead((prev) => ({ ...prev, name: newValue.toUpperCase() }));
                        } else if (newValue && typeof newValue === 'object') {
                          setLead((prev) => ({ ...prev, name: (newValue.name || '').toUpperCase() }));
                        } else {
                          setLead((prev) => ({ ...prev, name: '' }));
                        }
                      }}
                      onInputChange={(e, newInputValue, reason) => {
                        if (reason === 'input' || reason === 'clear') {
                          setLead((prev) => ({ ...prev, name: (newInputValue || '').toUpperCase() }));
                        }
                      }}
                      renderInput={(params) => (
                        <TextField {...params} fullWidth label="CLIENT NAME" />
                      )}
                    />
                    {showAddToMaster ? (
                      <LoadingButton
                        loading={isAddingClientMaster}
                        variant="contained"
                        color="secondary"
                        onClick={handleAddClientToMaster}
                        sx={{ mt: 0.5, flexShrink: 0, whiteSpace: 'nowrap' }}
                      >
                        ADD TO MASTER
                      </LoadingButton>
                    ) : null}
                  </Stack>
                </Grid>

                <Grid item xs={6} >
                  <LocalizationProvider dateAdapter={AdapterDayjs} >
                    <DateTimePicker
                      label="MEETING SCHEDULE DATE/TIME"
                      value={lead.meetingScheduleDate}
                      onChange={(newValue) => {
                        setLead((prev) => ({ ...prev, meetingScheduleDate: newValue }));
                      }}
                      format="DD/MM/YYYY hh:mm a"
                      slotProps={{ textField: { fullWidth: true, required: true } }}
                    />
                  </LocalizationProvider>
                </Grid>

                <Grid item xs={4}>
                  <TextField
                    fullWidth
                    label='MEETING PLACE'
                    value={lead.inquiry.place}
                    onChange={(e) => {
                      setLead((prev) => ({
                        ...prev,
                        inquiry: {
                          ...prev.inquiry,
                          place: e.target.value.toUpperCase(),
                        },
                      }));
                    }}
                  />
                </Grid>

                <Grid item xs={4}>
                  <LocalizationProvider dateAdapter={AdapterDayjs} >
                    <DateTimePicker
                      label="INQUIRY DATE/TIME"
                      value={lead.inquiry.date}
                      onChange={(newValue) => {
                        setLead((prev) => ({
                          ...prev, inquiry: {
                            ...prev.inquiry,
                            date: newValue,
                          }
                        }));
                      }}
                      format="DD/MM/YYYY hh:mm a"
                      slotProps={{ textField: { fullWidth: true, required: true } }}
                    />
                  </LocalizationProvider>
                </Grid>

                <Grid item xs={4}>
                  <TextField
                    fullWidth
                    label='INQUIRY SOURCE'
                    value={lead.inquiry.source}
                    onChange={(e) => {
                      setLead((prev) => ({
                        ...prev,
                        inquiry: {
                          ...prev.inquiry,
                          source: e.target.value.toUpperCase(),
                        },
                      }));
                    }}
                  />
                </Grid>

                <Grid item xs={6} >
                  <Button startIcon={<AddIcon />} variant='outlined' fullWidth onClick={async () => {
                    setInquiryForm(true);

                    if (lead.inquiry?.number) return;

                    try {
                      const response = await axios.post(endpoints.lead.nextInquiryNumber);
                      const nextNumber = response?.data?.data?.number;
                      setLead((prev) => ({
                        ...prev,
                        inquiry: {
                          ...prev.inquiry,
                          number: nextNumber || prev.inquiry?.number,
                        },
                      }));
                    } catch (err) {
                      enqueueSnackbar(err?.error || 'Failed to generate inquiry number', { variant: 'error' });
                    }
                  }}>
                    ADD INQUIRY FORM
                  </Button>
                </Grid>

                <Grid item xs={6}>
                  <Button startIcon={<AddIcon />} fullWidth variant='outlined' onClick={async () => {
                    setQuotationModal(true);
                    if (quotation?.number) {
                      setQuotation((prev) => ({
                        ...prev,
                        date: quotation?.date ? dayjs(quotation.date) : dayjs(),
                      }));
                      return;
                    }
                    try {
                      const response = await axios.post(endpoints.lead.nextQuotationNumber);
                      const nextNumber = response?.data?.data?.number;
                      setQuotation((prev) => ({
                        ...prev,
                        number: nextNumber || prev.number,
                        date: quotation?.date ? dayjs(quotation.date) : dayjs(),
                      }));
                    } catch (err) {
                      enqueueSnackbar(err?.error || 'Failed to generate quotation number', { variant: 'error' });
                    }
                  }}>
                    ADD QUOTATION
                  </Button>
                </Grid>


                <Grid item xs={12}>
                  <FormControl fullWidth>
                    <InputLabel id="demo-simple-select-label">STATUS</InputLabel>
                    <Select
                      labelId="demo-simple-select-label"
                      id="demo-simple-select"
                      value={lead.status}
                      label="STATUS"
                      onChange={(e) => {
                        setLead((prev) => ({ ...prev, status: e.target.value }));
                      }}
                    >
                      <MenuItem value='PENDING'>PENDING</MenuItem>
                      <MenuItem value='CONFIRMED'>CONFIRMED</MenuItem>
                      <MenuItem value='CANCELED'>CANCEL</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>

              <div style={{ paddingTop: "10px", display: "flex", flexDirection: "row", justifyContent: "flex-end", gap: "10px" }}>
                <LoadingButton variant='outlined' color='primary' loading={isLoading} onClick={editUser ? handleUpdateData : handleAddLead}>
                  {
                    editUser ?
                      'UPDATE LEAD' : 'SAVE LEAD'
                  }
                </LoadingButton>
                <Button variant='outlined' color='error' onClick={() => {
                  handleClose();
                  setQuotation(quotationState);
                  setLead({
                    id: '',
                    name: '',
                    meetingScheduleDate: null,
                    inquiry: {
                      number: '',
                      source: '',
                      place: '',
                      date: null,
                      form: inquiryFormState
                    },
                    quotation: {},
                    status: ''
                  });
                }}>
                  CANCEL
                </Button>
              </div>
            </div>

          </Box>
        </Modal>

        {/* Inquiry Form */}
        <Modal
          open={inquiryForm}
          aria-labelledby="modal-modal-title"
          aria-describedby="modal-modal-description"
        >
          <Box sx={style}>
            <Typography id="modal-modal-title" variant="h6" component="h2">
              Inquiry Form
            </Typography>

            <div style={{ maxHeight: "500px", overflow: 'auto', paddingTop: "20px" }}>

              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <TextField fullWidth
                    disabled
                    label='INQUIRY NO.'
                    value={lead.inquiry.number} />
                </Grid>

                <Grid item xs={6}>
                  <TextField fullWidth label='COMMODITY' value={lead.inquiry.form.commodity} onChange={(e) => handleInputChange('commodity', e.target.value.toUpperCase())} />
                </Grid>
                <Grid item xs={6}>
                  <TextField fullWidth label='HS CODE' value={lead.inquiry.form.hsCode} onChange={(e) => handleInputChange('hsCode', e.target.value.toUpperCase())} />
                </Grid>
                <Grid item xs={6}>
                  <FormControl fullWidth>
                    <InputLabel id="demo-simple-select-label">SHIPMENT TERM</InputLabel>
                    <Select
                      labelId="demo-simple-select-label"
                      id="demo-simple-select"
                      value={lead.inquiry.form.shipmentTerm}
                      label="SHIPMENT TERM"
                      onChange={
                        (e) => {
                          handleInputChange('shipmentTerm', e.target.value);
                          setQuotation((prev) => ({ ...prev, incoTerm: e.target.value }));
                        }
                      }
                    >
                      <MenuItem value='EXW'>EXW (Ex. Works)</MenuItem>
                      <MenuItem value='FCA'>FCA (Free Carrier)</MenuItem>
                      <MenuItem value='FAS'>FAS (Free Alongside Ship)</MenuItem>
                      <MenuItem value='FOB'>FOB (Free On Board)</MenuItem>
                      <MenuItem value='CFR'>CFR (Cost & Freight)</MenuItem>
                      <MenuItem value='CIF'>CIF (Cost, Insurance & Freight)</MenuItem>
                      <MenuItem value='CPT'>CPT (Carriage Paid To)</MenuItem>
                      <MenuItem value='CIP'>CIP (Carriage & Insurance Paid to)</MenuItem>
                      <MenuItem value='DAP'>DAP (Delivered At Place)</MenuItem>
                      <MenuItem value='DPU'>DPU (Delivered At Place Unloaded)</MenuItem>
                      <MenuItem value='DDP'>DDP (Delivered Duty Paid)</MenuItem>
                      <MenuItem value='DDU'>DDU (Delivered Duty Unpaid)</MenuItem>
                      <MenuItem value="C&F">C&F (Cost & Freight )</MenuItem>
                    </Select>
                  </FormControl>

                </Grid>
                <Grid item xs={6}>
                  <TextField fullWidth label='MODE' value={lead.inquiry.form.mode} onChange={(e) => {
                    handleInputChange('mode', e.target.value.toUpperCase());
                    setQuotation((prev) => ({ ...prev, tradeType: e.target.value.toUpperCase() }));
                  }} />
                </Grid>
                <Grid item xs={6}>
                  <FormControl fullWidth>
                    <InputLabel id="demo-simple-select-label">TYPE OF PACKING</InputLabel>
                    <Select
                      labelId="demo-simple-select-label"
                      id="demo-simple-select"
                      value={lead.inquiry.form.typeOfPacking}
                      label="TYPE OF PACKING"
                      onChange={
                        (e) => {
                          handleInputChange('typeOfPacking', e.target.value);
                          setQuotation((prev) => ({ ...prev, cargoType: e.target.value }));

                        }
                      }
                    >
                      <MenuItem value='WOODEN BOX'>WOODEN BOX</MenuItem>
                      <MenuItem value='WOODEN CRATE BOX'>WOODEN CRATE BOX</MenuItem>
                      <MenuItem value='CORRUGATED BOX'>CORRUGATED BOX</MenuItem>
                      <MenuItem value='PALETTE'>PALETTE</MenuItem>
                      <MenuItem value='LOOSE'>LOOSE</MenuItem>
                      <MenuItem value='OTHERS'>OTHERS</MenuItem>
                    </Select>
                  </FormControl>

                </Grid>
                <Grid item xs={6}>
                  <Autocomplete
                    freeSolo
                    options={[4750, 5000, 6000, 1000000]}
                    value={lead.inquiry.form.rFactor}
                    onChange={(event, newValue) => {
                      setLead((prev) => ({ ...prev, inquiry: { ...prev.inquiry, form: { ...prev.inquiry.form, rFactor: newValue } } }));
                    }}
                    onInputChange={(e) => {
                      if (e?.target?.value) {
                        setLead((prev) => ({ ...prev, inquiry: { ...prev.inquiry, form: { ...prev.inquiry.form, rFactor: e.target.value } } }));
                      };
                    }}
                    getOptionLabel={(option) => typeof option === 'number' ? option.toString() : option}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="RFACTOR VALUE"
                        name='rfactor'
                        required
                        type='number'
                        variant="outlined"
                      />
                    )}
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField fullWidth label='NUMBER OF PACKAGES' type='number' value={lead.inquiry.form.numberOfPackages} onChange={(e) => handleInputChange('numberOfPackages', e.target.value)} />
                </Grid>
                <Grid item xs={12} display='flex' justifyContent='flex-end'>
                  <Button startIcon={<AddIcon />} variant='contained' color='primary' onClick={() => {
                    if (!lead.inquiry.form.numberOfPackages || parseFloat(lead.inquiry.form.numberOfPackages) <= 0) {
                      enqueueSnackbar('Please enter a value greater than 0 for number of packages!', { variant: 'error' });
                      return;
                    };

                    if (dimension.qty === null || dimension.length === null || dimension.breadth === null || dimension.height === null || dimension.grossWeight === null || dimension.netWeight === null) {
                      enqueueSnackbar('Please fill all the fields!!', { variant: 'error' })
                      return;
                    };

                    if (!lead.inquiry.form.rFactor) {
                      enqueueSnackbar('Please enter R Factor value!', { variant: 'error' });
                      return;
                    };



                    // Check if the values are greater than 0
                    if (
                      parseFloat(dimension.qty) <= 0 ||
                      parseFloat(dimension.length) <= 0 ||
                      parseFloat(dimension.breadth) <= 0 ||
                      parseFloat(dimension.height) <= 0 ||
                      parseFloat(dimension.grossWeight) <= 0 ||
                      parseFloat(dimension.netWeight) <= 0
                    ) {
                      enqueueSnackbar('Please enter values greater than 0 for Qty, Length, Breadth, and Height!', { variant: 'error' });
                      return;
                    }

                    //  I want to add the no dimension.qty by adding all qty in dimension array less than if there are no packages value
                    const prevDimensionQty = lead.inquiry.form.dimensions.reduce((acc, item) => acc + parseFloat(item.qty), 0);
                    const dimensionQty = prevDimensionQty + parseFloat(dimension.qty);
                    if (parseFloat(lead.inquiry.form.numberOfPackages) < dimensionQty) {
                      enqueueSnackbar('Number of packages cannot be greater than the sum of all package quantities!', { variant: 'error' });
                      return;
                    };

                    // Calculate totalAmount and create a new overhead object
                    const newDimension = {
                      ...dimension,
                    };

                    setLead((prev) => ({ ...prev, inquiry: { ...prev.inquiry, form: { ...prev.inquiry.form, dimensions: [...prev.inquiry.form.dimensions, newDimension] } } }));
                    setDimension({
                      length: '',
                      breadth: '',
                      height: '',
                      qty: '',
                      netWeight: '',
                      grossWeight: ''
                    });
                  }} disabled={
                    !dimension.qty ||
                    !dimension.length ||
                    !dimension.breadth ||
                    !dimension.height ||
                    !dimension.grossWeight ||
                    !dimension.netWeight
                  }>
                    ADD
                  </Button>
                </Grid>
                <Grid item xs={4}>
                  <TextField fullWidth type='number' label='LENGTH' placeholder='in cm' value={dimension.length} onChange={(e) => handleDimensionChange('length', e.target.value)} />
                </Grid>
                <Grid item xs={4}>
                  <TextField fullWidth type='number' label='WIDTH' placeholder='in cm' value={dimension.breadth} onChange={(e) => handleDimensionChange('breadth', e.target.value)} />
                </Grid>
                <Grid item xs={4}>
                  <TextField fullWidth type='number' label='HEIGHT' placeholder='in cm' value={dimension.height} onChange={(e) => handleDimensionChange('height', e.target.value)} />
                </Grid>
                <Grid item xs={4}>
                  <TextField fullWidth type='number' label='NO OF PKGS' value={dimension.qty} onChange={(e) => handleDimensionChange('qty', e.target.value)} />
                </Grid>
                <Grid item xs={4}>
                  <TextField fullWidth type='number' label='NET WT. PER PKG' placeholder='in kg' value={dimension.netWeight} onChange={(e) => handleDimensionChange('netWeight', e.target.value)} />
                </Grid>
                <Grid item xs={4}>
                  <TextField fullWidth type='number' label='GROSS WT. PER PKG' placeholder='in kg' value={dimension.grossWeight} onChange={(e) => handleDimensionChange('grossWeight', e.target.value)} />
                </Grid>

                {
                  lead.inquiry.form.dimensions.length > 0 &&
                  <Grid item xs={12} sx={{ p: 4 }}>
                    Dimensions
                    <DataTable
                      data={lead.inquiry.form.dimensions}
                      columns={[
                        {
                          name: 'SR NO',
                          selector: (row, index) => index + 1,
                        },

                        {
                          name: 'LENGTH',
                          selector: (row, index) => row.length,
                          cell: (row, index) => (
                            <div>
                              {editingIndex === index ? (
                                <TextField
                                  size='small'
                                  type='number'
                                  value={editDimension.length}
                                  onChange={(e) => handleEditDimensionChange('length', e.target.value)}
                                />
                              ) : (
                                row.length
                              )}
                            </div>
                          ),
                        },
                        {
                          name: 'WIDTH',
                          selector: (row, index) => row.breadth,
                          cell: (row, index) => (
                            <div>
                              {editingIndex === index ? (
                                <TextField
                                  size='small'
                                  type='number'
                                  value={editDimension.breadth}
                                  onChange={(e) => handleEditDimensionChange('breadth', e.target.value)}
                                />
                              ) : (
                                row.breadth
                              )}
                            </div>
                          ),
                        },
                        {
                          name: 'HEIGHT',
                          selector: (row, index) => row.height,
                          cell: (row, index) => (
                            <div>
                              {editingIndex === index ? (
                                <TextField
                                  size='small'
                                  type='number'
                                  value={editDimension.height}
                                  onChange={(e) => handleEditDimensionChange('height', e.target.value)}
                                />
                              ) : (
                                row.height
                              )}
                            </div>
                          ),
                        },
                        {
                          name: 'NO OF PKG',
                          selector: (row, index) => row.qty,
                          cell: (row, index) => (
                            <div>
                              {editingIndex === index ? (
                                <TextField
                                  size='small'
                                  type='number'
                                  value={editDimension.qty}
                                  onChange={(e) => handleEditDimensionChange('qty', e.target.value)}
                                />
                              ) : (
                                row.qty
                              )}
                            </div>
                          ),
                        },

                        {
                          name: 'NET WT. PER PKG',
                          selector: (row, index) => row.netWeight,
                          cell: (row, index) => (
                            <div>
                              {editingIndex === index ? (
                                <TextField
                                  size='small'
                                  type='number'
                                  value={editDimension.netWeight}
                                  onChange={(e) => handleEditDimensionChange('netWeight', e.target.value)}
                                />
                              ) : (
                                row.netWeight
                              )}
                            </div>
                          ),
                          width: '140px'
                        },
                        {
                          name: 'GROSS WT. PER PKG',
                          selector: (row, index) => row.grossWeight,
                          cell: (row, index) => (
                            <div>
                              {editingIndex === index ? (
                                <TextField
                                  size='small'
                                  type='number'
                                  value={editDimension.grossWeight}
                                  onChange={(e) => handleEditDimensionChange('grossWeight', e.target.value)}
                                />
                              ) : (
                                row.grossWeight
                              )}
                            </div>
                          ),
                          width: '160px'
                        },
                        {
                          name: 'VOL. WT.',
                          selector: (row, index) => {
                            const dimensionAmount = row.length * row.breadth * row.height;

                            console.log("🚀 ~ LeadView ~ dimensionAmount:", dimensionAmount, "rfactir :", lead.inquiry.form.rFactor)
                            const volumeWeight = (dimensionAmount / (parseFloat(lead.inquiry.form.rFactor)));
                            console.log("🚀 ~ LeadView ~ volumeWeight:", volumeWeight)
                            const finalAmount = volumeWeight * (parseFloat(row.qty))
                            return finalAmount.toFixed(2); // Adjust decimal places as needed
                          },
                        },
                        // {
                        //   name: 'TOTAL NET WT.',
                        //   selector: (row, index) => parseFloat(row.netWeight, 10) * parseFloat(row.qty),
                        //   width: '140px'
                        // },
                        // {
                        //   name: 'TOTAL GROSS WT.',
                        //   selector: (row, index) => parseFloat(row.grossWeight, 10) * parseFloat(row.qty),
                        //   width: '160px'
                        // },
                        {
                          name: 'ACTIONS',
                          width: '10%',
                          cell: (row, index) => (
                            <>
                              {
                                editingIndex === index ?
                                  (
                                    <>
                                      <IconButton color='success' onClick={() => {
                                        const editedDimension = {
                                          length: editDimension.length,
                                          breadth: editDimension.breadth,
                                          height: editDimension.height,
                                          qty: editDimension.qty,
                                          grossWeight: editDimension.grossWeight,
                                          netWeight: editDimension.netWeight
                                        };
                                        const updatedDimensions = [...lead.inquiry.form.dimensions];
                                        updatedDimensions[editingIndex] = editedDimension;
                                        setLead((prev) => ({ ...prev, inquiry: { ...prev.inquiry, form: { ...prev.inquiry.form, dimensions: updatedDimensions } } }));
                                        // Reset dimension state and editing index
                                        setEditDimension({
                                          length: '',
                                          breadth: '',
                                          height: '',
                                          qty: '',
                                          grossWeight: '',
                                          netWeight: ''
                                        });
                                        setEditingIndex(null);
                                      }}>
                                        <SaveIcon color='success' />
                                      </IconButton>
                                      <IconButton onClick={() => {
                                        setEditDimension({
                                          length: '',
                                          breadth: '',
                                          height: '',
                                          qty: '',
                                          grossWeight: '',
                                          netWeight: ''
                                        });
                                        setEditingIndex(null);
                                      }} color='error'>
                                        <CancelIcon color='error' />
                                      </IconButton>
                                    </>
                                  )
                                  : (
                                    <>
                                      <IconButton onClick={() => handleEdit(index)}>
                                        <EditIcon color='primary' />
                                      </IconButton>
                                      <IconButton onClick={() => {
                                        const newDimensions = lead.inquiry.form.dimensions.filter((_, i) => i !== index);
                                        setLead((prev) => ({ ...prev, inquiry: { ...prev.inquiry, form: { ...prev.inquiry.form, dimensions: newDimensions } } }));
                                      }}>
                                        <DeleteIcon color='error' />
                                      </IconButton>
                                    </>
                                  )}

                            </>

                          )

                        },
                      ]}
                    />
                  </Grid>
                }

                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label='TOTAL GROSS WEIGHT'
                    type='number'
                    placeholder='in kgs'
                    disabled
                    value={lead.inquiry.form.dimensions.reduce((acc, sum) => {
                      const gross = parseFloat(sum.grossWeight) * parseFloat(sum.qty);
                      return acc + gross;
                    }, 0)}

                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label='TOTAL NET WEIGHT'
                    type='number'
                    placeholder='in kgs'
                    disabled
                    value={lead.inquiry.form.dimensions.reduce((acc, sum) => {
                      const net = parseFloat(sum.netWeight) * parseFloat(sum.qty);
                      return acc + net;
                    }, 0)}
                  />
                </Grid>

                <Grid item xs={6}>
                  <TextField fullWidth label='PICKUP ADDRESS' value={lead.inquiry.form.pickUpAddress} onChange={(e) => handleInputChange('pickUpAddress', e.target.value.toUpperCase())} />
                </Grid>
                <Grid item xs={6}>
                  <TextField fullWidth
                    label='PICKUP PIN/ZIP CODE'
                    required
                    value={lead.inquiry.form.pickUpAddressCode}
                    onChange={(e) => {
                      handleInputChange('pickUpAddressCode', e.target.value)
                    }
                    } />
                </Grid>
                <Grid item xs={6}>
                  <TextField fullWidth label='DELIVERY ADDRESS' value={lead.inquiry.form.deliveryAddress} onChange={(e) => {
                    handleInputChange('deliveryAddress', e.target.value.toUpperCase());
                    setQuotation((prev) => ({ ...prev, deliveryAddress: e.target.value.toUpperCase() }));
                  }} />
                </Grid>
                <Grid item xs={6}>
                  <TextField fullWidth
                    label='DELIVERY PIN/ZIP CODE'
                    // inputProps={{maxLength: 9}}
                    required
                    value={lead.inquiry.form.deliveryAddressCode} onChange={(e) => {
                      handleInputChange('deliveryAddressCode', e.target.value)
                    }
                    } />
                </Grid>
                <Grid item xs={6}>
                  <TextField fullWidth label='PORT OF LOADING (POL)' value={lead.inquiry.form.portOfLoading} onChange={(e) => {
                    handleInputChange('portOfLoading', e.target.value.toUpperCase());
                    setQuotation((prev) => ({ ...prev, pol: e.target.value.toUpperCase() }));
                  }} />
                </Grid>
                <Grid item xs={6}>
                  <TextField fullWidth label='PORT OF DISCHARGE (POD)' value={lead.inquiry.form.portOfDischarge} onChange={(e) => {
                    handleInputChange('portOfDischarge', e.target.value.toUpperCase());
                    setQuotation((prev) => ({ ...prev, pod: e.target.value.toUpperCase() }));
                  }} />
                </Grid>
              </Grid>
            </div>

            <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', padding: '10px', gap: '10px' }}>
              <Button color='primary' variant='outlined' onClick={() => {

                if (!/^[a-zA-Z0-9_.-]*$/.test(lead.inquiry.form.hsCode)) {
                  enqueueSnackbar('Special Characters are not allowed in HS Code !!', { variant: 'error' });
                  return;
                };

                if (!lead.inquiry.form.pickUpAddressCode) {
                  enqueueSnackbar('Invalid pickup zipcode.', { variant: 'error' });
                  return;
                };

                if (!lead.inquiry.form.deliveryAddressCode) {
                  enqueueSnackbar('Invalid delivery zipcode.', { variant: 'error' });
                  return;
                };

                const dimensionQty = lead.inquiry.form.dimensions.reduce((acc, item) => acc + parseFloat(item.qty), 0);
                if (parseFloat(lead.inquiry.form.numberOfPackages) !== dimensionQty) {
                  enqueueSnackbar('Number of packages must be equal to the sum of all package quantities!', { variant: 'error' });
                  return;
                };

                if (lead.inquiry.form.dimensions) {
                  const netWeight = lead.inquiry.form.dimensions.reduce((acc, sum) => {
                    const net = parseFloat(sum.netWeight) * parseFloat(sum.qty);
                    return acc + net;
                  }, 0);

                  const grossWeight = lead.inquiry.form.dimensions.reduce((acc, sum) => {
                    const gross = parseFloat(sum.grossWeight) * parseFloat(sum.qty);
                    return acc + gross;
                  }, 0);

                  setQuotation((prev) => ({ ...prev, grossWeight }))
                  setLead((prev) => ({
                    ...prev, inquiry: {
                      ...prev.inquiry,
                      form: {
                        ...prev.inquiry.form,
                        grossWeight,
                        netWeight
                      }
                    },
                  }))
                };

                // TODO Once all fields are done
                setInquiryForm(false);

              }} >
                SAVE INQUIRY
              </Button>
              <Button color='error' variant='contained' onClick={() => {
                // TODO reset all fields and then
                setInquiryForm(false);

              }}>
                CANCEL
              </Button>
            </div>
          </Box>
        </Modal>

        {/* Quotation */}
        <Modal
          open={quotationModal}
          aria-labelledby="modal-modal-title"
          aria-describedby="modal-modal-description"
        >
          <Box sx={style}>
            <Typography id="modal-modal-title" variant="h5" component="h2">
              QUOTATION
            </Typography>

            <div style={{ maxHeight: "500px", overflow: 'auto', padding: "20px" }}>

              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <Typography id="modal-modal-title" variant="h6" component="h2">
                    INQUIRY
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <TextField fullWidth
                    disabled
                    label='INQUIRY NO.'
                    value={lead.inquiry.number} />
                </Grid>

                <Grid item xs={6}>
                  <TextField fullWidth label='COMMODITY' value={lead.inquiry.form.commodity} onChange={(e) => handleInputChange('commodity', e.target.value.toUpperCase())} />
                </Grid>
                <Grid item xs={6}>
                  <TextField fullWidth label='HS CODE' value={lead.inquiry.form.hsCode} onChange={(e) => handleInputChange('hsCode', e.target.value.toUpperCase())} />
                </Grid>
                <Grid item xs={6}>
                  <FormControl fullWidth>
                    <InputLabel id="demo-simple-select-label">SHIPMENT TERM</InputLabel>
                    <Select
                      labelId="demo-simple-select-label"
                      id="demo-simple-select"
                      value={lead.inquiry.form.shipmentTerm}
                      label="SHIPMENT TERM"
                      onChange={
                        (e) => {
                          handleInputChange('shipmentTerm', e.target.value);
                          setQuotation((prev) => ({ ...prev, incoTerm: e.target.value }));
                        }
                      }
                    >
                      <MenuItem value='EXW'>EXW (Ex. Works)</MenuItem>
                      <MenuItem value='FCA'>FCA (Free Carrier)</MenuItem>
                      <MenuItem value='FAS'>FAS (Free Alongside Ship)</MenuItem>
                      <MenuItem value='FOB'>FOB (Free On Board)</MenuItem>
                      <MenuItem value='CFR'>CFR (Cost & Freight)</MenuItem>
                      <MenuItem value='CIF'>CIF (Cost, Insurance & Freight)</MenuItem>
                      <MenuItem value='CPT'>CPT (Carriage Paid To)</MenuItem>
                      <MenuItem value='CIP'>CIP (Carriage & Insurance Paid to)</MenuItem>
                      <MenuItem value='DAP'>DAP (Delivered At Place)</MenuItem>
                      <MenuItem value='DPU'>DPU (Delivered At Place Unloaded)</MenuItem>
                      <MenuItem value='DDP'>DDP (Delivered Duty Paid)</MenuItem>
                      <MenuItem value='DDU'>DDU (Delivered Duty Unpaid)</MenuItem>
                      <MenuItem value="C&F">C&F (Cost & Freight )</MenuItem>
                    </Select>
                  </FormControl>

                </Grid>
                <Grid item xs={6}>
                  <TextField fullWidth label='MODE' value={lead.inquiry.form.mode} onChange={(e) => {
                    handleInputChange('mode', e.target.value.toUpperCase());
                    setQuotation((prev) => ({ ...prev, tradeType: e.target.value.toUpperCase() }));
                  }} />
                </Grid>
                <Grid item xs={6}>
                  <FormControl fullWidth>
                    <InputLabel id="demo-simple-select-label">TYPE OF PACKING</InputLabel>
                    <Select
                      labelId="demo-simple-select-label"
                      id="demo-simple-select"
                      value={lead.inquiry.form.typeOfPacking}
                      label="TYPE OF PACKING"
                      onChange={
                        (e) => {
                          handleInputChange('typeOfPacking', e.target.value);
                          setQuotation((prev) => ({ ...prev, cargoType: e.target.value }));

                        }
                      }
                    >
                      <MenuItem value='WOODEN BOX'>WOODEN BOX</MenuItem>
                      <MenuItem value='WOODEN CRATE BOX'>WOODEN CRATE BOX</MenuItem>
                      <MenuItem value='CORRUGATED BOX'>CORRUGATED BOX</MenuItem>
                      <MenuItem value='PALETTE'>PALETTE</MenuItem>
                      <MenuItem value='LOOSE'>LOOSE</MenuItem>
                      <MenuItem value='OTHERS'>OTHERS</MenuItem>
                    </Select>
                  </FormControl>

                </Grid>

                {
                  lead.inquiry.form.dimensions.length > 0 &&
                  <Grid item xs={12}>
                    Dimensions
                    <DataTable
                      data={lead.inquiry.form.dimensions}
                      columns={[
                        {
                          name: 'SR NO',
                          selector: (row, index) => index + 1,
                        },

                        {
                          name: 'LENGTH',
                          selector: (row, index) => row.length,
                          cell: (row, index) => (
                            <div>
                              {editingIndex === index ? (
                                <TextField
                                  size='small'
                                  type='number'
                                  value={editDimension.length}
                                  onChange={(e) => handleEditDimensionChange('length', e.target.value)}
                                />
                              ) : (
                                row.length
                              )}
                            </div>
                          ),
                          width: '100px'
                        },
                        {
                          name: 'WIDTH',
                          selector: (row, index) => row.breadth,
                          cell: (row, index) => (
                            <div>
                              {editingIndex === index ? (
                                <TextField
                                  size='small'
                                  type='number'
                                  value={editDimension.breadth}
                                  onChange={(e) => handleEditDimensionChange('breadth', e.target.value)}
                                />
                              ) : (
                                row.breadth
                              )}
                            </div>
                          ),
                          width: '100px'
                        },
                        {
                          name: 'HEIGHT',
                          selector: (row, index) => row.height,
                          cell: (row, index) => (
                            <div>
                              {editingIndex === index ? (
                                <TextField
                                  size='small'
                                  type='number'
                                  value={editDimension.height}
                                  onChange={(e) => handleEditDimensionChange('height', e.target.value)}
                                />
                              ) : (
                                row.height
                              )}
                            </div>
                          ),
                          width: '100px'
                        },
                        {
                          name: 'NO OF PKG',
                          selector: (row, index) => row.qty,
                          cell: (row, index) => (
                            <div>
                              {editingIndex === index ? (
                                <TextField
                                  size='small'
                                  type='number'
                                  value={editDimension.qty}
                                  onChange={(e) => handleEditDimensionChange('qty', e.target.value)}
                                />
                              ) : (
                                row.qty
                              )}
                            </div>
                          ),
                        },

                        {
                          name: 'NET WT. PER PKG',
                          selector: (row, index) => row.netWeight,
                          cell: (row, index) => (
                            <div>
                              {editingIndex === index ? (
                                <TextField
                                  size='small'
                                  type='number'
                                  value={editDimension.netWeight}
                                  onChange={(e) => handleEditDimensionChange('netWeight', e.target.value)}
                                />
                              ) : (
                                row.netWeight
                              )}
                            </div>
                          ),
                          width: '140px'
                        },
                        {
                          name: 'GROSS WT. PER PKG',
                          selector: (row, index) => row.grossWeight,
                          cell: (row, index) => (
                            <div>
                              {editingIndex === index ? (
                                <TextField
                                  size='small'
                                  type='number'
                                  value={editDimension.grossWeight}
                                  onChange={(e) => handleEditDimensionChange('grossWeight', e.target.value)}
                                />
                              ) : (
                                row.grossWeight
                              )}
                            </div>
                          ),
                          width: '160px'
                        },
                        {
                          name: 'VOL. WT.',
                          selector: (row, index) => {
                            const volumeWeight = ((row.length * row.breadth * row.height) / parseFloat(lead.inquiry.form.rFactor)) * parseFloat(row.qty);
                            return volumeWeight.toFixed(2); // Adjust decimal places as needed
                          },
                        },
                        {
                          name: 'TOTAL NET WT.',
                          selector: (row, index) => parseFloat(row.netWeight, 10) * parseFloat(row.qty),
                          width: '140px'
                        },
                        {
                          name: 'TOTAL GROSS WT.',
                          selector: (row, index) => parseFloat(row.grossWeight, 10) * parseFloat(row.qty),
                          width: '160px'
                        },
                        {
                          name: 'ACTIONS',
                          width: '130px',
                          cell: (row, index) => (
                            <>
                              {
                                editingIndex === index ?
                                  (
                                    <>
                                      <IconButton color='success' onClick={() => {
                                        const editedDimension = {
                                          length: editDimension.length,
                                          breadth: editDimension.breadth,
                                          height: editDimension.height,
                                          qty: editDimension.qty,
                                          grossWeight: editDimension.grossWeight,
                                          netWeight: editDimension.netWeight
                                        };
                                        const updatedDimensions = [...lead.inquiry.form.dimensions];
                                        updatedDimensions[editingIndex] = editedDimension;
                                        setLead((prev) => ({ ...prev, inquiry: { ...prev.inquiry, form: { ...prev.inquiry.form, dimensions: updatedDimensions } } }));
                                        // Reset dimension state and editing index
                                        setEditDimension({
                                          length: '',
                                          breadth: '',
                                          height: '',
                                          qty: '',
                                          grossWeight: '',
                                          netWeight: ''
                                        });
                                        setEditingIndex(null);
                                      }}>
                                        <SaveIcon color='success' />
                                      </IconButton>
                                      <IconButton onClick={() => {
                                        setEditDimension({
                                          length: '',
                                          breadth: '',
                                          height: '',
                                          qty: '',
                                          grossWeight: '',
                                          netWeight: ''
                                        });
                                        setEditingIndex(null);
                                      }} color='error'>
                                        <CancelIcon color='error' />
                                      </IconButton>
                                    </>
                                  )
                                  : (
                                    <>
                                      <IconButton onClick={() => handleEdit(index)}>
                                        <EditIcon color='primary' />
                                      </IconButton>
                                      <IconButton onClick={() => {
                                        const newDimensions = lead.inquiry.form.dimensions.filter((_, i) => i !== index);
                                        setLead((prev) => ({ ...prev, inquiry: { ...prev.inquiry, form: { ...prev.inquiry.form, dimensions: newDimensions } } }));
                                      }}>
                                        <DeleteIcon color='error' />
                                      </IconButton>
                                    </>
                                  )}

                            </>

                          )

                        },
                      ]}
                    />
                  </Grid>
                }

                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label='TOTAL GROSS WEIGHT'
                    type='number'
                    placeholder='in kgs'
                    disabled
                    value={lead.inquiry.form.dimensions.reduce((acc, sum) => {
                      const gross = parseFloat(sum.grossWeight) * parseFloat(sum.qty);
                      return acc + gross;
                    }, 0)}

                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label='TOTAL NET WEIGHT'
                    type='number'
                    placeholder='in kgs'
                    disabled
                    value={lead.inquiry.form.dimensions.reduce((acc, sum) => {
                      const net = parseFloat(sum.netWeight) * parseFloat(sum.qty);
                      return acc + net;
                    }, 0)}
                  />
                </Grid>

                <Grid item xs={6}>
                  <TextField fullWidth label='PICKUP ADDRESS' value={lead.inquiry.form.pickUpAddress} onChange={(e) => {
                    handleInputChange('pickUpAddress', e.target.value.toUpperCase())
                  }} />
                </Grid>
                <Grid item xs={6}>
                  <TextField fullWidth
                    label='PICKUP PIN/ZIP CODE'
                    required
                    value={lead.inquiry.form.pickUpAddressCode} onChange={(e) => {
                      handleInputChange('pickUpAddressCode', e.target.value)
                    }} />
                </Grid>
                <Grid item xs={6}>
                  <TextField fullWidth label='DELIVERY ADDRESS' value={lead.inquiry.form.deliveryAddress} onChange={(e) => {
                    handleInputChange('deliveryAddress', e.target.value.toUpperCase());
                    setQuotation((prev) => ({ ...prev, deliveryAddress: e.target.value.toUpperCase() }));
                  }} />
                </Grid>
                <Grid item xs={6}>
                  <TextField fullWidth
                    label='DELIVERY PIN/ZIP CODE'
                    required
                    value={lead.inquiry.form.deliveryAddressCode} onChange={(e) => {
                      handleInputChange('deliveryAddressCode', e.target.value);
                    }} />
                </Grid>
              </Grid>
              <Divider />

              <Grid container sx={{ mt: '20px' }} spacing={2}>
                <Grid item xs={12}>
                  <Divider />
                </Grid>
                <Grid item xs={12}>
                  <Typography id="modal-modal-title" variant="h6" component="h2">
                    QUOTATION
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <TextField fullWidth
                    disabled
                    label='QUOTE NO.'
                    value={quotation.number} />
                </Grid>

                <Grid item xs={6}>
                  <TextField fullWidth label='INCO TERM' value={quotation.incoTerm} disabled />
                </Grid>
                <Grid item xs={6}>
                  <FormControl fullWidth required >
                    <InputLabel id="demo-simple-select-label">CARGO TYPE</InputLabel>
                    <Select
                      labelId="demo-simple-select-label"
                      id="demo-simple-select"
                      value={quotation.cargoType}
                      label="CARGO TYPE"
                      onChange={(e) => setQuotation((prev) => ({ ...prev, cargoType: e.target.value }))}
                    >
                      <MenuItem value='WOODEN BOX'>WOODEN BOX</MenuItem>
                      <MenuItem value='WOODEN CRATE BOX'>WOODEN CRATE BOX</MenuItem>
                      <MenuItem value='CORRUGATED BOX'>CORRUGATED BOX</MenuItem>
                      <MenuItem value='PALETTE'>PALETTE</MenuItem>
                      <MenuItem value='LOOSE'>LOOSE</MenuItem>
                      <MenuItem value='OTHERS'>OTHERS</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label='GROSS WEIGHT'
                    type='number'
                    required
                    value={quotation.grossWeight}
                    onChange={(e) => {
                      setQuotation((prev) => ({ ...prev, grossWeight: e.target.value }));
                    }} />
                </Grid>
                <Grid item xs={6}>
                  <TextField fullWidth required label='POL' value={quotation.pol} onChange={(e) => {
                    setQuotation((prev) => ({ ...prev, pol: e.target.value.toUpperCase() }));
                  }} />
                </Grid>
                <Grid item xs={6}>
                  <TextField fullWidth required label='POD' value={quotation.pod} onChange={(e) => {
                    setQuotation((prev) => ({ ...prev, pod: e.target.value.toUpperCase() }));
                  }} />
                </Grid>
                <Grid item xs={6}>
                  <TextField fullWidth label='TRADE TYPE' value={quotation.tradeType} onChange={(e) => {
                    setQuotation((prev) => ({ ...prev, tradeType: e.target.value.toUpperCase() }));
                  }} />
                </Grid>
                <Grid item xs={6}>
                  <TextField fullWidth label='DELIVERY ADDRESS' value={lead.inquiry.form.deliveryAddress} onChange={(e) => {
                    handleInputChange('deliveryAddress', e.target.value.toUpperCase());
                    setQuotation((prev) => ({ ...prev, deliveryAddress: e.target.value.toUpperCase() }));
                  }} />
                </Grid>
                {/* <Grid item xs={6}>
                  <TextField fullWidth label='Delivery Address' value={quotation.deliveryAddress} onChange={(e) => {
                    setQuotation((prev) => ({ ...prev, deliveryAddress: e.target.value.toUpperCase() }));
                  }} />
                </Grid> */}
                <Grid item xs={6}>
                  <TextField fullWidth required label='CLIENT CODE' value={quotation.clientCode} onChange={(e) => {
                    setQuotation((prev) => ({ ...prev, clientCode: e.target.value.toUpperCase() }));
                  }} />
                </Grid>
                <Grid item xs={6}>
                  <TextField fullWidth type='number' label='CHARGABLE WEIGHT/CBM' required value={quotation.cbm} onChange={(e) => {
                    setQuotation((prev) => ({ ...prev, cbm: e.target.value }));
                  }} />
                </Grid>
                <Grid item xs={6}>
                  <FormControl fullWidth>
                    <InputLabel id="demo-simple-select-label">STACKABLE</InputLabel>
                    <Select
                      labelId="demo-simple-select-label"
                      id="demo-simple-select"
                      value={quotation.stackable}
                      label="STACKABLE"
                      onChange={(e) => {
                        setQuotation((prev) => ({ ...prev, stackable: e.target.value }));
                      }}
                    >
                      <MenuItem value='YES'>YES</MenuItem>
                      <MenuItem value='NO'>NO</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={6}>
                  <TextField fullWidth label='CARRIER NAME' value={quotation.carrier} onChange={(e) => {
                    setQuotation((prev) => ({ ...prev, carrier: e.target.value.toUpperCase() }));
                  }} />
                </Grid>
                <Grid item xs={6}>
                  <LocalizationProvider dateAdapter={AdapterDayjs} >
                    <DatePicker
                      label="CUT OFF DATE"
                      value={quotation.cutoffDate}
                      onChange={(newValue) => {
                        setQuotation((prev) => ({ ...prev, cutoffDate: newValue }));
                      }}
                      format="DD/MM/YYYY"
                      slotProps={{ textField: { fullWidth: true } }}
                    />
                  </LocalizationProvider>

                </Grid>
                <Grid item xs={6}>
                  <LocalizationProvider dateAdapter={AdapterDayjs} >
                    <DatePicker
                      label="ESTIMATED TIME OF DEPARTURE (ETD)"
                      value={quotation.etd}
                      onChange={(newValue) => {
                        setQuotation((prev) => ({ ...prev, etd: newValue }));
                      }}
                      format="DD/MM/YYYY"
                      slotProps={{ textField: { fullWidth: true } }}
                    />
                  </LocalizationProvider>

                </Grid>
                <Grid item xs={6}>
                  <LocalizationProvider dateAdapter={AdapterDayjs} >
                    <DatePicker
                      label="ESTIMATED TIME OF ARRIVAL (ETA)"
                      value={quotation.eta}
                      onChange={(newValue) => {
                        setQuotation((prev) => ({ ...prev, eta: newValue }));
                      }}
                      format="DD/MM/YYYY"
                      slotProps={{ textField: { fullWidth: true } }}
                    />
                  </LocalizationProvider>

                </Grid>
                <Grid item xs={6}>
                  <TextField fullWidth type='number' label='TRANSIT TIME (TT)' placeholder='Number In Days (e.g. 2)' value={quotation.tt} onChange={(e) => {
                    setQuotation((prev) => ({ ...prev, tt: e.target.value }));
                  }} />
                </Grid>
                <Grid item xs={6}>
                  <TextField fullWidth label='CLIENT ADDRESS' value={quotation.clientAddress} onChange={(e) => {
                    setQuotation((prev) => ({ ...prev, clientAddress: e.target.value.toUpperCase() }));
                  }} />
                </Grid>
                <Grid item xs={6}>
                  <TextField fullWidth type='number' label='CLIENT CONTACT NUMBER' value={quotation.clientContactNumber} onChange={(e) => {
                    setQuotation((prev) => ({ ...prev, clientContactNumber: e.target.value }));
                  }} InputProps={{
                    startAdornment: <InputAdornment position="start">+91</InputAdornment>,
                  }} />
                </Grid>
                <Grid item xs={6}>
                  <TextField fullWidth label='CLIENT EMAIL' value={quotation.clientEmail} onChange={(e) => {
                    setQuotation((prev) => ({ ...prev, clientEmail: e.target.value }));
                  }} />
                </Grid>
                <Grid item xs={6}>
                  <TextField fullWidth
                    inputProps={{
                      maxLength: 15,
                    }}
                    label='CLIENT GST NUMBER' value={quotation.clientGSTNumber} onChange={(e) => {
                      setQuotation((prev) => ({ ...prev, clientGSTNumber: e.target.value.toUpperCase() }));
                    }} />
                </Grid>
                <Grid item xs={6}>
                  <LocalizationProvider dateAdapter={AdapterDayjs} >
                    <DatePicker
                      label="QUOTATION DATE"
                      value={quotation.date}
                      onChange={(newValue) => {
                        setQuotation((prev) => ({ ...prev, date: newValue }));
                      }}
                      format="DD/MM/YYYY"
                      slotProps={{ textField: { fullWidth: true, required: true } }}
                    />
                  </LocalizationProvider>

                </Grid>
                <Grid item xs={12}>
                  <Divider />
                </Grid>
                <Grid item xs={12} display='flex' justifyContent='space-between' >
                  <Typography id="modal-modal-title" variant="h6" component="h2">
                    ADD OVERHEADS
                  </Typography>
                  <Button variant='contained' color='primary' startIcon={<AddIcon />} onClick={
                    (event) => {
                      setAnchorElForOverhead(event.currentTarget);
                    }}>ADD EXISTING OVERHEAD</Button>
                  <Menu
                    id="basic-menu"
                    anchorEl={anchorElForOverhead}
                    open={openForOverhead}
                    onClose={() => setAnchorElForOverhead(null)}
                    MenuListProps={{ 'aria-labelledby': 'basic-button' }}
                  >
                    {overheadDetails.map((ovData, index) => (
                      <MenuItem key={index} onClick={() => handleAddOverhead(ovData)}>
                        {ovData.name}
                      </MenuItem>
                    ))}
                  </Menu>
                </Grid>
                <Grid item xs={6}>
                  <TextField fullWidth label='OVERHEAD NAME' value={overhead.name} onChange={(e) => {
                    setOverHead((prev) => ({ ...prev, name: e.target.value.toUpperCase() }));
                  }} />
                </Grid>
                <Grid item xs={6}>
                  <TextField fullWidth label='RATE' type='number' value={overhead.rate} onChange={(e) => {
                    setOverHead((prev) => ({ ...prev, rate: e.target.value }));
                  }} />
                </Grid>
                <Grid item xs={6}>
                  <TextField fullWidth label='EX. RATE' type='number' value={overhead.exRate} onChange={(e) => {
                    setOverHead((prev) => ({ ...prev, exRate: e.target.value }));
                  }} />
                </Grid>

                <Grid item xs={6}>
                  <TextField fullWidth label='QUANTITY' type='number' value={overhead.qty} onChange={(e) => {
                    setOverHead((prev) => ({ ...prev, qty: e.target.value }));
                  }} />
                </Grid>

                <Grid item xs={12} display='flex' flexDirection='row' justifyContent='flex-end'>
                  <Button
                    disabled={!overhead.name || !overhead.rate || !overhead.exRate || !overhead.qty}
                    variant='contained' color='primary' startIcon={<AddIcon />} onClick={
                      () => {
                        if (overhead.name === '' || overhead.rate === null || overhead.exRate === null || overhead.qty === null
                          // || overhead.gst === null || overhead.gst === ''
                        ) {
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

                        // Calculate totalAmount and create a new overhead object
                        const newOverhead = {
                          ...overhead,
                          totalAmount: overhead.rate * overhead.exRate * overhead.qty,
                        };
                        setQuotation((prev) => ({ ...prev, overheads: [...prev.overheads, newOverhead] }));
                        setOverHead({
                          name: '',
                          rate: '',
                          exRate: '',
                          qty: '',
                          gst: '',
                          totalAmount: 0
                        });
                      }
                    }>ADD CUSTOM OVERHEAD</Button>
                </Grid>


                {
                  quotation?.overheads?.length > 0 &&

                  <>
                    <Grid item xs={12} sx={{ p: 2 }}>
                      <DataTable
                        columns={overheadColumns}
                        data={quotation.overheads}
                      />
                    </Grid>
                    <Grid item xs={12} sx={{ p: 2 }}>
                      <Typography variant="caption" display="block" gutterBottom> Note: GST Will be applicable as per standards.</Typography>
                    </Grid>

                    <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'flex-end', flexDirection: 'row' }}>
                      <Typography variant='h6' sx={{ mr: 2 }}>
                        Total Amount:
                      </Typography>
                      <Typography variant='h6'>
                        {
                          quotation.overheads.reduce((acc, curr) => acc + curr.totalAmount, 0).toFixed(2)
                        }
                      </Typography>
                    </Grid>
                  </>
                }

                <Grid item xs={12}>
                  <Divider />
                </Grid>

              </Grid>

              <Grid container sx={{ mt: 2 }} spacing={2} >
                <Grid item xs={12} display='flex' justifyContent='space-between' alignItems='center'>
                  <Typography id="modal-modal-title" variant="h6" component="h2">
                    ADD TERMS & CONDITIONS
                  </Typography>
                  {
                    existingTerms !== 0 &&
                    <Button color='primary' variant='contained' onClick={() => setExistingTermsModal(true)}>
                      ADD EXISTING TERMS
                    </Button>
                  }
                </Grid>

                <Grid item xs={12} display='flex' justifyContent='space-between' gap='10px' alignItems='center'>
                  <TextField
                    name='addtermsandconditions'
                    label='Add Terms and Conditions'
                    placeholder='Please enter terms and conditions'
                    value={newTerm}
                    onChange={(e) => setNewTerm(e.target.value.toUpperCase())}
                    fullWidth
                  />
                  <Button disabled={!newTerm} size='large' variant="contained" onClick={addTerm} >Add</Button>
                </Grid>


                {
                  terms.length > 0 &&
                  <Grid item xs={12}>
                    <List style={{ maxHeight: '300px', overflow: 'auto', border: '1px solid black', borderRadius: '10px' }}>
                      {terms.map((term, index) => (
                        <React.Fragment key={index}>
                          <ListItem>
                            <div style={{ display: 'flex', justifyContent: 'flex-start', gap: '20px', alignItems: 'center', width: '100%' }}>
                              <ListItemText primary={`${index + 1}. ${term.toUpperCase()}`} />
                              <IconButton color='error' variant='contained' onClick={() => removeTerm(index)}>
                                <DeleteForeverIcon />
                              </IconButton>
                            </div>
                          </ListItem>
                          {index !== terms.length - 1 && <Divider />} {/* Add divider for all except the last item */}
                        </React.Fragment>
                      ))}
                    </List>
                  </Grid>
                }

              </Grid>
            </div>

            <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', padding: '10px', gap: '10px' }}>
              <Button color='primary' variant='outlined' onClick={() => {
                // TODO Once all fields are done
                if (
                  !quotation.cargoType ||
                  !quotation.grossWeight ||
                  !quotation.pol ||
                  !quotation.pod ||
                  !quotation.clientCode ||
                  !quotation.cbm ||
                  quotation.overheads.length === 0
                ) {
                  enqueueSnackbar('Please fill all the fields!!', { variant: 'error' });
                  return;
                };
                console.log({ code: lead.inquiry.form.pickUpAddressCode })
                // if (!lead.inquiry.form.pickUpAddressCode || lead.inquiry.form.pickUpAddressCode.toString().length !== 6) {
                //   enqueueSnackbar('Invalid pickup zipcode.', { variant: 'error' });
                //   return;
                // };

                // if (!lead.inquiry.form.deliveryAddressCode || lead.inquiry.form.deliveryAddressCode.toString().length !== 6) {
                //   enqueueSnackbar('Invalid delivery zipcode.', { variant: 'error' });
                //   return;
                // };

                if (quotation.clientContactNumber && quotation.clientContactNumber.length !== 10) {
                  enqueueSnackbar('Invalid client contact number.', { variant: 'error' });
                  return;
                };
                if (quotation.clientContactNumber && quotation.clientContactNumber === '0000000000') {
                  enqueueSnackbar('Invalid contact number.', { variant: 'error' });
                  return;
                };
                const pattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
                if (quotation.clientEmail && !pattern.test(quotation.clientEmail)) {
                  enqueueSnackbar('Invalid email.', { variant: 'error' });
                  return;
                };

                // Add the quote to the lead state
                const tempLead = { ...lead };
                tempLead.quotation = quotation;
                setLead(tempLead);

                setQuotationModal(false);
              }} >
                SAVE QUOTATION
              </Button>
              <Button color='error' variant='contained' onClick={() => {
                // TODO reset all fields and then
                setQuotationModal(false);
                setOverHead({
                  name: '',
                  rate: null,
                  exRate: null,
                  qty: null,
                  totalAmount: 0
                })
              }}>
                CANCEL
              </Button>
            </div>
          </Box>
        </Modal>
      </div>

      <div style={{ marginTop: "20px" }}>
        <DataTable
          columns={leadColumns}
          data={leads}
          pagination
          progressPending={isLeadLoading}
        />
      </div>

      <Modal
        open={showQuotation}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box sx={styleForQuotation}>
          <div style={{ height: "260%" }}>
            <div style={{ padding: "5px", display: 'flex', justifyContent: 'flex-end', gap: "10px" }} >
              <Button onClick={handleExportToPDF} disabled={isQuotationScroll} color='primary' variant='contained'>
                EXPORT
              </Button>
              <Button onClick={handleQuotationScrollable} color='primary' variant='contained'>
                {isQuotationScroll ? 'MAKE UNSCROLLABLE' : 'MAKE SCROLLABLE'}
              </Button>
              <Button onClick={() => {
                setShowQuotation(false);
                setTempData({});
              }} color='error' variant='contained'>
                CANCEL
              </Button>
            </div>
            <div ref={componentRef} id='quotation' style={{ height: "98%", padding: '20px' }}>
              <Grid container sx={{ overflowX: 'auto', maxHeight: isQuotationScroll ? '600px' : '100%', overflowY: isQuotationScroll ? 'auto' : null, border: "1px solid black" }} >
                <Grid item xs={12} sx={{ backgroundColor: "#00308F", p: 1 }} display='flex' justifyContent='space-around'>
                  <Typography variant="h5" gutterBottom sx={{ color: "white", }}> QUOTATION</Typography>
                </Grid>

                <Grid item xs={12} display='flex' flexDirection='row' alignContent='center' justifyContent='center' sx={{ border: '1px solid black', mt: 1 }} >
                  <div style={{ width: '10%', padding: '10px' }}>
                    <img
                      src="/logo/logo_single.png"
                      alt="Logo"
                    />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'center', flexDirection: 'column', alignContent: 'center', width: '85%' }}>
                    <div style={{ textAlign: 'center' }}>
                      <Typography variant="h5" gutterBottom>MERIDIAN LOGISTICS SOLUTIONS</Typography>
                      <Typography variant="body2" gutterBottom >Flat No. 303, Madhuban Apartment, Near Vasaya Foods, BJS Corner, Wagholi, Pune, Tal- Haveli, Dist. - Pune,</Typography>
                      <Typography variant="body2" gutterBottom >Maharashtra, India, Pin – 412207, Ph: +91 7620199411, Email: info@meridianls.co.in, Website: www.meridianls.co.in</Typography>
                      <Typography variant="body2" gutterBottom >GSTIN – 27ABRFM5746K1ZH, STATE CODE – 27, PAN –ABRFM5746K</Typography>
                    </div>
                  </div>

                </Grid>


                <Grid item xs={12} container sx={{ p: 1 }}>

                  <Grid item xs={7} display='flex' justifyContent='flex-start'>
                    <Typography variant="subtitle1" gutterBottom sx={{ width: '180px' }} >
                      CLIENT NAME :
                    </Typography>
                    <Typography variant="body2" sx={{ marginLeft: '10px' }} gutterBottom >
                      {quotationView.name}
                    </Typography>
                  </Grid>

                  <Grid item xs={5} display='flex' justifyContent='flex-start'>
                    <Typography variant="subtitle1" gutterBottom sx={{ width: '130px' }} >
                      CLIENT CODE :
                    </Typography>
                    <Typography variant="body2" sx={{ marginLeft: '10px' }} gutterBottom >
                      {quotationView.clientCode ?? 'N/A'}
                    </Typography>
                  </Grid>

                  <Grid item xs={7} display='flex' justifyContent='flex-start'>
                    <Typography variant="subtitle1" gutterBottom sx={{ width: '180px' }} >
                      ADDRESS :
                    </Typography>
                    <Typography variant="body2" sx={{ marginLeft: '10px' }} gutterBottom >
                      {quotationView.clientAddress ? quotationView.clientAddress : 'N/A'}
                    </Typography>
                  </Grid>


                  <Grid item xs={5} display='flex' justifyContent='flex-start'>
                    <Typography variant="subtitle1" gutterBottom sx={{ width: '130px' }} >
                      GSTIN :
                    </Typography>
                    <Typography variant="body2" sx={{ marginLeft: '10px' }} gutterBottom >
                      {quotationView.clientGSTNumber ? quotationView.clientGSTNumber : 'N/A'}
                    </Typography>
                  </Grid>

                  <Grid item xs={7} display='flex' justifyContent='flex-start'>
                    <Typography variant="subtitle1" gutterBottom sx={{ width: '180px' }} >
                      CONTACT NUMBER :
                    </Typography>
                    <Typography variant="body2" sx={{ marginLeft: '10px' }} gutterBottom >
                      {quotationView.clientContactNumber ? quotationView.clientContactNumber : 'N/A'}
                    </Typography>
                  </Grid>

                  <Grid item xs={5} display='flex' justifyContent='flex-start'>
                    <Typography variant="subtitle1" gutterBottom sx={{ width: '130px' }} >
                      EMAIL :
                    </Typography>
                    <Typography variant="body2" sx={{ marginLeft: '10px' }} gutterBottom >
                      {quotationView.clientEmail ? quotationView.clientEmail : 'N/A'}
                    </Typography>

                  </Grid>

                  <Grid item xs={7} display='flex' justifyContent='flex-start'>
                    <Typography variant="subtitle1" gutterBottom sx={{ width: '180px' }} >
                      QUOTATION NO :
                    </Typography>
                    <Typography variant="body2" sx={{ marginLeft: '10px' }} gutterBottom >
                      {quotationView.quotationNo ? quotationView.quotationNo : 'N/A'}
                    </Typography>
                  </Grid>


                  <Grid item xs={5} display='flex' justifyContent='flex-start'>
                    <Typography variant="subtitle1" gutterBottom sx={{ width: '130px' }} >
                      DATE :
                    </Typography>
                    <Typography variant="body2" sx={{ marginLeft: '10px' }} gutterBottom >
                      {quotationView.date ? formatDateUTC(quotationView.date) : 'N/A'}
                    </Typography>
                  </Grid>
                </Grid>

                <Grid item xs={12} sx={{ backgroundColor: "#00308F", p: 0.1 }} display='flex' justifyContent='space-around'>
                  <Typography gutterBottom sx={{ color: "#00308F" }}> QUOTATION</Typography>
                </Grid>

                {/*   All Details  */}
                <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', gap: '5px', width: '100%', padding: '5px' }}>

                  <div style={{ width: '100%' }}>
                    <div style={{ display: 'flex', justifyContent: 'flex-start' }} >
                      <Typography variant="caption" gutterBottom sx={{ width: '110px' }} >
                        COMMODITY :
                      </Typography>
                      <Typography variant="caption" gutterBottom >
                        {quotationView.commodity ?? 'N/A'}
                      </Typography>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                      <Typography variant="caption" gutterBottom sx={{ width: '110px' }}>
                        NO. OF PKGS :
                      </Typography>
                      <Typography variant="caption" gutterBottom >
                        {quotationView.noOfPackages ?? 'N/A'}
                      </Typography>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                      <Typography variant="caption" gutterBottom sx={{ width: '110px' }}>
                        NET WEIGHT :
                      </Typography>

                      <Typography variant="caption" gutterBottom >
                        {quotationView.netWeight}
                      </Typography>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                      <Typography variant="caption" gutterBottom sx={{ width: '110px' }}>
                        GROSS WEIGHT :
                      </Typography>
                      <Typography variant="caption" gutterBottom >
                        {quotationView.grossWeight}
                      </Typography>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                      <Typography variant="caption" gutterBottom sx={{ width: '110px' }} >
                        CH. WT./ CBM :
                      </Typography>
                      <Typography variant="caption" gutterBottom >
                        {quotationView.cbm ?? 'N/A'}
                      </Typography>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                      <Typography variant="caption" gutterBottom sx={{ width: '110px' }}>
                        STACKABLE :
                      </Typography>
                      <Typography variant="caption" gutterBottom >
                        {quotationView.stackable ?? 'N/A'}
                      </Typography>
                    </div>
                  </div>

                  <div style={{ width: '100%' }} >

                    <div style={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center' }}>
                      <Typography variant="caption" gutterBottom sx={{ width: '80px' }} >
                        INCO TERM :
                      </Typography>
                      <Typography variant="caption" gutterBottom >
                        {quotationView.incoTerm ?? 'N/A'}
                      </Typography>
                    </div>


                    <div style={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center' }}>
                      <Typography variant="caption" gutterBottom sx={{ width: '80px' }} >
                        MODE :
                      </Typography>
                      <Typography variant="caption" gutterBottom >
                        {quotationView.mode ?? 'N/A'}
                      </Typography>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center' }}>
                      <Typography variant="caption" gutterBottom sx={{ width: '80px' }} >
                        PICK UP :
                      </Typography>

                      <Typography variant="caption" gutterBottom >
                        {quotationView.pickUpAddress ?? 'N/A'}
                      </Typography>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center' }}>
                      <Typography variant="caption" gutterBottom sx={{ width: '80px' }} >
                        POL :
                      </Typography>

                      <Typography variant="caption" gutterBottom >
                        {quotationView.pol ?? 'N/A'}
                      </Typography>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center' }}>
                      <Typography variant="caption" gutterBottom sx={{ width: '80px' }} >
                        POD :
                      </Typography>

                      <Typography variant="caption" gutterBottom >
                        {quotationView.pod ?? 'N/A'}
                      </Typography>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center' }}>
                      <Typography variant="caption" gutterBottom sx={{ width: '80px' }} >
                        DELIVERY :
                      </Typography>

                      <Typography variant="caption" gutterBottom >
                        {quotationView.deliveryAddress ?? 'N/A'}
                      </Typography>

                    </div>
                  </div>

                  <div style={{ width: '100%' }} >
                    <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                      <Typography variant="caption" gutterBottom sx={{ width: '100px' }} >
                        TRADE TYPE :
                      </Typography>

                      <Typography variant="caption" gutterBottom style={{ wordWrap: 'break-word' }} >
                        {quotationView.tradeType ?? 'N/A'}
                      </Typography>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                      <Typography variant="caption" gutterBottom sx={{ width: '100px' }} >
                        CARRIER :
                      </Typography>
                      <Typography variant="caption" gutterBottom >
                        {quotationView.carrier ?? 'N/A'}
                      </Typography>
                    </div>


                    <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                      <Typography variant="caption" gutterBottom sx={{ width: '100px' }} >
                        CUT OFF :
                      </Typography>
                      <Typography variant="caption" gutterBottom >
                        {quotationView.cutOffDate ? formatDateUTC(quotationView.cutOffDate) : 'N/A'}
                      </Typography>
                    </div>


                    <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                      <Typography variant="caption" gutterBottom sx={{ width: '100px' }} >
                        ETD :
                      </Typography>
                      <Typography variant="caption" gutterBottom >
                        {quotationView.etd ? formatDateUTC(quotationView.etd) : 'N/A'}
                      </Typography>
                    </div>


                    <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                      <Typography variant="caption" gutterBottom sx={{ width: '100px' }} >
                        ETA :
                      </Typography>
                      <Typography variant="caption" gutterBottom >
                        {quotationView.eta ? formatDateUTC(quotationView.eta) : 'N/A'}
                      </Typography>
                    </div>


                    <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                      <Typography variant="caption" gutterBottom sx={{ width: '100px' }} >
                        TRANSIT TIME :
                      </Typography>
                      <Typography variant="caption" gutterBottom >
                        {quotationView.tt ? `${quotationView.tt} Days` : 'N/A'}
                      </Typography>
                    </div>

                  </div>
                </div>


                <Grid item xs={12} sx={{ backgroundColor: "#00308F", p: 0.1 }} display='flex' justifyContent='space-around'>
                  <Typography gutterBottom sx={{ color: "#00308F" }}> QUOTATION</Typography>
                </Grid>

                <Grid item xs={12} sx={{ p: 1 }}>
                  <DataTable
                    columns={overheadQuotationViewColumn}
                    data={quotationView.overheads}
                  />
                </Grid>

                <Grid item xs={12} sx={{ backgroundColor: "#00308F", p: 0.1 }} display='flex' justifyContent='space-around'>
                  <Typography gutterBottom sx={{ color: "#00308F" }}> QUOTATION</Typography>
                </Grid>
                <Grid item xs={3} sx={{ pl: 1 }}>
                  <Typography variant='body2'>TOTAL AMOUNT :</Typography>
                </Grid>
                <Grid item xs={9} display='flex' justifyContent='flex-end' sx={{ pr: 1 }}>
                  <Typography variant='body1' style={{ fontWeight: 'bold' }}>{quotationView.totalAmount ? `Rs. ${quotationView.totalAmount}/-` : '-'}</Typography>
                </Grid>
                <Grid item xs={12}>
                  <Divider />
                </Grid>
                <Grid item xs={3} sx={{ pl: 1 }}>
                  <Typography variant='body2'>ESTIMATED AMOUNT IN WORDS :</Typography>
                </Grid>
                <Grid item xs={9} sx={{ pl: 1 }} display='flex' justifyContent='flex-end'>
                  <Typography variant='body1'> {quotationView.totalAmount ? amountInWords(quotationView.totalAmount) : '-'}</Typography>
                </Grid>
                <Grid item xs={12} sx={{ backgroundColor: "#00308F", p: 0.1 }} display='flex' justifyContent='space-around'>
                  <Typography gutterBottom sx={{ color: "#00308F" }}> QUOTATION</Typography>
                </Grid>
                <Grid item container xs={12} sx={{ pl: 1 }} display='flex' justifyContent='center'>
                  <Grid item xs={12}> <Typography variant='body2'>TERMS & CONDITIONS :</Typography></Grid>
                </Grid>

                {quotationView.termsAndConditions.length > 0 &&
                  <Grid item xs={12}>
                    <List>
                      {quotationView.termsAndConditions.map((term, index) => (
                        <React.Fragment key={index}>
                          <ListItem>
                            <ListItemText primary={`${index + 1}. ${term.toUpperCase()}`} />
                          </ListItem>
                          {index !== terms.length - 1 && <Divider />} {/* Add divider for all except the last item */}
                        </React.Fragment>
                      ))}
                    </List>
                  </Grid>
                }
                <Grid item xs={12} sx={{ backgroundColor: "#00308F", p: 0.1 }} display='flex' justifyContent='space-around'>
                  <Typography gutterBottom sx={{ color: "#00308F" }}> QUOTATION</Typography>
                </Grid>
                <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'flex-end', height: "100px", alignItems: "end" }}>
                  <Typography gutterBottom variant='body1' sx={{ pr: 3 }}>SEAL & SIGNATURE</Typography>
                </Grid>
                <Grid item xs={12} sx={{ backgroundColor: "#00308F", p: 1 }} display='flex' justifyContent='space-around'>
                  <Typography gutterBottom sx={{ color: "white" }}> INTEGRAL SOLUTION FOR INTERNATIONAL FREIGHT FORWARDING</Typography>
                </Grid>
              </Grid>
            </div>
            {/* <div style={{ padding: "5px", display: 'flex', justifyContent: 'flex-end', gap: "10px" }} >
              <Button onClick={
                // handlePrint(null, () => componentRef.current);
                () => {
                  const printWindow = window.open('', '_blank');
                  if (printWindow) {
                    printWindow.document.write('<html><head><title>QUOTATION</title></head><body>');
                    printWindow.document.write(componentRef.current.innerHTML);
                    printWindow.document.write('</body></html>');
                    printWindow.document.close();
                    printWindow.print();
                  } else {
                    alert('Popup Blocker is enabled! Please allow popups for this site.');
                  }
                }
              } color='primary' variant='contained'>
                Export
              </Button>
              <Button onClick={() => {
                setShowQuotation(false);
                setTempData({});
              }} color='error'>
                CANCEL
              </Button>
            </div> */}
          </div>

        </Box>

      </Modal>

      {/* Dialog For Delete */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
        <DialogTitle>Remove Lead</DialogTitle>
        <DialogContent>
          Are you sure you want to delete this lead?
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>CANCEL</Button>
          <Button onClick={handleConfirmDelete} variant="contained" color="error">
            DELETE
          </Button>
        </DialogActions>
      </Dialog>


      <Modal open={existingTermsModal}>
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '70%',
            bgcolor: 'background.paper',
            boxShadow: 24,
            borderRadius: '10px',
            p: 2,
          }}
        >
          <Typography variant="h6" gutterBottom>
            SELECT EXISTING TERMS
          </Typography>
          <List style={{ maxHeight: '300px', overflow: 'auto', border: '1px solid black', borderRadius: '10px', marginTop: "20px", marginBottom: "20px" }}>
            {existingTerms.map((term, index) => (
              <React.Fragment key={index}>
                <ListItem onClick={() => addExistingTerm(term)} style={{ cursor: 'pointer' }}>
                  <ListItemText primary={`${index + 1}. ${term.toUpperCase()}`} />
                </ListItem>
                {index !== existingTerms.length - 1 && <Divider />}
              </React.Fragment>
            ))}
          </List>
          {
            existingTerms.length &&
            <Typography variant="caption" gutterBottom>
              Note: Please click on the terms to add them.
            </Typography>
          }

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>

            <Button color='error' variant='contained' onClick={() => setExistingTermsModal(false)}>
              CLOSE
            </Button>
          </div>
        </Box>
      </Modal>


    </Container >
  );
}
