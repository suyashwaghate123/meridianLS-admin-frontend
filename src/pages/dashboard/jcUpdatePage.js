import { Helmet } from 'react-helmet-async';
// @mui
import { alpha } from '@mui/material/styles';
import { Container, Box, Menu, Modal, Typography, Button, Grid, TextField, Select, MenuItem, InputLabel, FormControl, FormControlLabel, Radio, RadioGroup, Dialog, DialogTitle, DialogContent, DialogActions, Divider, Backdrop, CircularProgress, IconButton, Checkbox, InputAdornment, List, ListItem, ListItemText } from '@mui/material';
// components
import { useSettingsContext } from 'src/components/settings';
import { useLocation, useNavigate } from 'react-router-dom';
import DataTable from 'react-data-table-component';
import { useSnackbar } from 'src/components/snackbar';
import React, { useState, useEffect } from 'react';
import axios, { endpoints } from 'src/utils/axios';
import DeleteIcon from '@mui/icons-material/Delete';
import SaveIcon from '@mui/icons-material/Save';
import CancelIcon from '@mui/icons-material/Cancel';
import EditIcon from '@mui/icons-material/Edit';
import LoadingButton from '@mui/lab/LoadingButton';
import { paths } from 'src/routes/paths';
import AddIcon from '@mui/icons-material/Add';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers';
import DeleteForeverIcon from '@mui/icons-material/DeleteForever';
import dayjs from 'dayjs';
// ----------------------------------------------------------------------

const normalizeJobcardStatus = (status) => {
    if (!status) return 'Live';
    const value = String(status).toLowerCase();
    if (value === 'cancelled' || value === 'cancel') return 'Cancelled';
    return 'Live';
};

export default function JobcardCreateView() {
    const settings = useSettingsContext();
    const location = useLocation();
    const navigate = useNavigate();
    const { enqueueSnackbar } = useSnackbar();
    const [loading, setLoading] = useState(false);
    const [cancelConfirmOpen, setCancelConfirmOpen] = useState(false);
    const [newTerm, setNewTerm] = useState('');
    const [existingTermsModal, setExistingTermsModal] = useState(false);
    const [existingTerms, setExistingTerms] = useState([]); // Sample existing terms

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

    const addTerm = () => {
        if (newTerm.trim() !== '') {
            // Check if the term already exists in the list
            if (!jobcard.terms.includes(newTerm.trim())) {
                setJobcard((prev) => ({ ...prev, terms: [...prev.terms, newTerm.trim()] }));
            } else {
                enqueueSnackbar('Term already exists', { variant: 'error' });
            }
            setNewTerm(''); // Clear input after adding
        };
    };


    const addExistingTerm = (term) => {
        // Check if the term already exists in the list
        if (!jobcard.terms.includes(term.trim())) {
            setJobcard((prev) => ({ ...prev, terms: [...prev.terms, term.trim()] }));
            setNewTerm(''); // Clear input after adding
            setExistingTermsModal(false);
        } else {
            // If the term already exists, display a message or handle it as desired
            enqueueSnackbar('Term already exists', { variant: 'error' });
            // Optionally, you can set an error state here or show a snackbar/message
        }
    };

    const removeTerm = (index) => {
        const updatedTerms = [...jobcard.terms];
        updatedTerms.splice(index, 1);
        setJobcard((prev) => ({ ...prev, terms: updatedTerms }));
    };

    const jobcardData = location?.state;
    const [isLoadingJobcard, setIsLoadingJobcard] = useState(false);
    const [editDimension, setEditDimension] = useState({
        length: '',
        breadth: '',
        height: '',
        qty: '',
        grossWeight: '',
        netWeight: '',
    });

    const [trackingUpdates, setTrackingUpdates] = useState(false);

    const [editingIndex, setEditingIndex] = useState(null);

    const handleEditDimensionChange = (field, value) => {
        setEditDimension((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    // ADD Existing overhead
    const [anchorElForOverhead, setAnchorElForOverhead] = useState(null);
    const openForOverhead = Boolean(anchorElForOverhead);


    const [jobcard, setJobcard] = useState({
        id: '',
        trackingUpdates: false,
        date: null,
        number: '',
        leadId: '',
        inquiry: {
            form: {
                shipmentTerm: '',
                typeOfPacking: '',
                numberOfPackages:''
            }
        },
        pickupDate: null,
        deliveryDate: null,
        quotation: {},
        shipmentType: '',
        shipmentSubType: '',
        importerName: '',
        importerAddress: '',
        supplierName: '',
        supplierAddress: '',
        exporterName: '',
        exporterAddress: '',
        consigneeName: '',
        consigneeAddress: '',
        sealNo: '',
        mawbNo: '',
        hawbNo: '',
        awbNo: '',
        mblNo: '',
        hblNo: '',
        docketNo: '',
        carrierFlight: '',
        vesselName: '',
        airplaneNumber: '',
        billOfEntryNo: '',
        shippingBillNo: '',
        containerNo: '',
        igmNo: '',
        igmDate: null,
        inwardNo: '',
        inwardDate: null,
        splrNo: '',
        splrDate: null,
        billOfEntryDate: null,
        shippingBillDate: null,
        mblDate: null,
        hblDate: null,
        overseasAgent: {
            companyName: '',
            contactPersonName: '',
            contactPersonNumber: '',
            contactPersonEmail: '',
            country: '',
            companyAddress: '',
        },
        transport: {
            companyName: '',
            contactPersonName: '',
            contactPersonNumber: '',
            contactPersonEmail: '',
            city: '',
            country: '',
            companyAddress: '',
        },
        quotationAddress: '',
        status: 'Live',
        terms: []
    });


    useEffect(() => {
        fetchTerms();
        setIsLoadingJobcard(true);
        let trackingUpdatesState = false;
        if (jobcardData?.quotation?.clientEmail) {
            trackingUpdatesState = true;
        };

        setJobcard((prev) => ({
            ...prev,
            id: jobcardData._id,
            trackingUpdates: trackingUpdatesState,
            number: jobcardData.number,
            date: jobcardData.date && dayjs(jobcardData.date),
            leadId: jobcardData.leadId._id,
            inquiry: {
                number: jobcardData.inquiry.number,
                date: jobcardData.inquiry.date && dayjs(jobcardData.inquiry.date),
                source: jobcardData.inquiry.source,
                place: jobcardData.inquiry.place,
                form: {
                    shipmentTerm: jobcardData.inquiry.form.shipmentTerm,
                    commodity: jobcardData.inquiry.form.commodity,
                    typeOfPacking: jobcardData.inquiry.form.typeOfPacking,
                    numberOfPackages: jobcardData.inquiry.form.numberOfPackages,
                    grossWeight: jobcardData.inquiry.form.grossWeight,
                    portOfLoading: jobcardData.inquiry.form.portOfLoading,
                    portOfDischarge: jobcardData.inquiry.form.portOfDischarge,
                    pickUpAddress: jobcardData.inquiry.form.pickUpAddress,
                    deliveryAddress: jobcardData.inquiry.form.deliveryAddress,
                    dimensions: jobcardData.inquiry.form.dimensions,
                    totalGrossWeight: jobcardData.inquiry.form.dimensions.reduce((acc, sum) => {
                        const net = parseFloat(sum.grossWeight) * parseFloat(sum.qty);
                        return acc + net;
                    }, 0),
                    totalNetWeight: jobcardData.inquiry.form.dimensions.reduce((acc, sum) => {
                        const gross = parseFloat(sum.netWeight) * parseFloat(sum.qty);
                        return acc + gross;
                    }, 0),
                    rFactor: jobcardData.inquiry.form.rFactor
                }
            },
            quotation: jobcardData.quotation,
            pickupDate: jobcardData.pickupDate ? dayjs(jobcardData.pickupDate) : null,
            deliveryDate: jobcardData.deliveryDate ? dayjs(jobcardData.deliveryDate) : null,
            shipmentType: jobcardData.shipmentType,
            shipmentSubType: jobcardData.shipmentSubType,
            importerName: jobcardData.importerName,
            importerAddress: jobcardData.importerAddress,
            supplierName: jobcardData.supplierName,
            supplierAddress: jobcardData.supplierAddress,
            exporterName: jobcardData.exporterName,
            exporterAddress: jobcardData.exporterAddress,
            consigneeName: jobcardData.consigneeName,
            consigneeAddress: jobcardData.consigneeAddress,
            mawbNo: jobcardData.mawbNo,
            hawbNo: jobcardData.hawbNo,
            awbNo: jobcardData.awbNo,
            mblNo: jobcardData.mblNo,
            hblNo: jobcardData.hblNo,
            docketNo: jobcardData.docketNo,
            carrierFlight: jobcardData.carrierFlight,
            vesselName: jobcardData.vesselName,
            airplaneNumber: jobcardData.airplaneNumber,
            billOfEntryNo: jobcardData.billOfEntryNo,
            shippingBillNo: jobcardData.shippingBillNo,
            containerNo: jobcardData.containerNo,
            igmNo: jobcardData.igmNo,
            igmDate: jobcardData.igmDate ? dayjs(jobcardData.igmDate) : null,
            inwardNo: jobcardData.inwardNo,
            inwardDate: jobcardData.inwardDate ? dayjs(jobcardData.inwardDate) : null,
            billOfEntryDate: jobcardData.billOfEntryDate ? dayjs(jobcardData.billOfEntryDate) : null,
            shippingBillDate: jobcardData.shippingBillDate ? dayjs(jobcardData.shippingBillDate) : null,
            splrDate: jobcardData.splrDate ? dayjs(jobcardData.splrDate) : null,
            mblDate: jobcardData.mblDate ? dayjs(jobcardData.mblDate) : null,
            hblDate: jobcardData.hblDate ? dayjs(jobcardData.hblDate) : null,
            sealNo: jobcardData.sealNo,
            splrNo: jobcardData.splrNo,
            overseasAgent: {
                companyName: jobcardData.overseasAgent.companyName,
                contactPersonName: jobcardData.overseasAgent.contactPersonName,
                contactPersonNumber: jobcardData.overseasAgent.contactPersonNumber,
                contactPersonEmail: jobcardData.overseasAgent.contactPersonEmail,
                country: jobcardData.overseasAgent.country,
                companyAddress: jobcardData.overseasAgent.companyAddress,
            },
            transport: {
                companyName: jobcardData.transport.companyName,
                contactPersonName: jobcardData.transport.contactPersonName,
                contactPersonNumber: jobcardData.transport.contactPersonNumber,
                contactPersonEmail: jobcardData.transport.contactPersonEmail,
                city: jobcardData.transport.city,
                country: jobcardData.transport.country,
                companyAddress: jobcardData.transport.companyAddress,
            },
            terms: jobcardData.terms,
            quotationAddress: jobcardData.quotationAddress || jobcardData?.quotation?.clientAddress || '',
            status: normalizeJobcardStatus(jobcardData.status),
        }));

        console.log({
            igmDate: dayjs(jobcardData.igmDate),
        })
        setTimeout(() => {
            setIsLoadingJobcard(false);
        }, 2000);

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        if (jobcard?.inquiry?.form?.dimensions?.length > 0) {
            const totalNetWeight = jobcard.inquiry.form.dimensions.reduce((acc, sum) => {
                const net = parseFloat(sum.netWeight) * parseFloat(sum.qty);
                return acc + net;
            }, 0);

            const totalGrossWeight = jobcard.inquiry.form.dimensions.reduce((acc, sum) => {
                const gross = parseFloat(sum.grossWeight) * parseFloat(sum.qty);
                return acc + gross;
            }, 0);

            setJobcard((prev) => ({
                ...prev,
                inquiry: {
                    ...prev.inquiry,
                    form: {
                        ...prev.inquiry.form,
                        totalGrossWeight,
                        totalNetWeight
                    },
                },
            }));

        }
    }, [jobcard.inquiry.form.dimensions]);

    const handleSaveJobcard = async () => {
        setLoading(true);
        if (!jobcard.deliveryDate) {
            enqueueSnackbar('Please enter delivery date!', { variant: 'error' });
            setLoading(false);
            return;
        };

        if (jobcard.overseasAgent.contactPersonNumber && jobcard.overseasAgent.contactPersonNumber === '0000000000') {
            enqueueSnackbar('Please enter valid overseas agent contact number!', { variant: 'error' });
            setLoading(false);
            return;
        };
        const pattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        if (jobcard.overseasAgent.contactPersonEmail && !pattern.test(jobcard.overseasAgent.contactPersonEmail)) {
            enqueueSnackbar('Please enter valid overseas agent email!', { variant: 'error' });
            setLoading(false);
            return;
        };
        if (jobcard.transport.contactPersonEmail && !pattern.test(jobcard.transport.contactPersonEmail)) {
            enqueueSnackbar('Please enter valid transport contact email!', { variant: 'error' });
            setLoading(false);
            return;
        };

        if (jobcard.trackingUpdates) {

            //  Also for the email field
            if (!jobcard?.quotation?.clientEmail) {
                enqueueSnackbar('Please enter client email for tracking updates!', { variant: 'error' });
                setLoading(false);
                return;
            };

            if (!jobcard.carrierFlight) {
                enqueueSnackbar('Please enter carrier flight name for tracking updates!', { variant: 'error' });
                setLoading(false);
                return;
            };

        }
        axios.post(endpoints.jobcard.update, jobcard)
            .then((res) => {
                enqueueSnackbar('Jobcard Updated successfully!', { variant: 'success' });
                navigate(paths.dashboard.internationalGroup.jobcard);
                setLoading(false);
            }).catch((err) => {
                enqueueSnackbar(err.error || err.msg || 'Something went wrong!', { variant: 'error' });
                setLoading(false);
            })
    };

    const handleJobcardStatusChange = (event) => {
        const { value } = event.target;
        if (value === 'Cancelled') {
            setCancelConfirmOpen(true);
            return;
        }
        setJobcard((prev) => ({ ...prev, status: value }));
    };

    const handleConfirmCancelStatus = () => {
        setJobcard((prev) => ({ ...prev, status: 'Cancelled' }));
        setCancelConfirmOpen(false);
    };

    const handleRejectCancelStatus = () => {
        setCancelConfirmOpen(false);
    };

    const handleEdit = (index) => {
        const dimensionToEdit = jobcard.inquiry.form.dimensions[index];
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
    };


    const [overhead, setOverHead] = useState({
        name: '',
        rate: null,
        taxRate: null,
        hsnCode: '',
        exRate: null,
        qty: null,
        totalAmount: 0
    });


    const [editOverhead, setEditOverHead] = useState({
        name: '',
        rate: null,
        exRate: null,
        qty: null,
        taxRate: '',
        hsnCode: '',
        totalAmount: 0,
    });

    const [editOverheadIndex, setEditOverHeadIndex] = useState(null);

    const handleExistingOverheadChange = (ovhd, index) => {
        setEditOverHeadIndex(index);
        setEditOverHead((prev) => ({
            ...prev,
            name: ovhd.name,
            rate: ovhd.rate,
            exRate: ovhd.exRate,
            taxRate: ovhd.taxRate,
            hsnCode: ovhd.hsnCode,
            qty: ovhd.qty,
        }));
    };


    const overheadColumns = [
        {
            name: 'SR. NO.',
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
            name: 'TAX RATE',
            selector: (row, index) => (editOverheadIndex === index ? editOverhead.taxRate : row.taxRate),
            cell: (row, index) => (
                <div>
                    {editOverheadIndex === index ? (
                        <TextField
                            size='small'
                            type='number'
                            value={editOverhead.taxRate}
                            onChange={(e) => setEditOverHead((prev) => ({ ...prev, taxRate: e.target.value }))}
                        />
                    ) : (
                        row.taxRate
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
                                    if (editOverhead.name === '' || editOverhead.rate === null || editOverhead.exRate === null || editOverhead.qty === null || editOverhead.taxRate === '' || editOverhead.taxRate === null || editOverhead.hsnCode === '' || editOverhead.hsnCode === null) {
                                        enqueueSnackbar('Please fill all the fields!!', { variant: 'error' })
                                        return;
                                    };

                                    // Check if the values are greater than 0
                                    if (
                                        editOverhead.rate <= 0 ||
                                        editOverhead.exRate <= 0 ||
                                        editOverhead.qty <= 0 ||
                                        editOverhead.taxRate < 0
                                    ) {
                                        enqueueSnackbar('Please enter values greater than 0 for Rate, Ex. Rate, Tax rate and Quantity!', { variant: 'error' });
                                        return;
                                    }

                                    const existingQuote = { ...jobcard.quotation };
                                    const newOverhead = {
                                        ...editOverhead,
                                        totalAmount: editOverhead.rate * editOverhead.exRate * editOverhead.qty,
                                    };
                                    existingQuote.overheads[editOverheadIndex] = newOverhead;
                                    setJobcard((prev) => ({ ...prev, quotation: existingQuote }));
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
                                    const newOverheads = jobcard?.quotation?.overheads.filter((_, i) => i !== index);
                                    setJobcard((prev) => ({ ...prev, quotation: { ...prev.quotation, overheads: newOverheads } }));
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
        // setQuotation((prev) => ({ ...prev, overheads: [...prev.overheads, newOverhead] }));
        setJobcard((prev) => ({ ...prev, quotation: { ...prev, overheads: [...prev.quotation.overheads, newOverhead] } }))
        setAnchorElForOverhead(null);
    };

    return (
        <Container maxWidth={settings.themeStretch ? false : 'xl'}>
            <Helmet>
                <title>Update : JOBCARD</title>
            </Helmet>
            <Typography variant="h4"> UPDATE JOB CARD </Typography>
            <Backdrop
                sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }}
                open={isLoadingJobcard}
            >
                <CircularProgress color="inherit" />
            </Backdrop>
            <Box
                sx={{
                    mt: 5,
                    width: 1,
                    padding: 2,
                    borderRadius: 2,
                    bgcolor: (theme) => alpha(theme.palette.grey[500], 0.04),
                    border: (theme) => `dashed 1px ${theme.palette.divider}`,
                }}
            >

                <Grid container spacing={2}>
                    <Grid item xs={12}>
                        <Typography variant="overline" display="block" gutterBottom>SHIPMENT INFO</Typography>
                    </Grid>

                    {/* SHIPMENT *********************************************************************** */}
                    <Grid item xs={6}>
                        <TextField
                            fullWidth
                            label='JOB NO.'
                            variant="outlined"
                            value={jobcard?.number || ''}
                            onChange={(e) => {
                                setJobcard((prev) => ({
                                    ...prev,
                                    number: e.target.value.toUpperCase(),
                                }));
                            }}
                        />
                    </Grid>
                    <Grid item xs={6}>
                        <LocalizationProvider dateAdapter={AdapterDayjs} >
                            <DatePicker
                                label="JOB DATE"
                                value={jobcard?.date}
                                onChange={(newValue) => {
                                    setJobcard((prev) => ({ ...prev, date: newValue }));
                                }}
                                format="DD/MM/YYYY"
                                slotProps={{ textField: { fullWidth: true, required: true } }}
                            />
                        </LocalizationProvider>
                    </Grid>
                   
                    <Grid item xs={6}>
                        <TextField
                            fullWidth
                            value={jobcard?.inquiry?.number}
                            disabled
                            label='INQUIRY NO.'
                            variant="outlined"
                        />
                    </Grid>
                    <Grid item xs={6}>
                        <LocalizationProvider dateAdapter={AdapterDayjs} >
                            <DatePicker
                                label="INQUIRY DATE"
                                value={jobcard?.inquiry?.date}
                                onChange={(newValue) => {
                                    setJobcard((prev) => ({
                                        ...prev,
                                        inquiry: {
                                            ...prev.inquiry,
                                            date: newValue
                                        }
                                    }));

                                }}
                                format="DD/MM/YYYY"
                                slotProps={{ textField: { fullWidth: true, required: true } }}
                            />
                        </LocalizationProvider>
                    </Grid>
                    <Grid item xs={6}>
                        <FormControl fullWidth>
                            <InputLabel id="demo-simple-select-label">SHIPMENT TERM</InputLabel>
                            <Select
                                labelId="demo-simple-select-label"
                                id="demo-simple-select"
                                value={jobcard?.inquiry?.form?.shipmentTerm}
                                label="SHIPMENT TERM"
                                onChange={
                                    (e) => {
                                        setJobcard((prev) => ({
                                            ...prev,
                                            inquiry: {
                                                ...prev.inquiry,
                                                form: {
                                                    ...prev.inquiry.form,
                                                    shipmentTerm: e.target.value
                                                }
                                            }
                                        }))
                                    }
                                }
                            >
                                <MenuItem value="EXW">EXW (Ex. Works)</MenuItem>
                                <MenuItem value="FCA">FCA (Free Carrier)</MenuItem>
                                <MenuItem value="FAS">FAS (Free Alongside Ship)</MenuItem>
                                <MenuItem value="FOB">FOB (Free On Board)</MenuItem>
                                <MenuItem value="CFR">CFR (Cost & Freight)</MenuItem>
                                <MenuItem value="CIF">CIF (Cost, Insurance & Freight)</MenuItem>
                                <MenuItem value="CPT">CPT (Carriage Paid To)</MenuItem>
                                <MenuItem value="CIP">CIP (Carriage & Insurance Paid to)</MenuItem>
                                <MenuItem value="DAP">DAP (Delivered At Place)</MenuItem>
                                <MenuItem value="DPU">DPU (Delivered At Place Unloaded)</MenuItem>
                                <MenuItem value="DDP">DDP (Delivered Duty Paid)</MenuItem>
                                <MenuItem value="DDU">DDU (Delivered Duty UnPaid)</MenuItem>
                                <MenuItem value="C&F">C&F (Cost & Freight )</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>
                    {console.log({ jobcard })}
                    <Grid item xs={6}>
                        <TextField
                            fullWidth
                            value={jobcard?.inquiry?.form?.commodity}
                            onChange={(e) => {
                                setJobcard((prev) => ({
                                    ...prev,
                                    inquiry: {
                                        ...prev.inquiry,
                                        form: {
                                            ...prev.inquiry.form,
                                            commodity: e.target.value
                                        }
                                    }
                                }))
                            }}
                            label='COMMODITY'
                            variant="outlined"
                        />
                    </Grid>
                    <Grid item xs={6}>
                        <FormControl fullWidth>
                            <InputLabel id="demo-simple-select-label">Type of Packing</InputLabel>
                            <Select
                                labelId="demo-simple-select-label"
                                id="demo-simple-select"
                                value={jobcard?.inquiry?.form?.typeOfPacking}
                                onChange={(e) => {
                                    setJobcard((prev) => ({
                                        ...prev,
                                        inquiry: {
                                            ...prev.inquiry,
                                            form: {
                                                ...prev.inquiry.form,
                                                typeOfPacking: e.target.value
                                            }
                                        }
                                    }))
                                }}
                                label="Type of Packing"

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
                            value={jobcard?.inquiry?.form?.numberOfPackages}
                            label='NO. OF PACKAGES'
                            variant="outlined"
                        />
                    </Grid>
                    <Grid item xs={6}>
                        <TextField
                            fullWidth
                            value={jobcard?.inquiry?.form?.totalNetWeight}
                            label='TOTAL NET WEIGHT'
                            disabled
                            variant="outlined"
                        />
                    </Grid>

                    <Grid item xs={6}>
                        <TextField
                            fullWidth
                            value={jobcard?.inquiry?.form?.totalGrossWeight}
                            label='TOTAL GROSS WEIGHT'
                            disabled
                            variant="outlined"
                        />
                    </Grid>
                    <Grid item xs={6}>
                        <TextField
                            fullWidth
                            value={jobcard?.quotation?.cbm}
                            onChange={(e) => {
                                console.log('changing..')
                                setJobcard((prev) => ({
                                    ...prev,
                                    inquiry: {
                                        ...prev.inquiry,
                                        form: {
                                            ...prev.inquiry.form,
                                            cbm: e.target.value
                                        }
                                    },
                                    quotation: {
                                        ...prev.quotation,
                                        cbm: e.target.value
                                    }
                                }));
                            }}
                            label='CH. WEIGHT / CBM'
                            variant="outlined"
                        />
                    </Grid>
                    <Grid item xs={12} sx={{ p: 2 }} >
                        <Typography sx={{ ml: 1 }}>DIMENSIONS</Typography>
                        <DataTable
                            data={jobcard?.inquiry?.form?.dimensions}
                            columns={[
                                {
                                    name: 'SR NO',
                                    selector: (row, index) => index + 1,
                                },

                                {
                                    name: 'LENGTH (CM)',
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
                                    width: '140px'
                                },
                                {
                                    name: 'WIDTH (CM)',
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
                                    width: '140px'
                                },
                                {
                                    name: 'HEIGHT (CM)',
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
                                    width: '140px'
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
                                    name: 'VOL. WT.',
                                    selector: (row, index) => {
                                        const dimensionAmount = row.length * row.breadth * row.height;
                                        console.log("rfactor", jobcard.inquiry.form.rFactor)
                                        const volumeWeight = (dimensionAmount / (parseFloat(jobcard.inquiry.form.rFactor)));
                                        const finalAmount = volumeWeight * (parseFloat(row.qty))
                                        return finalAmount.toFixed(2);
                                    },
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
                                                                const updatedDimensions = [...jobcard.inquiry.form.dimensions];
                                                                updatedDimensions[editingIndex] = editedDimension;
                                                                setJobcard((prev) => ({ ...prev, inquiry: { ...prev.inquiry, form: { ...prev.inquiry.form, dimensions: updatedDimensions } } }));
                                                                // Reset dimension state and editing index
                                                                  // Step 2: Calculate total qty after update
    const totalQty = updatedDimensions.reduce((sum, dim) => sum + Number(dim.qty || 0), 0);

    // Step 3: Update jobcard with updated dimensions and total quantity
    setJobcard((prev) => ({
        ...prev,
        inquiry: {
            ...prev.inquiry,
            form: {
                ...prev.inquiry.form,
                dimensions: updatedDimensions,
                numberOfPackages: totalQty // ✅ set total qty as numberOfPackages
            }
        }
    }));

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
                                                                const newDimensions = jobcard.inquiry.form.dimensions.filter((_, i) => i !== index);
                                                                setJobcard((prev) => ({ ...prev, inquiry: { ...prev.inquiry, form: { ...prev.inquiry.form, dimensions: newDimensions } } }));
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
                    <Grid item container xs={12} sx={{ p: 2 }} spacing={2} >
                        <Typography variant='h4' sx={{ ml: 1 }}>OVERHEADS</Typography>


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
                            <TextField fullWidth required label='OVERHEAD NAME' value={overhead.name} onChange={(e) => {
                                setOverHead((prev) => ({ ...prev, name: e.target.value.toUpperCase() }));
                            }} />
                        </Grid>
                        <Grid item xs={6}>
                            <TextField fullWidth required label='RATE' type='number' value={overhead.rate} onChange={(e) => {
                                setOverHead((prev) => ({ ...prev, rate: e.target.value }));
                            }} />
                        </Grid>
                        <Grid item xs={6}>
                            <TextField fullWidth required label='EX. RATE' type='number' value={overhead.exRate} onChange={(e) => {
                                setOverHead((prev) => ({ ...prev, exRate: e.target.value }));
                            }} />
                        </Grid>
                        <Grid item xs={6}>
                            <TextField fullWidth required label='TAX RATE' type='number' value={overhead.taxRate} onChange={(e) => {
                                setOverHead((prev) => ({ ...prev, taxRate: e.target.value }));
                            }} />
                        </Grid>
                        <Grid item xs={6}>
                            <TextField fullWidth required label='HSN CODE' type='number' value={overhead.hsnCode} onChange={(e) => {
                                setOverHead((prev) => ({ ...prev, hsnCode: e.target.value }));
                            }} />
                        </Grid>

                        <Grid item xs={6}>
                            <TextField fullWidth required label='QUANTITY' type='number' value={overhead.qty} onChange={(e) => {
                                setOverHead((prev) => ({ ...prev, qty: e.target.value }));
                            }} />
                        </Grid>

                        <Grid item xs={12} display='flex' flexDirection='row' justifyContent='flex-end'>
                            <Button
                                disabled={!overhead.name || !overhead.rate || !overhead.exRate || !overhead.qty}
                                variant='contained' color='primary' startIcon={<AddIcon />}
                                onClick={
                                    () => {
                                        if (overhead.name === '' || overhead.rate === null || overhead.exRate === null || overhead.qty === null
                                            || overhead.taxRate === null || overhead.taxRate === '' || overhead.hsnCode === null || overhead.hsnCode === ''
                                        ) {
                                            enqueueSnackbar('Please fill all the fields!!', { variant: 'error' })
                                            return;
                                        };
                                        // Check if the values are greater than 0
                                        if (
                                            overhead.rate <= 0 ||
                                            overhead.exRate <= 0 ||
                                            overhead.qty <= 0 ||
                                            overhead.taxRate < 0
                                        ) {
                                            enqueueSnackbar('Please enter values greater than 0 for Rate, Ex. Rate, Tax rate and Quantity!', { variant: 'error' });
                                            return;
                                        }

                                        // Calculate totalAmount and create a new overhead object
                                        const newOverhead = {
                                            ...overhead,
                                            totalAmount: overhead.rate * overhead.exRate * overhead.qty,
                                        };
                                        // setQuotation((prev) => ({ ...prev, overheads: [...prev.overheads, newOverhead] }));
                                        setJobcard((prev) => ({ ...prev, quotation: { ...prev.quotation, overheads: [...prev.quotation.overheads, newOverhead] } }));
                                        setOverHead({
                                            name: '',
                                            rate: '',
                                            exRate: '',
                                            qty: '',
                                            taxRate: '',
                                            hsnCode: '',
                                            totalAmount: 0
                                        });
                                    }
                                }>ADD CUSTOM OVERHEAD</Button>
                        </Grid>


                        {
                            jobcard?.quotation?.overheads?.length > 0 &&

                            <>
                                <Grid item xs={12} sx={{ p: 2 }}>
                                    <DataTable
                                        columns={overheadColumns}
                                        data={jobcard?.quotation.overheads}
                                    />
                                </Grid>
                                <Grid item xs={12} sx={{ p: 2 }}>
                                    <Typography variant="caption" display="block" gutterBottom> {'Note: GST Will be applicable as per standards.'.toUpperCase()}</Typography>
                                </Grid>

                                <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'flex-end', flexDirection: 'row' }}>
                                    <Typography variant='h6' sx={{ mr: 2 }}>
                                        TOTAL AMOUNT :
                                    </Typography>
                                    <Typography variant='h6'>
                                        {
                                            jobcard?.quotation.overheads.reduce((acc, curr) => acc + curr.totalAmount, 0).toFixed(2)
                                        }
                                    </Typography>
                                </Grid>
                            </>
                        }

                    </Grid>

                    <Grid item xs={12}>
                        <TextField
                            fullWidth
                            label='QUOTATION ADDRESS'
                            value={jobcard.quotationAddress}
                            onChange={(e) => {
                                setJobcard((prev) => ({
                                    ...prev,
                                    quotationAddress: e.target.value.toUpperCase(),
                                }));
                            }}
                            variant="outlined"
                        />
                    </Grid>

                    <Grid item xs={12} display='flex' justifyContent='space-between' alignItems='center'>
                        <Typography id="modal-modal-title" variant="h4" component="h2">
                            ADD TERMS & CONDITIONS
                        </Typography>
                        {
                            existingTerms !== 0 &&
                            <Button color='primary' variant='contained' onClick={() => setExistingTermsModal(true)}>
                                ADD EXISTING TERMS
                            </Button>
                        }
                    </Grid>

                    <Grid item xs={12} sx={{ mb: 4 }} display='flex' justifyContent='space-between' gap='10px' alignItems='center'>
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

                    {
                        jobcard.terms.length > 0 &&
                        <Grid item xs={12} sx={{ mb: 4 }}>
                            <List style={{ maxHeight: '300px', overflow: 'auto', border: '1px solid black', borderRadius: '10px' }}>
                                {jobcard.terms.map((term, index) => (
                                    <React.Fragment key={index}>
                                        <ListItem>
                                            <div style={{ display: 'flex', justifyContent: 'flex-start', gap: '20px', alignItems: 'center', width: '100%' }}>
                                                <ListItemText primary={`${index + 1}. ${term.toUpperCase()}`} />
                                                <IconButton color='error' variant='contained' onClick={() => removeTerm(index)}>
                                                    <DeleteForeverIcon />
                                                </IconButton>
                                            </div>
                                        </ListItem>
                                        {index !== jobcard.terms.length - 1 && <Divider />} {/* Add divider for all except the last item */}
                                    </React.Fragment>
                                ))}
                            </List>
                        </Grid>
                    }

                    <Grid item xs={6}>
                        <TextField
                            fullWidth
                            value={jobcard?.inquiry?.form?.portOfLoading}
                            label='POL'
                            onChange={(e) => {
                                setJobcard((prev) => ({
                                    ...prev,
                                    inquiry: {
                                        ...prev.inquiry,
                                        form: {
                                            ...prev.inquiry.form,
                                            portOfLoading: e.target.value.toUpperCase()
                                        }
                                    }
                                }));
                            }}
                            variant="outlined"
                        />
                    </Grid>
                    <Grid item xs={6}>
                        <TextField
                            fullWidth
                            label='POD'
                            value={jobcard?.inquiry?.form?.portOfDischarge}
                            onChange={(e) => {
                                setJobcard((prev) => ({
                                    ...prev,
                                    inquiry: {
                                        ...prev.inquiry,
                                        form: {
                                            ...prev.inquiry.form,
                                            portOfDischarge: e.target.value.toUpperCase()
                                        }
                                    }
                                }));
                            }}
                            variant="outlined"
                        />
                    </Grid>
                    <Grid item xs={6}>
                        <TextField
                            fullWidth
                            label='PICKUP LOCATION'
                            value={jobcard?.inquiry?.form?.pickUpAddress}
                            onChange={(e) => {
                                setJobcard((prev) => ({
                                    ...prev,
                                    inquiry: {
                                        ...prev.inquiry,
                                        form: {
                                            ...prev.inquiry.form,
                                            pickUpAddress: e.target.value.toUpperCase()
                                        }
                                    }
                                }));
                            }}
                            variant="outlined"
                        />
                    </Grid>
                    <Grid item xs={6}>

                        <LocalizationProvider dateAdapter={AdapterDayjs} >
                            <DatePicker
                                label="PICKUP DATE"
                                value={jobcard?.pickupDate}
                                onChange={(newValue) => {
                                    setJobcard((prev) => ({
                                        ...prev, pickupDate: newValue
                                    }));
                                }}
                                format="DD/MM/YYYY"
                                slotProps={{ textField: { fullWidth: true, required: true } }}
                            />
                        </LocalizationProvider>
                    </Grid>
                    <Grid item xs={6}>
                        <TextField
                            fullWidth
                            label='DELIVERY LOCATION'
                            value={jobcard?.inquiry?.form?.deliveryAddress}
                            onChange={(e) => {
                                setJobcard((prev) => ({
                                    ...prev,
                                    inquiry: {
                                        ...prev.inquiry,
                                        form: {
                                            ...prev.inquiry.form,
                                            deliveryAddress: e.target.value.toUpperCase()
                                        }
                                    }
                                }));
                            }}
                            variant="outlined"
                        />
                    </Grid>
                    <Grid item xs={6}>

                        <LocalizationProvider dateAdapter={AdapterDayjs} >
                            <DatePicker
                                label="DELIVERY DATE"
                                value={jobcard?.deliveryDate}
                                onChange={(newValue) => {
                                    setJobcard((prev) => ({
                                        ...prev, deliveryDate: newValue
                                    }));
                                }}
                                format="DD/MM/YYYY"
                                slotProps={{ textField: { fullWidth: true, required: true } }}
                            />
                        </LocalizationProvider>
                    </Grid>


                    {/* SHIPMENT *********************************************************************** */}
                    <Grid item xs={12}>
                        <Divider fullWidth />
                    </Grid>
                    <Grid item xs={6}>
                        <FormControl fullWidth variant="outlined">
                            <InputLabel id="import-export-label">SHIPMENT TYPE</InputLabel>
                            <Select
                                labelId="import-export-label"
                                label="SHIPMENT TYPE"
                                value={jobcard.shipmentType}
                                onChange={(e) => {
                                    setJobcard((prev) => ({ ...prev, shipmentType: e.target.value }));
                                }}
                            >
                                <MenuItem value="IMPORT">IMPORT</MenuItem>
                                <MenuItem value="EXPORT">EXPORT</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>
                    <Grid item xs={6}>
                        <FormControl fullWidth variant="outlined">
                            <InputLabel id="import-export-label">SHIPMENT SUB TYPE</InputLabel>
                            <Select
                                labelId="import-export-label"
                                label="SHIPMENT SUB TYPE"
                                value={jobcard.shipmentSubType}
                                onChange={(e) => {
                                    setJobcard((prev) => ({ ...prev, shipmentSubType: e.target.value }));
                                }}
                            >
                                <MenuItem value="AIR-C">By AIR (Commercial)</MenuItem>
                                <MenuItem value="AIR-N">By AIR (Non-Commercial)</MenuItem>
                                <MenuItem value="COURIER-C">By COURIER (Commercial)</MenuItem>
                                <MenuItem value="COURIER-N">By COURIER (Non-Commercial)</MenuItem>
                                <MenuItem value="SEA-LCL">By SEA (LCL)</MenuItem>
                                <MenuItem value="SEA-FCL">By SEA (FCL)</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>

                    {
                        jobcard.shipmentType === 'IMPORT' &&
                        <>
                            <Grid item xs={6}>
                                <TextField
                                    fullWidth
                                    label='IMPORTER NAME'
                                    value={jobcard.importerName}
                                    onChange={(e) => {
                                        setJobcard((prev) => ({
                                            ...prev,
                                            importerName: e.target.value.toUpperCase()
                                        }))
                                    }}
                                    variant="outlined"
                                />
                            </Grid>
                            <Grid item xs={6}>
                                <TextField
                                    fullWidth
                                    label='SUPPLIER NAME'
                                    value={jobcard.supplierName}
                                    onChange={(e) => {
                                        setJobcard((prev) => ({
                                            ...prev,
                                            supplierName: e.target.value.toUpperCase()
                                        }))
                                    }}
                                    variant="outlined"
                                />
                            </Grid>
                            <Grid item xs={6}>
                                <TextField
                                    fullWidth
                                    label='IMPORTER ADDRESS'
                                    value={jobcard.importerAddress}
                                    onChange={(e) => {
                                        setJobcard((prev) => ({
                                            ...prev,
                                            importerAddress: e.target.value.toUpperCase()
                                        }))
                                    }}
                                    variant="outlined"
                                />
                            </Grid>
                            <Grid item xs={6}>
                                <TextField
                                    fullWidth
                                    label='SUPPLIER ADDRESS'
                                    value={jobcard.supplierAddress}
                                    onChange={(e) => {
                                        setJobcard((prev) => ({
                                            ...prev,
                                            supplierAddress: e.target.value.toUpperCase()
                                        }))
                                    }}
                                    variant="outlined"
                                />
                            </Grid>
                        </>
                    }
                    {jobcard.shipmentType === 'EXPORT' &&
                        <>
                            <Grid item xs={6}>
                                <TextField
                                    fullWidth
                                    label='EXPORTER NAME'
                                    variant="outlined"
                                    value={jobcard.exporterName}
                                    onChange={(e) => {
                                        setJobcard((prev) => ({
                                            ...prev,
                                            exporterName: e.target.value.toUpperCase()
                                        }))
                                    }}
                                />
                            </Grid>
                            <Grid item xs={6}>
                                <TextField
                                    fullWidth
                                    label='CONSIGNEE NAME'
                                    variant="outlined"
                                    value={jobcard.consigneeName}
                                    onChange={(e) => {
                                        setJobcard((prev) => ({
                                            ...prev,
                                            consigneeName: e.target.value.toUpperCase()
                                        }))
                                    }}
                                />
                            </Grid>
                        </>
                    }

                    {
                        jobcard?.shipmentSubType?.startsWith('A') &&
                        <>
                            <Grid item xs={6}>
                                <TextField
                                    fullWidth
                                    label='MAWB NO.'
                                    value={jobcard.mawbNo}
                                    onChange={(e) => {
                                        setJobcard((prev) => ({
                                            ...prev,
                                            mawbNo: e.target.value.toUpperCase()
                                        }))
                                    }}
                                    variant="outlined"
                                />
                            </Grid>
                            <Grid item xs={6}>
                                <TextField
                                    fullWidth
                                    value={jobcard.hawbNo}
                                    onChange={(e) => {
                                        setJobcard((prev) => ({
                                            ...prev,
                                            hawbNo: e.target.value.toUpperCase()
                                        }))
                                    }}
                                    label='HAWB NO.'
                                    variant="outlined"
                                />
                            </Grid>
                        </>
                    }
                    {
                        jobcard?.shipmentSubType?.startsWith('S') &&

                        <>
                            <Grid item xs={6}>
                                <TextField
                                    fullWidth
                                    label='MBL NO.'
                                    value={jobcard.mblNo}
                                    onChange={(e) => {
                                        setJobcard((prev) => ({
                                            ...prev,
                                            mblNo: e.target.value.toUpperCase()
                                        }))
                                    }}
                                    variant="outlined"
                                />
                            </Grid>
                            <Grid item xs={6}>
                                <LocalizationProvider dateAdapter={AdapterDayjs} >
                                    <DatePicker
                                        label="MBL DATE"
                                        value={jobcard?.mblDate}
                                        onChange={(e) => {
                                            setJobcard((prev) => ({
                                                ...prev, mblDate: e
                                            }));
                                        }}
                                        format="DD/MM/YYYY"
                                        slotProps={{ textField: { fullWidth: true } }}
                                    />
                                </LocalizationProvider>
                            </Grid>
                            <Grid item xs={6}>
                                <TextField
                                    fullWidth
                                    label='HBL NO.'
                                    value={jobcard.hblNo}
                                    onChange={(e) => {
                                        setJobcard((prev) => ({
                                            ...prev,
                                            hblNo: e.target.value.toUpperCase()
                                        }))
                                    }}
                                    variant="outlined"
                                />
                            </Grid>
                            <Grid item xs={6}>
                                <LocalizationProvider dateAdapter={AdapterDayjs} >
                                    <DatePicker
                                        label="HBL DATE"
                                        value={jobcard?.hblDate}
                                        onChange={(e) => {
                                            setJobcard((prev) => ({
                                                ...prev, hblDate: e
                                            }));
                                        }}
                                        format="DD/MM/YYYY"
                                        slotProps={{ textField: { fullWidth: true } }}
                                    />
                                </LocalizationProvider>
                            </Grid>
                        </>
                    }
                    {
                        jobcard?.shipmentSubType?.startsWith('C') &&
                        <>
                            <Grid item xs={6}>
                                <TextField
                                    fullWidth
                                    label='HAWB NO.'
                                    value={jobcard.hawbNo}
                                    onChange={(e) => {
                                        setJobcard((prev) => ({
                                            ...prev,
                                            hawbNo: e.target.value.toUpperCase()
                                        }))
                                    }}
                                    variant="outlined"
                                />
                            </Grid>
                            <Grid item xs={6}>
                                <TextField
                                    fullWidth
                                    label='AWB NO.'
                                    value={jobcard.awbNo}
                                    onChange={(e) => {
                                        setJobcard((prev) => ({
                                            ...prev,
                                            awbNo: e.target.value.toUpperCase()
                                        }))
                                    }}
                                    variant="outlined"
                                />
                            </Grid>
                            {/* <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    label='DOCKET NO.'
                                    value={jobcard.docketNo}
                                    onChange={(e) => {
                                        setJobcard((prev) => ({
                                            ...prev,
                                            docketNo: e.target.value.toUpperCase()
                                        }))
                                    }}
                                    variant="outlined"
                                />
                            </Grid> */}
                        </>
                    }


                    <Grid item xs={12}>
                        <TextField
                            fullWidth
                            value={jobcard.carrierFlight}
                            onChange={(e) => {
                                setJobcard((prev) => ({
                                    ...prev,
                                    carrierFlight: e.target.value.toUpperCase()
                                }))
                            }}
                            label='CARRIER NAME'
                            variant="outlined"
                        />
                    </Grid>


                    {
                        jobcard?.shipmentSubType.startsWith('A') &&
                        <Grid item xs={6}>
                            <TextField
                                fullWidth
                                value={jobcard.airplaneNumber}
                                onChange={(e) => {
                                    setJobcard((prev) => ({
                                        ...prev,
                                        airplaneNumber: e.target.value.toUpperCase()
                                    }))
                                }}
                                label='AIRPLANE NUMBER'
                                variant="outlined"
                            />
                        </Grid>
                    }

                    {/* // iMPORT */}
                    {jobcard.shipmentType === 'IMPORT' &&
                    <>
                    <Grid item xs={6}>
                        <TextField
                            fullWidth
                            label='BILL OF ENTRY NO.'
                            variant="outlined"
                            value={jobcard.billOfEntryNo}
                            onChange={(e) => {
                                setJobcard((prev) => ({
                                    ...prev,
                                    billOfEntryNo: e.target.value.toUpperCase()
                                }))
                            }}
                        />
                    </Grid>

                    <Grid item xs={6}>
                        <LocalizationProvider dateAdapter={AdapterDayjs} >
                            <DatePicker
                                label="BILL OF ENTRY DATE"
                                value={jobcard?.billOfEntryDate}
                                onChange={(e) => {
                                    setJobcard((prev) => ({
                                        ...prev, billOfEntryDate: e
                                    }));
                                }}
                                format="DD/MM/YYYY"
                                slotProps={{ textField: { fullWidth: true } }}
                            />
                        </LocalizationProvider>
                    </Grid>
                    </>
                    }
                    {/* // EXPORT */}
                    {jobcard.shipmentType === 'EXPORT' &&
                    <>
                    <Grid item xs={6}>
                        <TextField
                            fullWidth
                            label='SHIPPING BILL NO.'
                            variant="outlined"
                            value={jobcard.shippingBillNo}
                            onChange={(e) => {
                                setJobcard((prev) => ({
                                    ...prev,
                                    shippingBillNo: e.target.value.toUpperCase()
                                }))
                            }}
                        />
                    </Grid>

                    <Grid item xs={6}>
                        <LocalizationProvider dateAdapter={AdapterDayjs} >
                            <DatePicker
                                label="SHIPPING BILL DATE"
                                value={jobcard?.shippingBillDate}
                                onChange={(e) => {
                                    setJobcard((prev) => ({
                                        ...prev, shippingBillDate: e
                                    }));
                                }}
                                format="DD/MM/YYYY"
                                slotProps={{ textField: { fullWidth: true } }}
                            />
                        </LocalizationProvider>
                    </Grid>
                    </>
                    }
                    {
                        jobcard?.shipmentSubType?.includes('SEA') &&

                        <>
                            <Grid item xs={6}>
                                <TextField
                                    fullWidth
                                    label='CONTAINER NO.'
                                    variant="outlined"
                                    value={jobcard.containerNo}
                                    onChange={(e) => {
                                        setJobcard((prev) => ({
                                            ...prev,
                                            containerNo: e.target.value.toUpperCase()
                                        }))
                                    }}
                                />
                            </Grid>
                            <Grid item xs={6}>
                                <TextField
                                    fullWidth
                                    label='SEAL NO'
                                    variant="outlined"
                                    value={jobcard.sealNo}
                                    onChange={(e) => {
                                        setJobcard((prev) => ({
                                            ...prev,
                                            sealNo: e.target.value.toUpperCase()
                                        }))
                                    }}
                                />
                            </Grid>
                            <Grid item xs={6}>
                                <TextField
                                    fullWidth
                                    value={jobcard.vesselName}
                                    onChange={(e) => {
                                        setJobcard((prev) => ({
                                            ...prev,
                                            vesselName: e.target.value.toUpperCase()
                                        }))
                                    }}
                                    label='VESSEL NAME/NO.'
                                    variant="outlined"
                                />
                            </Grid>
                        </>
                    }
                    <Grid item xs={6}>
                        <TextField
                            fullWidth
                            label='IGM NO.'
                            value={jobcard.igmNo}
                            onChange={(e) => {
                                setJobcard((prev) => ({
                                    ...prev,
                                    igmNo: e.target.value.toUpperCase()
                                }))
                            }}
                            variant="outlined"
                        />
                    </Grid>
                    <Grid item xs={6}>
                        <LocalizationProvider dateAdapter={AdapterDayjs} >
                            <DatePicker
                                label="IGM DATE"
                                value={jobcard?.igmDate}
                                onChange={(e) => {
                                    setJobcard((prev) => ({
                                        ...prev, igmDate: e
                                    }));
                                }}
                                format="DD/MM/YYYY"
                                slotProps={{ textField: { fullWidth: true } }}
                            />
                        </LocalizationProvider>
                    </Grid>

                    <Grid item xs={6}>
                        <TextField
                            fullWidth
                            label='INWARD NO.'
                            value={jobcard.inwardNo}
                            onChange={(e) => {
                                setJobcard((prev) => ({
                                    ...prev,
                                    inwardNo: e.target.value.toUpperCase()
                                }))
                            }}
                            variant="outlined"
                        />
                    </Grid>
                    <Grid item xs={6}>
                        <LocalizationProvider dateAdapter={AdapterDayjs} >
                            <DatePicker
                                label="INWARD DATE"
                                value={jobcard?.inwardDate}
                                onChange={(e) => {
                                    setJobcard((prev) => ({
                                        ...prev, inwardDate: e
                                    }));
                                }}
                                format="DD/MM/YYYY"
                                slotProps={{ textField: { fullWidth: true } }}
                            />
                        </LocalizationProvider>
                    </Grid>

                    <Grid item xs={6}>
                        <TextField
                            fullWidth
                            label='SUPPLIER INVOICE NO.'
                            value={jobcard.splrNo}
                            onChange={(e) => {
                                setJobcard((prev) => ({
                                    ...prev,
                                    splrNo: e.target.value.toUpperCase()
                                }))
                            }}
                            variant="outlined"
                        />
                    </Grid>

                    <Grid item xs={6}>
                        <LocalizationProvider dateAdapter={AdapterDayjs} >
                            <DatePicker
                                label="SUPPLIER INVOICE DATE"
                                value={jobcard?.splrDate}
                                onChange={(e) => {
                                    setJobcard((prev) => ({
                                        ...prev, splrDate: e
                                    }));
                                }}
                                format="DD/MM/YYYY"
                                slotProps={{ textField: { fullWidth: true, required: true } }}
                            />
                        </LocalizationProvider>

                    </Grid>

                    {/* OVERSEAS AGENT */}
                    <>
                        <Grid item xs={12}>
                            <Divider fullWidth />
                        </Grid>
                        <Grid item xs={12}>
                            <Typography variant="overline" display="block" gutterBottom>OVERSEAS AGENT INFO</Typography>
                        </Grid>
                        <Grid item xs={6}>
                            <TextField
                                fullWidth
                                label=' COMPANY NAME'
                                value={jobcard.overseasAgent.companyName}
                                onChange={(e) => {
                                    setJobcard((prev) => ({
                                        ...prev,
                                        overseasAgent: {
                                            ...prev.overseasAgent,
                                            companyName: e.target.value.toUpperCase()
                                        }
                                    }))
                                }}
                                variant="outlined"
                            />
                        </Grid>
                        <Grid item xs={6}>
                            <TextField
                                fullWidth
                                label='CONTACT PERSON NAME'
                                value={jobcard.overseasAgent.contactPersonName}
                                onChange={(e) => {
                                    setJobcard((prev) => ({
                                        ...prev,
                                        overseasAgent: {
                                            ...prev.overseasAgent,
                                            contactPersonName: e.target.value.toUpperCase()
                                        }
                                    }))
                                }}
                                variant="outlined"
                            />
                        </Grid>
                        <Grid item xs={6}>
                            <TextField
                                fullWidth
                                label='CONTACT PERSON NUMBER'
                                value={jobcard.overseasAgent.contactPersonNumber}
                                onChange={(e) => {
                                    if (e.target.value.length > 10) return
                                    setJobcard((prev) => ({
                                        ...prev,
                                        overseasAgent: {
                                            ...prev.overseasAgent,
                                            contactPersonNumber: e.target.value.toUpperCase()
                                        }
                                    }))
                                }}
                                variant="outlined"

                            />
                        </Grid>
                        <Grid item xs={6}>
                            <TextField
                                fullWidth
                                label='CONTACT PERSON EMAIL'
                                value={jobcard.overseasAgent.contactPersonEmail}
                                onChange={(e) => {
                                    setJobcard((prev) => ({
                                        ...prev,
                                        overseasAgent: {
                                            ...prev.overseasAgent,
                                            contactPersonEmail: e.target.value
                                        }
                                    }))
                                }}
                                variant="outlined"
                            />
                        </Grid>
                        <Grid item xs={6}>
                            <TextField
                                fullWidth
                                label='COUNTRY'
                                value={jobcard.overseasAgent.country}
                                onChange={(e) => {
                                    setJobcard((prev) => ({
                                        ...prev,
                                        overseasAgent: {
                                            ...prev.overseasAgent,
                                            country: e.target.value.toUpperCase()
                                        }
                                    }))
                                }}
                                variant="outlined"
                            />
                        </Grid>
                        <Grid item xs={6}>
                            <TextField
                                fullWidth
                                label='COMPANY ADDRESS'
                                value={jobcard.overseasAgent.companyAddress}
                                onChange={(e) => {
                                    setJobcard((prev) => ({
                                        ...prev,
                                        overseasAgent: {
                                            ...prev.overseasAgent,
                                            companyAddress: e.target.value.toUpperCase()
                                        }
                                    }))
                                }}
                                variant="outlined"
                            />
                        </Grid>

                        <Grid item xs={12}>
                            <Divider fullWidth />
                        </Grid>
                    </>

                    {/* TRANSPORT INFO */}
                    <>
                        <Grid item xs={12}>
                            <Typography variant="overline" display="block" gutterBottom>TRANSPORT INFO</Typography>
                        </Grid>
                        <Grid item xs={6}>
                            <TextField
                                fullWidth
                                label=' COMPANY NAME'
                                value={jobcard.transport.companyName}
                                onChange={(e) => {
                                    setJobcard((prev) => ({
                                        ...prev,
                                        transport: {
                                            ...prev.transport,
                                            companyName: e.target.value.toUpperCase()
                                        }
                                    }))
                                }}
                                variant="outlined"
                            />
                        </Grid>
                        <Grid item xs={6}>
                            <TextField
                                fullWidth
                                label='CONTACT PERSON NAME'
                                value={jobcard.transport.contactPersonName}
                                onChange={(e) => {
                                    setJobcard((prev) => ({
                                        ...prev,
                                        transport: {
                                            ...prev.transport,
                                            contactPersonName: e.target.value.toUpperCase()
                                        }
                                    }))
                                }}
                                variant="outlined"
                            />
                        </Grid>
                        <Grid item xs={6}>
                            <TextField
                                fullWidth
                                label='CONTACT PERSON NUMBER'
                                value={jobcard.transport.contactPersonNumber}
                                onChange={(e) => {
                                    if (e.target.value.length > 10) return
                                    setJobcard((prev) => ({
                                        ...prev,
                                        transport: {
                                            ...prev.transport,
                                            contactPersonNumber: e.target.value
                                        }
                                    }))
                                }}
                                variant="outlined"
                            />
                        </Grid>
                        <Grid item xs={6}>
                            <TextField
                                fullWidth
                                label='CONTACT PERSON EMAIL'
                                value={jobcard.transport.contactPersonEmail}
                                onChange={(e) => {
                                    setJobcard((prev) => ({
                                        ...prev,
                                        transport: {
                                            ...prev.transport,
                                            contactPersonEmail: e.target.value
                                        }
                                    }))
                                }}
                                variant="outlined"
                            />
                        </Grid>
                        <Grid item xs={6}>
                            <TextField
                                fullWidth
                                label='CITY'
                                value={jobcard.transport.city}
                                onChange={(e) => {
                                    setJobcard((prev) => ({
                                        ...prev,
                                        transport: {
                                            ...prev.transport,
                                            city: e.target.value.toUpperCase()
                                        }
                                    }))
                                }}
                                variant="outlined"
                            />
                        </Grid>
                        <Grid item xs={6}>
                            <TextField
                                fullWidth
                                label='COUNTRY'
                                value={jobcard.transport.country}
                                onChange={(e) => {
                                    setJobcard((prev) => ({
                                        ...prev,
                                        transport: {
                                            ...prev.transport,
                                            country: e.target.value.toUpperCase()
                                        }
                                    }))
                                }}
                                variant="outlined"
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <TextField
                                fullWidth
                                label='COMPANY ADDRESS'
                                value={jobcard.transport.companyAddress}
                                onChange={(e) => {
                                    setJobcard((prev) => ({
                                        ...prev,
                                        transport: {
                                            ...prev.transport,
                                            companyAddress: e.target.value.toUpperCase()
                                        }
                                    }))
                                }}
                                variant="outlined"
                            />
                        </Grid>

                    </>
                    <Grid item xs={12}>
                        <FormControl component="fieldset">
                            <Typography variant="subtitle2" gutterBottom>
                                STATUS
                            </Typography>
                            <RadioGroup
                                row
                                value={jobcard?.status || 'Live'}
                                onChange={handleJobcardStatusChange}
                            >
                                <FormControlLabel value="Live" control={<Radio />} label="Live" />
                                <FormControlLabel value="Cancelled" control={<Radio />} label="Cancelled" />
                            </RadioGroup>
                        </FormControl>
                    </Grid>

                    <Grid item xs={12}>
                        <Divider fullWidth />
                    </Grid>

                    <Grid item xs={12}>
                        <Checkbox
                            checked={jobcard?.trackingUpdates}
                            onChange={(event) => {
                                setJobcard((prev) => ({
                                    ...prev,
                                    trackingUpdates: !jobcard?.trackingUpdates
                                }))
                            }}
                            color="primary"
                            inputProps={{ 'aria-label': 'controlled' }}
                        />
                        Do you want Tracking Updates?
                    </Grid>
                    {jobcard.trackingUpdates && (
                        <Grid item xs={12}>
                            <TextField
                                label="CLIENT EMAIL"
                                variant="outlined"
                                fullWidth
                                required
                                value={jobcard?.quotation?.clientEmail}
                                onChange={(e) => {
                                    setJobcard((prev) => ({
                                        ...prev,
                                        quotation: {
                                            ...prev.quotation,
                                            clientEmail: e.target.value
                                        }
                                    }))
                                }}
                            />
                        </Grid>
                    )}




                </Grid>

                <Grid item xs={12} display='flex' gap='10px' justifyContent='flex-end' sx={{ mt: 2 }}>

                    <LoadingButton variant="contained" color="primary" loading={loading} onClick={handleSaveJobcard}>
                        UPDATE
                    </LoadingButton>
                    <Button variant="contained" color="error" onClick={() => {
                        navigate(paths.dashboard.internationalGroup.jobcard);
                    }} >
                        CANCEL
                    </Button>
                </Grid>

            </Box>

            <Dialog open={cancelConfirmOpen} onClose={handleRejectCancelStatus}>
                <DialogTitle>Cancel job card</DialogTitle>
                <DialogContent>
                    Are you sure you want to mark this job card as Cancelled?
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleRejectCancelStatus}>No</Button>
                    <Button onClick={handleConfirmCancelStatus} variant="contained" color="error">
                        Yes
                    </Button>
                </DialogActions>
            </Dialog>
        </Container >
    );
}
