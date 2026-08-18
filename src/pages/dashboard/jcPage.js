import { Helmet } from 'react-helmet-async';
// @mui
import { alpha } from '@mui/material/styles';
import { Container, Box, Typography, Button, Grid, TextField, Select, MenuItem, InputLabel, FormControl, Divider, Backdrop, CircularProgress, IconButton, InputAdornment } from '@mui/material';
// components
import { useSettingsContext } from 'src/components/settings';
import { useLocation, useNavigate } from 'react-router-dom';
import DataTable from 'react-data-table-component';
import { useSnackbar } from 'src/components/snackbar';
import { useState, useEffect } from 'react';
import axios, { endpoints } from 'src/utils/axios';
import DeleteIcon from '@mui/icons-material/Delete';
import SaveIcon from '@mui/icons-material/Save';
import CancelIcon from '@mui/icons-material/Cancel';
import EditIcon from '@mui/icons-material/Edit';
import Checkbox from '@mui/material/Checkbox';
import LoadingButton from '@mui/lab/LoadingButton';
import { paths } from 'src/routes/paths';
import dayjs from 'dayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers';
// ----------------------------------------------------------------------

export default function JobcardCreateView() {
    const settings = useSettingsContext();
    const location = useLocation();
    const navigate = useNavigate();
    const { enqueueSnackbar } = useSnackbar();
    const [loading, setLoading] = useState(false);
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

    const leadData = location?.state;
    const [isLoadingJobcard, setIsLoadingJobcard] = useState(false);
    const [jobcard, setJobcard] = useState({
        trackingUpdates: false,
        date: '',
        number: '',
        leadId: '',
        inquiry: {
            form: {
                shipmentTerm: '',
                totalGrossWeight: '',
                totalNetWeight: '',
                typeOfPacking: ''
            }
        },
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
        inwardNo: '',
        pickupDate: null,
        deliveryDate: null,
        igmDate: null,
        inwardDate: null,
        splrDate: null,
        billOfEntryDate: null,
        shippingBillDate: null,
        mblDate: null,
        hblDate: null,
        sealNo: '',
        splrNo: '',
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
        terms: []
    });


    useEffect(() => {
        setIsLoadingJobcard(true);
        let trackingUpdatesState = false;
        if (leadData?.quotation?.clientEmail) {
            trackingUpdatesState = true;
        };
        const jobDate = dayjs();
        setJobcard((prev) => ({
            ...prev,
            trackingUpdates: trackingUpdatesState,
            // number: `MJ${new Date().getTime()}`,
            leadId: leadData._id,
            inquiry: {
                number: leadData.inquiry.number,
                date: dayjs(leadData.inquiry.date),
                source: leadData.inquiry.source,
                place: leadData.inquiry.place,
                form: {
                    shipmentTerm: leadData.inquiry.form.shipmentTerm,
                    commodity: leadData.inquiry.form.commodity,
                    typeOfPacking: leadData.inquiry.form.typeOfPacking,
                    numberOfPackages: leadData.inquiry.form.numberOfPackages,
                    grossWeight: leadData.inquiry.form.grossWeight,
                    portOfLoading: leadData.inquiry.form.portOfLoading,
                    portOfDischarge: leadData.inquiry.form.portOfDischarge,
                    pickUpAddress: leadData.inquiry.form.pickUpAddress,
                    deliveryAddress: leadData.inquiry.form.deliveryAddress,
                    dimensions: leadData.inquiry.form.dimensions,
                    totalGrossWeight: leadData.inquiry.form.dimensions.reduce((acc, sum) => {
                        const net = parseFloat(sum.grossWeight) * parseFloat(sum.qty);
                        return acc + net;
                    }, 0),
                    totalNetWeight: leadData.inquiry.form.dimensions.reduce((acc, sum) => {
                        const gross = parseFloat(sum.netWeight) * parseFloat(sum.qty);
                        return acc + gross;
                    }, 0),
                    rFactor: leadData.inquiry.form.rFactor
                }
            },
            quotation: leadData.quotation,
            carrierFlight: leadData?.quotation?.carrier,
            pickupDate: null,
            deliveryDate: null,
            igmDate: null,
            inwardDate: null,
            splrDate: null,
            terms: leadData.terms,
            quotationAddress: leadData.quotationAddress || leadData?.quotation?.clientAddress || '',
        }));

        setTimeout(() => {
            setJobcard((prev) => ({ ...prev, date: jobDate }))
            setIsLoadingJobcard(false);
        }, 2000);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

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

        if (jobcard.transport.contactPersonNumber && jobcard.transport.contactPersonNumber === '0000000000') {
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

        axios.post(endpoints.jobcard.add, jobcard)
            .then((res) => {
                enqueueSnackbar('Jobcard added successfully!', { variant: 'success' });
                navigate(paths.dashboard.internationalGroup.jobcard);
                setLoading(false);

            }).catch((err) => {
                enqueueSnackbar(err.error || 'Something went wrong!', { variant: 'error' });
                setLoading(false);
            })
    };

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
    }

    return (
        <Container maxWidth={settings.themeStretch ? false : 'xl'}>
            <Helmet>
                <title>Create: JOBCARD</title>
            </Helmet>
            <Typography variant="h4"> CREATE JOB CARD </Typography>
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
                    {/* <Grid item xs={6}>
                        <TextField
                            fullWidth
                            label='JOB NO.'
                            disabled
                            variant="outlined"
                            value={jobcard?.number}
                        />
                    </Grid> */}
                    <Grid item xs={6}>
                        <LocalizationProvider dateAdapter={AdapterDayjs} >
                            <DatePicker
                                label="JOB DATE"
                                value={jobcard?.date || null}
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
                                <MenuItem value="DDP">DDU (Delivered Duty UnPaid)</MenuItem>
                                <MenuItem value="C&F">C&F (Cost & Freight )</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>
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
                        <Typography sx={{ ml: 1 }}>Dimensions</Typography>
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

                            <Grid item xs={6}>
                                <TextField
                                    fullWidth
                                    label='EXPORTER ADDRESS'
                                    value={jobcard.exporterAddress}
                                    onChange={(e) => {
                                        setJobcard((prev) => ({
                                            ...prev,
                                            exporterAddress: e.target.value.toUpperCase()
                                        }))
                                    }}
                                    variant="outlined"
                                />
                            </Grid>
                            <Grid item xs={6}>
                                <TextField
                                    fullWidth
                                    label='CONSIGNEE ADDRESS'
                                    value={jobcard.consigneeAddress}
                                    onChange={(e) => {
                                        setJobcard((prev) => ({
                                            ...prev,
                                            consigneeAddress: e.target.value.toUpperCase()
                                        }))
                                    }}
                                    variant="outlined"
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
                                            contactPersonName: e.target.value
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
                        SUBMIT
                    </LoadingButton>
                    <Button variant="contained" color="error" onClick={() => {
                        navigate(paths.dashboard.internationalGroup.lead);
                    }} >
                        CANCEL
                    </Button>
                </Grid>

            </Box>
        </Container>
    );
}
