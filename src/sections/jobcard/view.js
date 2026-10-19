// @mui
import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
// components
import { useSettingsContext } from 'src/components/settings';
import { Button, Modal, Divider, Grid, MenuItem, Box, Container, Typography, Menu, List, ListItem, ListItemText, FormControl, InputLabel, Select, TextField, Dialog, DialogTitle, DialogContent, DialogActions, Checkbox, FormGroup, FormControlLabel } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { amountInWords } from 'src/utils/common';
import axios, { endpoints } from 'src/utils/axios';
import { enqueueSnackbar } from 'notistack';
import DataTable from 'react-data-table-component';
import html2canvas from 'html2canvas';
import JsPDF from 'jspdf';
import { paths } from 'src/routes/paths';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers';
import { useAuthContext } from 'src/auth/hooks';
import { useServerTable } from 'src/hooks/use-server-table';
import * as XLSX from 'xlsx';
import 'jspdf-autotable';
import { saveAs } from 'file-saver';
import { filter } from 'lodash';
// Import the UTC plugin
dayjs.extend(utc);

// ----------------------------------------------------------------------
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


const statusMap = {
  'PreShipmentDoc': 'PRE SHIPMENT DOC',
  'PickedUp': 'PICKED UP',
  'InTransitOrigin': 'IN TRANSIT TO ORIGIN',
  'ClearanceatOriginPort': 'CLEARANCE AT ORIGIN PORT',
  'InTransitOverseas': 'IN TRANSIT OVERSEAS',
  'ClearanceatDestinationPort': 'CLEARANCE AT DESTINATION PORT',
  'InTransitDestination': 'IN TRANSIT DESTINATION',
  'Delivered': 'DELIVERED',
};


const formatDateUTC = (dateValue) => dayjs(dateValue).format('DD/MM/YYYY');

const JOB_CARD_LIST_COLUMNS_KEY = 'meridian_jobcard_list_visible_columns';

const getShipmentStatusLabel = (row) => {
  const statuses = row?.shipmentId?.statuses;
  if (statuses?.length) {
    return statusMap[statuses[statuses.length - 1].value] || 'N/A';
  }
  return 'N/A';
};

const dateFunction = (dateValue) => (dateValue ? dayjs(dateValue).format('DD/MM/YYYY') : 'N/A');

const JOB_CARD_COLUMN_OPTIONS = [
  { id: 'index', label: '#', defaultVisible: true, width: '70px', sortable: true, getValue: (item, index) => index + 1, tableSelector: (row) => row.index },
  { id: 'trackingNo', label: 'TRACKING NO.', defaultVisible: true, width: '150px', sortable: true, getValue: (item) => item?.trackingNumber, tableSelector: (row) => row.trackingNumber },
  { id: 'jobcardNo', label: 'JOBCARD NO.', defaultVisible: true, width: '150px', sortable: true, getValue: (item) => item?.number, tableSelector: (row) => row.number },
  { id: 'jobDate', label: 'JOB DATE', defaultVisible: false, sortable: true, getValue: (item) => dateFunction(item?.date) },
  { id: 'clientName', label: 'CLIENT NAME', defaultVisible: true, width: '250px', sortable: true, wrap: true, allowOverflow: true, getValue: (item) => item?.leadId?.name, tableSelector: (row) => row.leadId?.name?.toUpperCase() },
  { id: 'jobcardStatus', label: 'JOBCARD STATUS', defaultVisible: false, sortable: true, getValue: (item) => item?.status || 'N/A' },
  { id: 'inquiryNumber', label: 'INQUIRY NUMBER', defaultVisible: false, getValue: (item) => item?.leadId?.inquiry?.number },
  { id: 'inquiryPlace', label: 'INQUIRY PLACE', defaultVisible: false, getValue: (item) => item?.leadId?.inquiry?.place },
  { id: 'inquirySource', label: 'INQUIRY SOURCE', defaultVisible: false, getValue: (item) => item?.leadId?.inquiry?.source },
  { id: 'inquiryDate', label: 'INQUIRY DATE', defaultVisible: false, getValue: (item) => dateFunction(item?.leadId?.inquiry?.date) },
  { id: 'commodity', label: 'COMMODITY', defaultVisible: false, getValue: (item) => item?.leadId?.inquiry?.form?.commodity },
  { id: 'hsCode', label: 'HS CODE', defaultVisible: false, getValue: (item) => item?.leadId?.inquiry?.form?.hsCode },
  { id: 'pickupDate', label: 'PICKUP DATE', defaultVisible: false, getValue: (item) => dateFunction(item?.pickupDate) },
  { id: 'deliveryDate', label: 'DELIVERY DATE', defaultVisible: false, getValue: (item) => dateFunction(item?.deliveryDate) },
  { id: 'quotationNumber', label: 'QUOTATION NUMBER', defaultVisible: false, getValue: (item) => item?.quotation?.number },
  { id: 'quotationAddress', label: 'QUOTATION ADDRESS', defaultVisible: false, getValue: (item) => item?.quotationAddress },
  { id: 'shipmentType', label: 'SHIPMENT TYPE', defaultVisible: false, getValue: (item) => item?.shipmentType },
  { id: 'shipmentSubType', label: 'SHIPMENT SUB TYPE', defaultVisible: false, getValue: (item) => item?.shipmentSubType },
  { id: 'importerName', label: 'IMPORTER NAME', defaultVisible: false, getValue: (item) => item?.importerName },
  { id: 'importerAddress', label: 'IMPORTER ADDRESS', defaultVisible: false, getValue: (item) => item?.importerAddress },
  { id: 'supplierName', label: 'SUPPLIER NAME', defaultVisible: false, getValue: (item) => item?.supplierName },
  { id: 'supplierAddress', label: 'SUPPLIER ADDRESS', defaultVisible: false, getValue: (item) => item?.supplierAddress },
  { id: 'exporterName', label: 'EXPORTER NAME', defaultVisible: false, getValue: (item) => item?.exporterName },
  { id: 'exporterAddress', label: 'EXPORTER ADDRESS', defaultVisible: false, getValue: (item) => item?.exporterAddress },
  { id: 'consigneeName', label: 'CONSIGNEE NAME', defaultVisible: false, getValue: (item) => item?.consigneeName },
  { id: 'consigneeAddress', label: 'CONSIGNEE ADDRESS', defaultVisible: false, getValue: (item) => item?.consigneeAddress },
  { id: 'mawbNo', label: 'MAWB NUMBER', defaultVisible: false, getValue: (item) => item?.mawbNo },
  { id: 'hawbNo', label: 'HAWB NUMBER', defaultVisible: false, getValue: (item) => item?.hawbNo },
  { id: 'awbNo', label: 'AWB NUMBER', defaultVisible: false, getValue: (item) => item?.awbNo },
  { id: 'mblNo', label: 'MBL NUMBER', defaultVisible: false, getValue: (item) => item?.mblNo },
  { id: 'mblDate', label: 'MBL DATE', defaultVisible: false, getValue: (item) => dateFunction(item?.mblDate) },
  { id: 'hblNo', label: 'HBL NUMBER', defaultVisible: false, getValue: (item) => item?.hblNo },
  { id: 'hblDate', label: 'HBL DATE', defaultVisible: false, getValue: (item) => dateFunction(item?.hblDate) },
  { id: 'docketNo', label: 'DOCKET NUMBER', defaultVisible: false, getValue: (item) => item?.docketNo },
  { id: 'carrierFlight', label: 'CARRIER FLIGHT', defaultVisible: false, getValue: (item) => item?.carrierFlight },
  { id: 'vesselName', label: 'VESSEL NAME', defaultVisible: false, getValue: (item) => item?.vesselName },
  { id: 'airplaneNumber', label: 'AIRPLANE NUMBER', defaultVisible: false, getValue: (item) => item?.airplaneNumber },
  { id: 'billOfEntryNo', label: 'BILL OF ENTRY NUMBER', defaultVisible: false, getValue: (item) => item?.billOfEntryNo },
  { id: 'billOfEntryDate', label: 'BILL OF ENTRY DATE', defaultVisible: false, getValue: (item) => dateFunction(item?.billOfEntryDate) },
  { id: 'shippingBillNo', label: 'SHIPPING BILL NUMBER', defaultVisible: false, getValue: (item) => item?.shippingBillNo },
  { id: 'shippingBillDate', label: 'SHIPPING BILL DATE', defaultVisible: false, getValue: (item) => dateFunction(item?.shippingBillDate) },
  { id: 'inwardNo', label: 'INWARD NO.', defaultVisible: false, getValue: (item) => item?.inwardNo },
  { id: 'inwardDate', label: 'INWARD DATE', defaultVisible: false, getValue: (item) => dateFunction(item?.inwardDate) },
  { id: 'sealNo', label: 'SEAL NUMBER', defaultVisible: false, getValue: (item) => item?.sealNo },
  { id: 'splrNo', label: 'SUPPLIER INVOICE NO.', defaultVisible: false, getValue: (item) => item?.splrNo },
  { id: 'splrDate', label: 'SPLR DATE', defaultVisible: false, getValue: (item) => dateFunction(item?.splrDate) },
  { id: 'overseasCompany', label: 'OVERSEAS AGENT COMPANY NAME', defaultVisible: false, getValue: (item) => item?.overseasAgent?.companyName },
  { id: 'overseasContact', label: 'OVERSEAS AGENT CONTACT PERSON NAME', defaultVisible: false, getValue: (item) => item?.overseasAgent?.contactPersonName },
  { id: 'overseasPhone', label: 'OVERSEAS AGENT CONTACT PERSON NUMBER', defaultVisible: false, getValue: (item) => item?.overseasAgent?.contactPersonNumber },
  { id: 'overseasEmail', label: 'OVERSEAS AGENT CONTACT PERSON EMAIL', defaultVisible: false, getValue: (item) => item?.overseasAgent?.contactPersonEmail },
  { id: 'overseasCountry', label: 'OVERSEAS AGENT COUNTRY', defaultVisible: false, getValue: (item) => item?.overseasAgent?.country },
  { id: 'overseasAddress', label: 'OVERSEAS AGENT COMPANY ADDRESS', defaultVisible: false, getValue: (item) => item?.overseasAgent?.companyAddress },
  { id: 'transportCompany', label: 'TRANSPORT AGENT COMPANY NAME', defaultVisible: false, getValue: (item) => item?.transport?.companyName },
  { id: 'transportContact', label: 'TRANSPORT AGENT CONTACT PERSON NAME', defaultVisible: false, getValue: (item) => item?.transport?.contactPersonName },
  { id: 'transportPhone', label: 'TRANSPORT AGENT CONTACT PERSON NUMBER', defaultVisible: false, getValue: (item) => item?.transport?.contactPersonNumber },
  { id: 'transportEmail', label: 'TRANSPORT AGENT CONTACT PERSON EMAIL', defaultVisible: false, getValue: (item) => item?.transport?.contactPersonEmail },
  { id: 'transportCity', label: 'TRANSPORT AGENT CITY', defaultVisible: false, getValue: (item) => item?.transport?.city },
  { id: 'transportCountry', label: 'TRANSPORT AGENT COUNTRY', defaultVisible: false, getValue: (item) => item?.transport?.country },
  { id: 'transportAddress', label: 'TRANSPORT AGENT COMPANY ADDRESS', defaultVisible: false, getValue: (item) => item?.transport?.companyAddress },
  { id: 'shipmentStatus', label: 'SHIPMENT STATUS', defaultVisible: true, sortable: true, wrap: true, allowOverflow: true, getValue: (item) => getShipmentStatusLabel(item), tableSelector: (row) => getShipmentStatusLabel(row) },
  { id: 'createdOn', label: 'CREATED ON', defaultVisible: true, width: '150px', sortable: true, getValue: (item) => dateFunction(item?.createdAt), tableSelector: (row) => formatDateUTC(row.createdAt) },
];

const ALL_JOB_CARD_COLUMN_IDS = JOB_CARD_COLUMN_OPTIONS.map((col) => col.id);

const DEFAULT_VISIBLE_JOB_CARD_COLUMNS = JOB_CARD_COLUMN_OPTIONS
  .filter((col) => col.defaultVisible)
  .map((col) => col.id);

/** Keep visible columns in the same order as JOB_CARD_COLUMN_OPTIONS (fixed positions). */
const sortColumnIdsByMasterOrder = (ids) =>
  ALL_JOB_CARD_COLUMN_IDS.filter((id) => ids.includes(id));

const loadVisibleJobCardColumns = () => {
  try {
    const raw = localStorage.getItem(JOB_CARD_LIST_COLUMNS_KEY);
    if (!raw) return DEFAULT_VISIBLE_JOB_CARD_COLUMNS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || !parsed.length) return DEFAULT_VISIBLE_JOB_CARD_COLUMNS;
    const validIds = new Set(ALL_JOB_CARD_COLUMN_IDS);
    const filtered = parsed.filter((id) => validIds.has(id));
    const ordered = sortColumnIdsByMasterOrder(filtered);
    return ordered.length ? ordered : DEFAULT_VISIBLE_JOB_CARD_COLUMNS;
  } catch {
    return DEFAULT_VISIBLE_JOB_CARD_COLUMNS;
  }
};

export default function JobcardView() {
  // For Delete Customer
  const [openDialog, setOpenDialog] = useState(false);
  const [startDate, setStartDate] = useState(dayjs().startOf('month'));
  const [endDate, setEndDate] = useState(dayjs().endOf('day'));

  const handleStartDateChange = (date) => {
    setStartDate(date);
  };

  const handleEndDateChange = (date) => {
    setEndDate(date);
  };
  const settings = useSettingsContext();
  const navigate = useNavigate();
  const { user } = useAuthContext();
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchQuery.trim()), 400);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Paginated, filtered and sorted on the server; only the visible page is loaded
  const { refresh: fetchData, fetchAll, tableProps } = useServerTable(
    endpoints.jobcard.list,
    {
      search: debouncedSearch,
      startDate: startDate ? dayjs(startDate).startOf('day').toISOString() : undefined,
      endDate: endDate ? dayjs(endDate).endOf('day').toISOString() : undefined,
    },
    { errorMessage: 'Failed to fetch jobcards!' }
  );
  const [isQuotationScroll, setIsQuotationScroll] = useState(false);
  const [invoiceModal, setInvoiceModal] = useState(false);
  const [invoiceDetails, setInvoiceDetails] = useState({
    invoiceDate: null,
    gstNumber: ''
  });
  const [visibleColumnIds, setVisibleColumnIds] = useState(loadVisibleJobCardColumns);
  const [columnPickerOpen, setColumnPickerOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem(JOB_CARD_LIST_COLUMNS_KEY, JSON.stringify(visibleColumnIds));
  }, [visibleColumnIds]);

  const handleInvoiceSubmit = () => {
    // Redirect toinvoice page
    const routeWithState = { state: { ...tempData } }
    navigate(paths.dashboard.invoiceView, routeWithState)
  };

  const handleCancelInvoiceModal = () => {
    setInvoiceDetails({
      invoiceDate: null,
      gstNumber: ''
    });
    setInvoiceModal(false);
  }

  // For Actions Dropdown
  const [anchorEl, setAnchorEl] = useState(null);
  const openMenu = Boolean(anchorEl);

  // Temporary State
  const [tempData, setTempData] = useState({});
  const [termsModal, setTermsModal] = useState(false);
  const [terms, setTerms] = useState([]);
  const [newTerm, setNewTerm] = useState('');

  const [existingTermsModal, setExistingTermsModal] = useState(false);
  const [existingTerms, setExistingTerms] = useState([]); // Sample existing terms


  const logo = (
    <Box
      component="img"
      src="/logo/logo_single.svg"
      sx={{ width: 60, height: 60, cursor: 'pointer', }}
    />
  );

  //  For Jobcard modal state 
  const [jobcardModal, setJobcardModal] = useState(false);
  const [jobcardData, setJobcardData] = useState({});


  const addTerm = () => {
    if (newTerm.trim() !== '') {
      // Check if the term already exists in the list
      if (!terms.includes(newTerm.trim())) {
        setTerms([...terms, newTerm.trim()]);
      } else {
        // If the term already exists, display a message or handle it as desired
        console.log('Term already exists');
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
      console.log('Term already exists');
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

  const handleAddCondtions = async () => {

    axios.post(endpoints.terms.add, { terms, id: tempData._id })
      .then((res) => {
        enqueueSnackbar('Terms Added successfully!', { variant: 'success' });
        setTerms([]);
        setNewTerm('');
        setTermsModal(false);
        setTempData({});
        fetchData();
      }).catch((err) => {
        enqueueSnackbar(err.error || 'Something Went Wrong!', { variant: 'error' });
      })
  };

  // List rows only carry the columns shown in the table; row actions need the full jobcard
  const [isTempDataFull, setIsTempDataFull] = useState(false);
  const actionRowId = useRef(null);

  const openRowActions = async (event, row) => {
    setAnchorEl(event.currentTarget);
    setTempData(row);
    setIsTempDataFull(false);
    actionRowId.current = row._id;
    try {
      const response = await axios.post(endpoints.jobcard.details, { id: row._id });
      // Only apply if the menu is still open for this same row
      if (actionRowId.current !== row._id) return;
      setTempData({ ...response.data.data, index: row.index });
      setIsTempDataFull(true);
    } catch (err) {
      if (actionRowId.current === row._id) {
        enqueueSnackbar('Failed to load jobcard details!', { variant: 'error' });
      }
    }
  };

  const closeRowActions = () => {
    actionRowId.current = null;
    setAnchorEl(null);
    setTempData({});
  };

  const fetchTerms = async () => {

    try {

      const response = await axios.post(endpoints.terms.list);
      if (response) {
        console.log({ response });
        setExistingTerms(response.data.data.map((term) => term.name));
      }
    } catch (err) {
      enqueueSnackbar('Failed to fetch jobcards!', { variant: 'error' });
    }
  };

  useEffect(() => {
    fetchTerms();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);


  const handleQuotationScrollable = () => {
    setIsQuotationScroll(!isQuotationScroll);
  }
  const handleEditDetails = () => {
    setAnchorEl(null);
    // Redirection to Job Card page
    const routeWithState = { state: tempData, }
    navigate(paths.dashboard.internationalGroup.updateJobcard, routeWithState);
  };

  const handleViewQuotation = () => {
    setAnchorEl(null);
    setIsQuotationScroll(false);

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
    console.log({ tempData });

    const subtotalAmount = newOverheads.reduce((sum, obj) => sum + parseFloat(obj.subtotalAmount), 0);
    const gstAmount = newOverheads.reduce((sum, obj) => sum + parseFloat(obj.gstAmount), 0);
    const totalAmount = newOverheads.reduce((sum, obj) => sum + parseFloat(obj.totalAmount), 0);
    setQuotationView((prev) => ({
      ...prev,
      name: tempData.leadId.name,
      clientCode: tempData.quotation.clientCode,
      quotationNo: tempData.quotation.number,
      date: tempData.quotation.date,
      commodity: tempData.inquiry.form.commodity,
      noOfPackages: tempData.inquiry.form.numberOfPackages,
      netWeight: tempData.inquiry.form.totalNetWeight,
      grossWeight: tempData.inquiry.form.totalGrossWeight,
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

  const handleJobcardView = () => {
    setAnchorEl(null);
    setIsQuotationScroll(false);
    setJobcardData(tempData);
    console.log({ tempData })
    setJobcardModal(true);
  }

  // Quotation
  const [showQuotation, setShowQuotation] = useState(false);
  const [quotationView, setQuotationView] = useState({
    name: '',
    clientCode: '',
    address: '',
    gst: '',
    contactNumber: '',
    email: '',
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

  const overheadQuotationViewColumn = [
    {
      name: 'S. NO.',
      selector: (row, index) => index + 1,
      center: 'true',
      width: '70px'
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
  ];

  const handleConfirmDeleteJobCard = async () => {
    try {
      setAnchorEl(null);
      const response = await axios.post(endpoints.jobcard.delete, { id: tempData._id });
      if (response.data.status) {
        enqueueSnackbar('Jobcard Deleted Successfully!', { variant: 'success' });
        fetchData();
        setOpenDialog(false);
        setTempData(false)
      }
    } catch (err) {
      enqueueSnackbar(err.error || 'Failed to delete jobcard!', { variant: 'error' });
    }
  }


  const columnOptionMap = useMemo(
    () => new Map(JOB_CARD_COLUMN_OPTIONS.map((col) => [col.id, col])),
    []
  );

  const visibleColumnOptions = useMemo(
    () => visibleColumnIds.map((id) => columnOptionMap.get(id)).filter(Boolean),
    [visibleColumnIds, columnOptionMap]
  );

  const handleToggleColumn = useCallback((id) => {
    setVisibleColumnIds((prev) => {
      if (prev.includes(id)) {
        const next = prev.filter((colId) => colId !== id);
        return next.length ? next : prev;
      }
      return sortColumnIdsByMasterOrder([...prev, id]);
    });
  }, []);

  const handleSelectAllColumns = useCallback(() => {
    setVisibleColumnIds(ALL_JOB_CARD_COLUMN_IDS);
  }, []);

  const handleResetColumns = useCallback(() => {
    setVisibleColumnIds(DEFAULT_VISIBLE_JOB_CARD_COLUMNS);
  }, []);

  const columns = useMemo(() => {
    const dataColumns = visibleColumnOptions.map((col) => {
      const columnConfig = {
        name: col.label,
        selector: col.tableSelector
          ? col.tableSelector
          : (row) => col.getValue(row, (row.index ?? 1) - 1) ?? 'N/A',
        sortable: Boolean(col.sortable),
        // Sorting happens on the server, keyed by column id
        sortField: col.id,
      };
      if (col.width) columnConfig.width = col.width;
      if (col.wrap) columnConfig.wrap = col.wrap;
      if (col.allowOverflow) columnConfig.allowOverflow = col.allowOverflow;
      return columnConfig;
    });

    return [
      ...dataColumns,
      {
        name: 'ACTIONS',
        center: true,
        cell: (row) => (
          <>
            <Button
              color="info"
              variant="outlined"
              onClick={(event) => openRowActions(event, row)}
            >
              ACTION
            </Button>
            <Menu
              id="basic-menu"
              anchorEl={anchorEl}
              open={openMenu}
              onClose={closeRowActions}
              MenuListProps={{
                'aria-labelledby': 'basic-button',
              }}
            >
              {tempData && !tempData.invoiceCreated && (
                <>
                  <MenuItem disabled={!isTempDataFull} onClick={() => handleInvoiceSubmit()}>MAKE INVOICE</MenuItem>
                  <MenuItem disabled={!isTempDataFull} onClick={() => handleEditDetails()}>UPDATE</MenuItem>
                </>
              )}
              <MenuItem disabled={!isTempDataFull} onClick={() => handleViewQuotation()}>VIEW QUOTATION</MenuItem>
              <MenuItem disabled={!isTempDataFull} onClick={() => handleJobcardView()}>VIEW JOBCARD</MenuItem>
              {user?.roleId?.name === 'ADMIN' && (
                <MenuItem
                  onClick={() => {
                    setAnchorEl(null);
                    setOpenDialog(true);
                  }}
                >
                  DELETE
                </MenuItem>
              )}
            </Menu>
          </>
        ),
      },
    ];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visibleColumnOptions, anchorEl, openMenu, tempData, isTempDataFull, user]);

  const handleDownloadExcel = useCallback(async () => {
    let list;
    try {
      // All rows matching the current search/date filters, not just the visible page
      list = await fetchAll();
    } catch (err) {
      enqueueSnackbar('Failed to fetch jobcards!', { variant: 'error' });
      return;
    }
    if (list.length === 0) {
      enqueueSnackbar('No data available!', { variant: 'error' });
      return;
    }

    const excelData = list.map((item, index) => {
      const row = {};
      visibleColumnOptions.forEach((col) => {
        row[col.label] = col.getValue(item, index) ?? 'N/A';
      });
      return row;
    });

    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.json_to_sheet(excelData);
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Job Cards');
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const dataBlob = new Blob([excelBuffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8',
    });
    saveAs(dataBlob, 'job_cards.xlsx');
  }, [fetchAll, visibleColumnOptions]);


  const handleExportToPDF = async (type) => {
    const element = document.getElementById(type);
    if (!element) {
      enqueueSnackbar('Unable to export PDF', { variant: 'error' });
      return;
    }

    const isJobcard = type === 'jobcard';
    const previousStyles = {
      height: element.style.height,
      maxHeight: element.style.maxHeight,
      overflow: element.style.overflow,
      overflowY: element.style.overflowY,
      width: element.style.width,
    };

    const expandedNodes = [element, ...element.querySelectorAll('*')]
      .filter((node) => node instanceof HTMLElement)
      .map((node) => ({
        node,
        height: node.style.height,
        maxHeight: node.style.maxHeight,
        overflow: node.style.overflow,
        overflowY: node.style.overflowY,
      }));

    expandedNodes.forEach(({ node }) => {
      node.style.height = 'auto';
      node.style.maxHeight = 'none';
      node.style.overflow = 'visible';
      node.style.overflowY = 'visible';
    });

    if (isJobcard) {
      element.style.width = '1300px';
    } else if (type === 'quotation-wrapper') {
      element.style.width = '1000px';
    }

    try {
      await new Promise((resolve) => requestAnimationFrame(() => resolve()));

      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        width: element.scrollWidth,
        height: element.scrollHeight,
        windowWidth: element.scrollWidth,
        windowHeight: element.scrollHeight,
      });

      const imgData = canvas.toDataURL('image/png');

      // Single page sized to full content — width drives height (aspect ratio preserved)
      const PX_TO_MM = 25.4 / 96;
      const widthScale = 0.9;
      const pdfWidth = element.scrollWidth * PX_TO_MM * widthScale;
      const pdfHeight = element.scrollHeight * PX_TO_MM * widthScale;

      const doc = new JsPDF({
        unit: 'mm',
        format: [pdfWidth, pdfHeight],
        orientation: pdfWidth > pdfHeight ? 'landscape' : 'portrait',
      });

      doc.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);

      const docName = type === 'quotation-wrapper' ? 'quotation.pdf' : 'jobcard.pdf';
      doc.save(docName);
    } catch (error) {
      console.error('Error exporting to PDF:', error);
      enqueueSnackbar('Failed to export PDF', { variant: 'error' });
    } finally {
      expandedNodes.forEach(({ node, height, maxHeight, overflow, overflowY }) => {
        node.style.height = height;
        node.style.maxHeight = maxHeight;
        node.style.overflow = overflow;
        node.style.overflowY = overflowY;
      });
      element.style.width = previousStyles.width;
    }
  };


  return (
    <Container maxWidth={settings.themeStretch ? false : 'xl'}>
      <Typography variant="h4"> JOB CARDS </Typography>

      <div style={{ marginTop: '20px', marginBottom: '20px', display: 'flex', flexDirection: 'row', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', flexDirection: 'row', gap: '10px' }}>

          <TextField
            label='SEARCH CLIENT NAME'
            value={searchQuery}
            size='small'
            onChange={(e) => setSearchQuery(e.target.value)}
            variant='outlined'
          />

          <LocalizationProvider dateAdapter={AdapterDayjs} >
            <Box sx={{ display: 'flex', flexDirection: 'row', gap: '10px', alignItems: 'center' }}>
              <DatePicker
                label="FROM"
                format='DD/MM/YYYY'
                value={startDate}
                slotProps={{ textField: { size: 'small' } }}
                onChange={handleStartDateChange}
                renderInput={(props) => <TextField {...props} />}
              />
              <Typography>-</Typography>
              <DatePicker
                label="TO"
                format='DD/MM/YYYY'
                value={endDate}
                slotProps={{ textField: { size: 'small' } }}
                onChange={handleEndDateChange}
                renderInput={(props) => <TextField {...props} />}
              />
            </Box>
          </LocalizationProvider>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <Button variant='outlined' color='primary' onClick={() => setColumnPickerOpen(true)}>
            SELECT COLUMNS
          </Button>
          <Button variant='outlined' color='primary' onClick={handleDownloadExcel}>
            DOWNLOAD AS EXCEL
          </Button>
        </div>
      </div>

      <Dialog open={columnPickerOpen} onClose={() => setColumnPickerOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Select columns</DialogTitle>
        <DialogContent dividers>
          <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
            <Button size="small" variant="outlined" onClick={handleSelectAllColumns}>
              Select all
            </Button>
            <Button size="small" variant="outlined" onClick={handleResetColumns}>
              Reset to default
            </Button>
          </Box>
          <FormGroup sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 0.5 }}>
            {JOB_CARD_COLUMN_OPTIONS.map((col) => (
              <FormControlLabel
                key={col.id}
                control={
                  <Checkbox
                    checked={visibleColumnIds.includes(col.id)}
                    onChange={() => handleToggleColumn(col.id)}
                  />
                }
                label={col.label}
              />
            ))}
          </FormGroup>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setColumnPickerOpen(false)} variant="contained">
            Done
          </Button>
        </DialogActions>
      </Dialog>

      <div style={{ marginTop: "20px" }}>
        <DataTable
          columns={columns}
          {...tableProps}
        />
      </div>

      {/* Show Quotation */}
      <Modal
        open={showQuotation}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box sx={styleForQuotation}>
          <div style={{ height: "220%",  overflowX: "auto", }}>
            <div style={{ padding: "5px", display: 'flex', justifyContent: 'flex-end', gap: "10px" }} >
              <Button onClick={() => handleExportToPDF('quotation-wrapper')} disabled={isQuotationScroll} color='primary' variant='contained'>
                EXPORT
              </Button>
              <Button onClick={handleQuotationScrollable} color='primary' variant='contained'>
                {isQuotationScroll ? 'MAKE UNSCROLLABLE' : 'MAKE SCROLLABLE'}
              </Button>
              <Button onClick={() => {
                setIsQuotationScroll(false);
                setShowQuotation(false);
                setTempData({});
              }} color='error' variant='contained'>
                CANCEL
              </Button>
            </div>
            <div
              id="quotation-wrapper"
              style={{
                width: "1024px",       // Fixed A4 width
                margin: "0 auto", 
              
              }}
            >
            <div id='quotation' style={{ height: "98%", padding: '20px' }}>
              <Grid container sx={{ overflowX: 'auto', maxHeight: isQuotationScroll ? '600px' : '100%', overflowY: isQuotationScroll ? 'auto' : null, border: "1px solid black", padding: '10px' }} >

                <Grid item xs={12} sx={{ backgroundColor: "#00308F", p: 1 }} display='flex' justifyContent='space-around'>
                  <Typography variant="h5" gutterBottom sx={{ color: "white" }}> QUOTATION</Typography>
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
                  <Typography gutterBottom sx={{ color: "#00308F" }}>QUOTATION</Typography>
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
                  <Typography variant='subtitle1' style={{ fontWeight: 'bold' }}>{quotationView.totalAmount ? `Rs. ${quotationView.totalAmount}/-` : '-'}</Typography>
                </Grid>
                <Grid item xs={12}>
                  <Divider />
                </Grid>
                <Grid item xs={3} sx={{ pl: 1 }}>
                  <Typography variant='body2'>ESTIMATED AMOUNT IN WORDS :</Typography>
                </Grid>
                <Grid item xs={9} sx={{ pl: 1 }} display='flex' justifyContent='flex-end'>
                  <Typography variant='subtitle1'> {quotationView.totalAmount ? amountInWords(quotationView.totalAmount) : '-'}</Typography>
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
                  <Typography gutterBottom variant='subtitle1' sx={{ pr: 3 }}>SEAL & SIGNATURE</Typography>
                </Grid>
                <Grid item xs={12} sx={{ backgroundColor: "#00308F", p: 1 }} display='flex' justifyContent='space-around'>
                  <Typography gutterBottom sx={{ color: "white" }}> INTEGRAL SOLUTION FOR INTERNATIONAL FREIGHT FORWARDING</Typography>
                </Grid>
              </Grid>
            </div>
            </div>

          </div>

        </Box>

      </Modal>

      {/* Show Terms & Conditions */}
      <Modal open={jobcardModal}>
        <Box sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: `translate(-50%, ${isQuotationScroll ? -40 : -30}%)`,
          width: '90%',
          bgcolor: 'background.paper',
          boxShadow: 24,
          borderRadius: '10px',
          p: 2,
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
          alignItems: 'flex-start'
        }}>
          <div style={{
            display: 'flex', width: '100%', flexDirection: 'row', gap: '10px', justifyContent: 'flex-end'
          }}>

            <Button onClick={() => handleExportToPDF('jobcard')} color='primary' variant='contained'>EXPORT</Button>
            <Button color='error' variant='contained' onClick={() => { setJobcardModal(false); setJobcardData({}) }}
            >
              CANCEL
            </Button>
            <Button onClick={handleQuotationScrollable} color='primary' variant='contained'>
              {isQuotationScroll ? 'MAKE UNSCROLLABLE' : 'MAKE SCROLLABLE'}
            </Button>

          </div>
          <div id='jobcard' style={{ padding: '20px', paddingLeft: '90px', flexDirection: 'column', gap: '2px', height: isQuotationScroll ? '550px' : 'auto', overflowY: isQuotationScroll ? 'auto' : null }} >

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', paddingRight: '60px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', marginLeft: '250px' }}>
                <Typography id="modal-modal-title" sx={{ fontSize: 30 }} component="h2">
                  MERIDIAN LOGISTICS SOLUTIONS
                </Typography>
                <Typography id="modal-modal-title" sx={{ fontSize: 30 }} component="h2">
                  JOB CARD
                </Typography>
              </div>
              <div >
                <img
                  src="/logo/logo_single.png" // Replace with the path to your logo.png file
                  alt="Logo"
                  style={{ width: '60px', height: '60px', objectFit: 'cover' }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', gap: '20px', alignItems: 'center', width: '50%' }} >
                <Typography variant="subtitle1" gutterBottom>
                  JOB NO. & DATE :
                </Typography>
                <Typography variant="body2" gutterBottom>
                  {jobcardData?.number}. & {formatDateUTC(jobcardData?.createdAt)}
                </Typography>
              </div>

              <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', gap: '20px', alignContent: 'flex-start', width: '50%' }} >
                <Typography variant="subtitle1" gutterBottom>
                  INQUIRY NO. & DATE :
                </Typography>
                <Typography variant="body2" gutterBottom>
                  {jobcardData?.inquiry?.number}. & {formatDateUTC(jobcardData?.inquiry?.date)}
                </Typography>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', gap: '20px', alignItems: 'center', width: '50%' }} >
                <Typography variant="subtitle1" gutterBottom>
                 {jobcardData?.shipmentType === 'IMPORT'? 'IMPORT' : 'EXPORT'} :
                </Typography>
                <Typography variant="body2" gutterBottom>
                  {jobcardData?.shipmentType || 'N/A'} - {jobcardData?.inquiry?.form?.shipmentTerm || 'N/A'}.
                </Typography>
              </div>

              <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', gap: '20px', alignItems: 'center', width: '50%' }} >
                <Typography variant="subtitle1" gutterBottom>
                  QUOTATION NO. & DATE :
                </Typography>
                <Typography variant="body2" gutterBottom>
                  {jobcardData?.quotation?.number}. & {formatDateUTC(jobcardData?.quotation?.date)}
                </Typography>
              </div>
            </div>

            {/* <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', gap: '20px', alignItems: 'center' }} >
                <Typography variant="subtitle1" gutterBottom>
                  IMPORTER/EXPORTER NAME  :
                </Typography>
                <Typography variant="body2" gutterBottom>
                  {jobcardData.importerName || jobcardData.exporterName || 'N/A'}
                </Typography>
              </div>
            </div> */}

            {/* <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', gap: '20px', alignItems: 'center' }} >
                <Typography variant="subtitle1" gutterBottom>
                  SUPPLIER/CONSIGNEE NAME  :
                </Typography>
                <Typography variant="body2" gutterBottom>
                  {jobcardData.supplierName || jobcardData.consigneeName || 'N/A'}
                </Typography>
              </div>
            </div> */}

           

            {jobcardData?.shipmentType === 'IMPORT' ? 
             <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
             {/* <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}> */}
                <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', gap: '20px', alignItems: 'center', width: '50%' }} >
                  <Typography variant="subtitle1" gutterBottom>
                    IMPORTER NAME  :
                  </Typography>
                  <Typography variant="body2" gutterBottom>
                    {jobcardData.importerName || 'N/A'}
                  </Typography>
                </div>
            {/* </div> */}
              {/* <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}> */}
              <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', gap: '20px', alignItems: 'center', width: '50%'  }} >
                <Typography variant="subtitle1" gutterBottom>
                  SUPPLIER NAME  :
                </Typography>
                <Typography variant="body2" gutterBottom>
                  {jobcardData.supplierName || jobcardData.consigneeName || 'N/A'}
                </Typography>
              {/* </div> */}
            </div> 
             </div>
          :
          <div>
         <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', gap: '20px', alignItems: 'center' }} >
                <Typography variant="subtitle1" gutterBottom>
                  EXPORTER NAME  :
                </Typography>
                <Typography variant="body2" gutterBottom>
                  {jobcardData.exporterName || 'N/A'}
                </Typography>
              </div>
            </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', gap: '20px', alignItems: 'center' }} >
                <Typography variant="subtitle1" gutterBottom>
                  CONSIGNEE NAME  :
                </Typography>
                <Typography variant="body2" gutterBottom>
                  {jobcardData.consigneeName || 'N/A'}
                </Typography>
              </div>
            </div> 
          </div>
            } 
              
            

            <div>
              <Divider sx={{ mt: 3, mb: 3 }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', gap: '20px', alignItems: 'center', width: '50%' }} >
                <Typography variant="subtitle1" gutterBottom>
                  HAWB/HBL NO. & DATE  :
                </Typography>
                <Typography variant="body2" gutterBottom>
                  {jobcardData?.hawbNo || 'N/A'} / {jobcardData?.hblNo || 'N/A'} & {formatDateUTC(jobcardData?.quotation?.mblDate)}.
                </Typography>
              </div>

              <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', gap: '20px', alignItems: 'center', width: '50%' }} >
                <Typography variant="subtitle1" gutterBottom>
                  MAWB/MBL/AWB NO. & DATE  :
                </Typography>
                <Typography variant="body2" gutterBottom>
                  {jobcardData?.mawbNo || 'N/A'} / {jobcardData?.mblNo || 'N/A'} / {jobcardData?.awbNo || 'N/A'} & {formatDateUTC(jobcardData?.quotation?.hblDate)}
                </Typography>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', gap: '20px', alignItems: 'center' }} >
                <Typography variant="subtitle1" gutterBottom>
                  CARRIER-FLIGHT /VESSEL NAME.:
                </Typography>
                <Typography variant="body2" gutterBottom>
                  {jobcardData.carrierFlight || 'N/A'} / {jobcardData.vesselName || 'N/A'}
                </Typography>
              </div>
            </div>

            <div>
              <Divider sx={{ mt: 3, mb: 3 }} />
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', gap: '20px', alignItems: 'center', width: '50%' }} >
                <Typography variant="subtitle1" gutterBottom>
                  OVERSEAS AGENT (COMPANY):
                </Typography>
                <Typography variant="body2" gutterBottom>
                  {jobcardData?.overseasAgent?.companyName || 'N/A'}
                </Typography>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', gap: '20px', alignItems: 'center', width: '50%'}} >
                <Typography variant="subtitle1" gutterBottom>
                  TRANSPORTER NAME (COMPANY):
                </Typography>
                <Typography variant="body2" gutterBottom>
                  {jobcardData?.transport?.companyName || 'N/A'}
                </Typography>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', gap: '20px', alignItems: 'center', width: '50%' }} >
                  <Typography variant="subtitle1" gutterBottom>
                    TRANSPORTER NAME (PERSON):
                  </Typography>
                  <Typography variant="body2" gutterBottom>
                    {jobcardData?.transport?.contactPersonName || 'N/A'}
                  </Typography>
                </div>
                <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', gap: '20px', alignItems: 'center', width: '50%' }} >
                  <Typography variant="subtitle1" gutterBottom>
                    TRANSPORTER NUMBER:
                  </Typography>
                  <Typography variant="body2" gutterBottom>
                    {jobcardData?.transport?.contactPersonNumber || 'N/A'}
                  </Typography>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', gap: '20px', alignItems: 'center', width: '50%'}} >
                  <Typography variant="subtitle1" gutterBottom>
                    TRANSPORTER EMAIL:
                  </Typography>
                  <Typography variant="body2" gutterBottom>
                    {jobcardData?.transport?.contactPersonEmail || 'N/A'}
                  </Typography>
                </div>
                <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', gap: '20px', alignItems: 'center',width: '50%' }} >
                  <Typography variant="subtitle1" gutterBottom>
                    TRANSPORTER CITY:
                  </Typography>
                  <Typography variant="body2" gutterBottom>
                    {jobcardData?.transport?.city || 'N/A'}
                  </Typography>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', gap: '20px', alignItems: 'center',width: '50%' }} >
                <Typography variant="subtitle1" gutterBottom>
                  TRANSPORTER COUNTRY:
                </Typography>
                <Typography variant="body2" gutterBottom>
                  {jobcardData?.transport?.country || 'N/A'}
                </Typography>
              </div>
            </div>           
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', gap: '20px', alignItems: 'center' }} >
                <Typography variant="subtitle1" gutterBottom>
                  TRANSPORTER ADDRESS (COMPANY):
                </Typography>
                <Typography variant="body2" gutterBottom>
                  {jobcardData?.transport?.companyAddress || 'N/A'}
                </Typography>
              </div>
            </div>

            <div>
              <Divider sx={{ mt: 3, mb: 3 }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', gap: '20px', alignItems: 'center', width: '50%' }} >
                <Typography variant="subtitle1" gutterBottom>
                  BILL OF ENTRY NO./DATE  :
                </Typography>
                <Typography variant="body2" gutterBottom>
                  {jobcardData?.billOfEntryNo || 'N/A'} / {formatDateUTC(jobcardData?.billOfEntryDate) || 'N/A'}
                </Typography>
              </div>

              <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', gap: '20px', alignItems: 'center', width: '50%' }} >
                <Typography variant="subtitle1" gutterBottom>
                  SHIPPING BILL NO./DATE  :
                </Typography>
                <Typography variant="body2" gutterBottom>
                  {jobcardData?.shippingBillNo || 'N/A'} / {formatDateUTC(jobcardData?.shippingBillDate) || 'N/A'}
                </Typography>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', gap: '20px', alignItems: 'center', width: '50%' }} >
                <Typography variant="subtitle1" gutterBottom>
                  CONTAINER NO./ SEAL NO.  :
                </Typography>
                <Typography variant="body2" gutterBottom>
                  {jobcardData?.containerNo || 'N/A'} / {jobcardData?.sealNo || 'N/A'}.
                </Typography>
              </div>

              <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', gap: '20px', alignItems: 'center', width: '50%' }} >
                <Typography variant="subtitle1" gutterBottom>
                  SPLR INV. NO. &  DATE  :
                </Typography>
                <Typography variant="body2" gutterBottom>
                  {jobcardData?.splrNo || 'N/A'} & {jobcardData?.splrDate ? formatDateUTC(jobcardData?.splrDate) : 'N/A'}.
                </Typography>
              </div>
            </div>

            <div>
              <Divider sx={{ mt: 3, mb: 3 }} />
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', gap: '20px', alignItems: 'center', width: '50%' }} >
                <Typography variant="subtitle1" gutterBottom>
                  SHIPMENT TERM  :
                </Typography>
                <Typography variant="body2" gutterBottom>
                  {jobcardData?.inquiry?.form?.shipmentTerm || 'N/A'}
                </Typography>
              </div>

              <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', gap: '20px', alignItems: 'center', width: '50%' }} >
                <Typography variant="subtitle1" gutterBottom>
                  COMMODITY :
                </Typography>
                <Typography variant="body2" gutterBottom>
                  {jobcardData?.inquiry?.form?.commodity || 'N/A'}
                </Typography>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', gap: '20px', alignItems: 'center', width: '50%' }} >
                <Typography variant="subtitle1" gutterBottom>
                  TYPE OF PACKING  :
                </Typography>
                <Typography variant="body2" gutterBottom>
                  {jobcardData?.inquiry?.form?.typeOfPacking || 'N/A'}
                </Typography>
              </div>

              <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', gap: '20px', alignItems: 'center', width: '50%' }} >
                <Typography variant="subtitle1" gutterBottom>
                  NO. OF PACKAGES  :
                </Typography>
                <Typography variant="body2" gutterBottom>
                  {jobcardData?.inquiry?.form?.numberOfPackages || 'N/A'}
                </Typography>
              </div>
            </div>


            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', gap: '20px', alignItems: 'center', width: '50%' }} >
                <Typography variant="subtitle1" gutterBottom>
                  NET/ GROSS WEIGHT :
                </Typography>
                <Typography variant="body2" gutterBottom>
                  {jobcardData?.inquiry?.form?.totalNetWeight || 'N/A'} / {jobcardData?.inquiry?.form?.totalGrossWeight || 'N/A'}.
                </Typography>
              </div>

              <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', gap: '20px', alignItems: 'center', width: '50%' }} >
                <Typography variant="subtitle1" gutterBottom>
                  CHARGABLE WEIGHT/ CBM  :
                </Typography>
                <Typography variant="body2" gutterBottom>
                  {jobcardData?.quotation?.cbm || 'N/A'}
                </Typography>
              </div>
            </div>

            <div>
              <Divider sx={{ mt: 3, mb: 3 }} />
            </div>

            <div >
              <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', gap: '20px', alignItems: 'center', width: '50%' }} >
                <Typography variant="subtitle1" gutterBottom>
                  DIMENSIONS :
                </Typography>
              </div>
              <div style={{ border: '1px solid black' }}>
                <DataTable
                  data={jobcardData?.inquiry?.form?.dimensions}
                  columns={[
                    {
                      name: 'SR. NO.',
                      selector: (row, index) => index + 1,
                      width: '80px'
                    },

                    {
                      name: 'LENGTH (CM)',
                      selector: (row, index) => row.length,
                      width: '120px'

                    },
                    {
                      name: 'WIDTH (CM)',
                      selector: (row, index) => row.breadth,
                      width: '120px'

                    },
                    {
                      name: 'HEIGHT (CM)',
                      selector: (row, index) => row.height,
                      width: '120px'

                    },
                    {
                      name: 'NO OF PKG',
                      selector: (row, index) => row.qty,
                      width: '100px'

                    },

                    {
                      name: 'NET WT. PER PKG',
                      selector: (row, index) => row.netWeight,
                      width: '140px'
                    },
                    {
                      name: 'GR. WT. PER PKG',
                      selector: (row, index) => row.grossWeight,
                      width: '150px'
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
                  ]}
                />
              </div>
            </div>

            <div>
              <Divider sx={{ mt: 3, mb: 3 }} />
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', gap: '20px', alignItems: 'center', width: '50%' }} >
                <Typography variant="subtitle1" gutterBottom>
                  POL :
                </Typography>
                <Typography variant="body2" gutterBottom>
                  {jobcardData?.inquiry?.form?.portOfLoading || 'N/A'}
                </Typography>
              </div>

              <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', gap: '20px', alignItems: 'center', width: '50%' }} >
                <Typography variant="subtitle1" gutterBottom>
                  POD  :
                </Typography>
                <Typography variant="body2" gutterBottom>
                  {jobcardData?.inquiry?.form?.portOfDischarge || 'N/A'}
                </Typography>
              </div>
            </div>


            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', gap: '20px', alignItems: 'center', width: '50%' }} >
                <Typography variant="subtitle1" gutterBottom>
                  PICKUP LOCATION & DATE :
                </Typography>
                <Typography variant="body2" gutterBottom>
                  {jobcardData?.inquiry?.form?.pickUpAddress || 'N/A'} & {jobcardData?.pickupDate ? formatDateUTC(jobcardData?.pickupDate) : 'N/A'}.
                </Typography>
              </div>

              <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', gap: '20px', alignItems: 'center', width: '50%' }} >
                <Typography variant="subtitle1" gutterBottom>
                  DELIVERY LOCATION & DATE  :
                </Typography>
                <Typography variant="body2" gutterBottom>
                  {jobcardData?.inquiry?.form?.deliveryAddress || 'N/A'} & {jobcardData?.deliveryDate ? formatDateUTC(jobcardData?.deliveryDate) : 'N/A'}.
                </Typography>
              </div>
            </div>

          </div>


        </Box>
      </Modal>

      {/* Dialog For Delete */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
        <DialogTitle>REMOVE</DialogTitle>
        <DialogContent>
          ARE YOU SURE YOU WANT TO DELETE THIS JOBCARD?
        </DialogContent>
        <DialogActions>
          <Button onClick={() => {
            setOpenDialog(false);
            setTempData({});
          }}>CANCEL</Button>
          <Button onClick={handleConfirmDeleteJobCard} variant="contained" color="error">
            DELETE
          </Button>
        </DialogActions>
      </Dialog>



    </Container >
  )
};