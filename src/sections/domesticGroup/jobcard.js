// @mui
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
// components
import { useSettingsContext } from 'src/components/settings';
import { useLocation, useNavigate } from 'react-router';
import { Autocomplete, Grid, TextField, InputAdornment, FormControl, InputLabel, Select, MenuItem, IconButton, Button, Divider, Backdrop, CircularProgress, Modal, Box } from '@mui/material';
import dayjs from 'dayjs';
import { useEffect, useState } from 'react';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import AddIcon from '@mui/icons-material/Add';
import DataTable from 'react-data-table-component';
import DeleteIcon from '@mui/icons-material/Delete';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import NavigateBeforeIcon from '@mui/icons-material/NavigateBefore';
import { useSnackbar } from 'src/components/snackbar';
import EditIcon from '@mui/icons-material/Edit';
import SaveIcon from '@mui/icons-material/Save';
import * as Yup from 'yup';
import CancelIcon from '@mui/icons-material/Cancel';
import axios, { endpoints } from 'src/utils/axios';
import Sticker from './sticker'


// ----------------------------------------------------------------------
const initialState = {
    id: '',
    number: '',
    date: null,
    shipper: {
        name: '',
        address: '',
        pincode: '',
        contactPersonName: '',
        contactPersonMobileNumber: '',
        email: '',
    },
    consignee: {
        name: '',
        address: '',
        pincode: '',
        contactPersonName: '',
        contactPersonMobileNumber: '',
        email: '',
    },
    supplierInvoiceNumber: '',
    invoiceDate: null,
    mode: '',
    remark: '',
    rFactor: null,
    commodity: '',
    returnWarehouseAddress: '',
    noOfPackages: '',
    dimensions: [
        // { length: "12", breadth: "12", height: "12", qty: "2", grossWeight: "12", netWeight: "12" }
    ],
    totalVolumetricWeight: '',
    totalGrossWeight: '',
    chargableWeight: '',
    houseDocketNumbers: [],
    masterDocketNumber: '',
};

const schema = Yup.object().shape({
    date: Yup.date().nullable().required('Jobcard date is required'),
    shipper: Yup.object().shape({
        name: Yup.string().trim().matches(/^[A-Za-z\s]+$/, 'Shipper name must contain only letters and spaces').nullable().required('Shipper name is required'),
        address: Yup.string().trim().test('notAllDigits', 'Shipper address cannot be all digits', (value) => !/^\d+$/.test(value)).required('Shipper address is required'),
        pincode: Yup.string().trim().required('Shipper pincode is required').max(6, 'Shipper pincode must be 6 digits')
            .min(6, 'Shipper pincode must be 6 digits'),
        contactPersonName: Yup.string().trim().matches(/^[A-Za-z\s]+$/, 'Contact person name must contain only letters and spaces'),
        contactPersonMobileNumber: Yup.string().trim().matches(/^[0-9]{10}$/, 'Contact person number must be exactly 10 digits').test('notAllZero', 'Contact person number cannot be all zeros!', (value) => !/^0+$/.test(value)),
        email: Yup.string().trim().email('Invalid email'),
    }),
    consignee: Yup.object().shape({
        name: Yup.string().trim().matches(/^[A-Za-z\s]+$/, 'Consignee name must contain only letters and spaces').nullable().required('Consignee name is required'),
        address: Yup.string().trim().test('notAllDigits', 'Consignee address cannot be all digits', (value) => !/^\d+$/.test(value)).required('Consignee address is required'),
        pincode: Yup.string().trim().required('Consignee pincode is required').max(6, 'Consignee pincode must be 6 digits')
            .min(6, 'Consignee pincode must be 6 digits'),
        contactPersonName: Yup.string().trim().matches(/^[A-Za-z\s]+$/, 'Contact person name must contain only letters and spaces'),
        contactPersonMobileNumber: Yup.string().trim().matches(/^[0-9]{10}$/, 'Contact person number must be exactly 10 digits').test('notAllZero', 'Contact person number cannot be all zeros!', (value) => !/^0+$/.test(value)),
        email: Yup.string().trim().email('Invalid email'),
    }),
    supplierInvoiceNumber: Yup.string().required('Supplier invoice number is required'),
    invoiceDate: Yup.date().nullable().required('Invoice date is required'),
    mode: Yup.string().required('Mode of transport is required'),
    remark: Yup.string().trim().nullable(),
    rFactor: Yup.string().required('R Factor is required.'),
    commodity: Yup.string().trim().nullable(),
    returnWarehouseAddress: Yup.string().trim().nullable(),
    noOfPackages: Yup.string().required('Number of packages is required'),
    dimensions: Yup.array().of(
        Yup.object().shape({
            length: Yup.number().required('Length is required'),
            breadth: Yup.number().required('Width is required'),
            height: Yup.number().required('Height is required'),
            qty: Yup.number().required('Quantity is required'),
            grossWeight: Yup.number().required('Gross weight is required'),
            netWeight: Yup.number().required('Net weight is required'),
        })
    ),
    totalVolumetricWeight: Yup.number().required('Total volumetric weight is required'),
    totalGrossWeight: Yup.number().required('Total gross weight is required'),
    chargableWeight: Yup.number().required('Chargeable weight is required'),
});

const style = {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: '50%',
    height: '80%',
    bgcolor: 'background.paper',
    borderRadius: '10px',
    boxShadow: 24,
    overflowY: 'auto',
    p: 3,
};

export default function JobcardView() {
    const settings = useSettingsContext();
    const { enqueueSnackbar } = useSnackbar();
    const location = useLocation();
    const navigate = useNavigate();
    const [loader, setLoader] = useState(false);
    const action = new URLSearchParams(location.search).get('action');

    const [jobcard, setJobcard] = useState(initialState);
    const [startIndex, setStartIndex] = useState(0);
    const [endIndex, setEndIndex] = useState(2);

    const [editJC, setEditJC] = useState(false);
    const [viewModal, setViewModal] = useState(false);

    useEffect(() => {
        if (action === 'create') {
            setLoader(true);
            setJobcard((prev) => ({
                ...prev,
                number: `MCS${new Date().getTime()}`,
                date: dayjs(),
            }));
            setEditJC(false);
            setLoader(false);
        } else {
            const jobcardToUpdate = location.state;
            if (jobcardToUpdate) {
                setLoader(true);
                setJobcard((prev) => ({
                    ...prev,
                    number: jobcardToUpdate.number,
                    date: dayjs(jobcardToUpdate.date),
                    id: jobcardToUpdate._id,
                    shipper: {
                        name: jobcardToUpdate.shipper.name,
                        address: jobcardToUpdate.shipper.address,
                        pincode: jobcardToUpdate.shipper.pincode,
                        contactPersonName: jobcardToUpdate.shipper.contactPersonName,
                        contactPersonMobileNumber: jobcardToUpdate.shipper.contactPersonMobileNumber,
                        email: jobcardToUpdate.shipper.email,
                    },
                    consignee: {
                        name: jobcardToUpdate.consignee.name,
                        address: jobcardToUpdate.consignee.address,
                        pincode: jobcardToUpdate.consignee.pincode,
                        contactPersonName: jobcardToUpdate.consignee.contactPersonName,
                        contactPersonMobileNumber: jobcardToUpdate.consignee.contactPersonMobileNumber,
                        email: jobcardToUpdate.consignee.email,
                    },
                    supplierInvoiceNumber: jobcardToUpdate.supplierInvoiceNumber,
                    invoiceDate: dayjs(jobcardToUpdate.invoiceDate),
                    mode: jobcardToUpdate.mode,
                    remark: jobcardToUpdate.remark,
                    rFactor: jobcardToUpdate.rFactor,
                    commodity: jobcardToUpdate.commodity,
                    returnWarehouseAddress: jobcardToUpdate.returnWarehouseAddress,
                    noOfPackages: jobcardToUpdate.noOfPackages,
                    dimensions: jobcardToUpdate.dimensions,
                    houseDocketNumbers: jobcardToUpdate.houseDocketNumbers,
                    masterDocketNumber: jobcardToUpdate.masterDocketNumber
                }));
                setTimeout(() => {
                    setEditJC(true);
                    setLoader(false);
                }, 700)
            };
        };

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);


    const [dimension, setDimension] = useState({
        length: '',
        breadth: '',
        height: '',
        qty: '',
        grossWeight: '',
        netWeight: '',
    });
    const [editingIndex, setEditingIndex] = useState(null);

    const [editDimension, setEditDimension] = useState({
        length: '',
        breadth: '',
        height: '',
        qty: '',
        grossWeight: '',
        netWeight: '',
    });

    const handleEditDimensionChange = (field, value) => {
        setEditDimension((prev) => ({
            ...prev,
            [field]: value,
        }));
    };


    const handleDimensionChange = (field, value) => {
        setDimension((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    const handleEdit = (index) => {
        const dimensionToEdit = jobcard.dimensions[index];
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

    useEffect(() => {
        const totalGrossWeight = jobcard.dimensions.reduce((acc, curr) => acc + (parseFloat(curr.grossWeight) * parseFloat(curr.qty)), 0);
        const totalVolumetricWeight = jobcard.dimensions.reduce((acc, curr) => {
            const dimensionVolume = (parseFloat(curr.length) * parseFloat(curr.breadth) * parseFloat(curr.height)) / parseFloat(jobcard.rFactor);
            const dimensionWeight = dimensionVolume * parseFloat(curr.qty);
            return acc + dimensionWeight;
        }, 0);


        setJobcard((prevJobcard) => ({
            ...prevJobcard,

        }));
        setJobcard((prev) => ({ ...prev, totalGrossWeight, totalVolumetricWeight, chargableWeight: Math.max(totalGrossWeight, totalVolumetricWeight) }));
    }, [jobcard.dimensions, jobcard.rFactor])


    const handleCancelJC = () => {
        setJobcard(initialState);
        setDimension({
            length: '',
            breadth: '',
            height: '',
            qty: '',
            grossWeight: '',
            netWeight: '',
        });
        setEditDimension({
            length: '',
            breadth: '',
            height: '',
            qty: '',
            grossWeight: '',
            netWeight: '',
        });
        navigate(-1);
    };

    const validateAndSubmit = async (type) => {
        try {
            await schema.validate(jobcard, { abortEarly: false });
            console.log("🚀 ~ validateAndSubmit ~ jobcard:", jobcard)
            // Make API call here
            if (jobcard.dimensions.length === 0) {
                enqueueSnackbar('Please add at least one dimension!', { variant: 'error' });
                return;
            };

            const dimensionQty = jobcard.dimensions.reduce((acc, item) => acc + parseFloat(item.qty), 0);
            if (parseFloat(jobcard.noOfPackages) !== dimensionQty) {
                enqueueSnackbar('Number of packages must be equal to the sum of all package quantities!', { variant: 'error' });
                return;
            };


            if (jobcard.shipper.name === jobcard.consignee.name) {
                enqueueSnackbar('Shipper and consignee name cannot be same.', { variant: 'error' })
                return
            };
            if (jobcard.shipper.address === jobcard.consignee.address) {
                enqueueSnackbar('Shipper and consignee address cannot be same.', { variant: 'error' })
                return
            };
            if (jobcard.shipper.pincode === jobcard.consignee.pincode) {
                enqueueSnackbar('Shipper and consignee pincode cannot be same.', { variant: 'error' })
                return
            };
            if (jobcard.shipper.contactPersonName === jobcard.consignee.contactPersonName) {
                enqueueSnackbar('Shipper and consignee contact person name cannot be same.', { variant: 'error' })
                return
            };
            if (jobcard.shipper.contactPersonMobileNumber === jobcard.consignee.contactPersonMobileNumber) {
                enqueueSnackbar('Shipper and consignee contact number cannot be same.', { variant: 'error' })
                return
            };
            if (jobcard.shipper.email === jobcard.consignee.email) {
                enqueueSnackbar('Shipper and consignee email number cannot be same.', { variant: 'error' })
                return
            };

            const url = type === 'ADD' ? endpoints.domesticGroup.jobcard.add : endpoints.domesticGroup.jobcard.update;
            const successMessage = type === 'ADD' ? 'Jobcard added successfully' : 'Jobcard updated successfully';
            await handleJobcardAPI(url, jobcard, successMessage);
        } catch (error) {
            // Handle validation errors
            enqueueSnackbar(error.errors[0], { variant: 'error' });
        }
    };

    const handleJobcardAPI = async (url, payload, successMessage) => {
        try {
            setLoader(true);

            console.log({ payload })
            const response = await axios.post(url, payload);
            if (response?.data?.status) {
                setLoader(false);
                enqueueSnackbar(successMessage, { variant: 'success' });
                // Now after aading open a model and show all details
                setJobcard((prevJobcard) => ({
                    ...prevJobcard,
                    masterDocketNumber: response?.data?.data?.masterDocketNumber,
                    houseDocketNumbers: response?.data?.data?.houseDocketNumbers
                }))
                setViewModal(true);
                console.log("new Update", response?.data?.data?.houseDocketNumbers)
                console.log("Jobcard", jobcard.houseDocketNumbers)
            }
        } catch (error) {
            const errorMessage = error.error || 'Something Went Wrong!';
            console.error(errorMessage);
            enqueueSnackbar(errorMessage, { variant: 'error' });
        }
    };

    return (
        <Container maxWidth={settings.themeStretch ? false : 'xl'}>
            <Backdrop
                sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }}
                open={loader}
            >
                <CircularProgress color="inherit" />
            </Backdrop>
            <Typography variant="h4"> {action === 'create' ? 'CREATE DOMESTIC DOCKET' : 'UPDATE DOMESTIC DOCKET'} </Typography>

            <Grid container spacing={2} sx={{ mt: 2 }}>
                {
                    action !== 'create' &&
                    <Grid item xs={6}>
                        <TextField
                            label='JOB NO.'
                            fullWidth
                            name='jobNo'
                            value={jobcard.number}
                            disabled
                        />
                    </Grid>
                }

                <Grid item xs={action === 'create' ? 12 : 6}>
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                        <DatePicker
                            label="Date"
                            name='jobDate'
                            value={jobcard.date}
                            onChange={(date) => setJobcard((prev) => ({ ...prev, date }))}
                            minDate={action === 'create' ? dayjs() : null}
                            format='DD/MM/YYYY'
                            slotProps={{ textField: { fullWidth: true, required: true } }}
                        />
                    </LocalizationProvider>
                </Grid>

                <Grid item xs={12}>
                    <Divider />
                </Grid>
                <Grid item xs={6}>
                    <Typography variant='BODY2'>SHIPPER DETAILS : </Typography>
                </Grid>
                <Grid item xs={6}>
                    <Typography variant='BODY2'>CONSIGNEE DETAILS : </Typography>
                </Grid>

                <Grid item xs={6}>
                    <TextField
                        label='SHIPPER NAME'
                        fullWidth
                        required
                        name='shipper name'
                        value={jobcard.shipper.name}
                        onChange={(e) => setJobcard((prev) => ({ ...prev, shipper: { ...prev.shipper, name: e.target.value.toUpperCase() } }))}
                    />
                </Grid>
                <Grid item xs={6}>
                    <TextField
                        label='CONSIGNEE NAME'
                        fullWidth
                        required
                        name='consigneeName'
                        value={jobcard.consignee.name}
                        onChange={(e) => setJobcard((prev) => ({ ...prev, consignee: { ...prev.consignee, name: e.target.value.toUpperCase() } }))}
                    />
                </Grid>
                <Grid item xs={6}>
                    <TextField
                        label='SHIPPER ADDRESS'
                        fullWidth
                        required
                        name='shipperAddress'
                        value={jobcard.shipper.address}
                        onChange={
                            (e) => setJobcard((prev) => ({
                                ...prev,
                                shipper: { ...prev.shipper, address: e.target.value.toUpperCase() },
                            }))
                        }
                    />
                </Grid>
                <Grid item xs={6}>
                    <TextField
                        label='CONSIGNEE ADDRESS'
                        fullWidth
                        required
                        name='consigneeAddress'
                        value={jobcard.consignee.address}
                        onChange={
                            (e) => setJobcard((prev) => ({
                                ...prev,
                                consignee: { ...prev.consignee, address: e.target.value.toUpperCase() },
                            }))
                        }
                    />
                </Grid>


                <Grid item xs={6}>
                    <TextField
                        label='SHIPPER PINCODE'
                        fullWidth
                        required
                        type='number'
                        name='shipperPincode'
                        value={jobcard.shipper.pincode}
                        onChange={
                            (e) => {
                                if (e.target.value.length > 6) return;
                                setJobcard((prev) => ({
                                    ...prev,
                                    shipper: { ...prev.shipper, pincode: e.target.value.toUpperCase() },
                                }))
                            }}
                    />
                </Grid>
                <Grid item xs={6}>
                    <TextField
                        label='CONSIGNEE PINCODE'
                        fullWidth
                        required
                        type='number'
                        name='consigneePincode'
                        value={jobcard.consignee.pincode}
                        onChange={
                            (e) => {
                                if (e.target.value.length > 6) return;
                                setJobcard((prev) => ({
                                    ...prev,
                                    consignee: { ...prev.consignee, pincode: e.target.value },
                                }))
                            }}
                    />
                </Grid>




                <Grid item xs={6}>
                    <TextField
                        label='SHIPPER CONTACT PERSON NAME'
                        fullWidth
                        name='shipperContactPerson'
                        value={jobcard.shipper.contactPersonName}
                        onChange={
                            (e) => setJobcard((prev) => ({
                                ...prev,
                                shipper: { ...prev.shipper, contactPersonName: e.target.value.toUpperCase() },
                            }))
                        }
                    />
                </Grid>
                <Grid item xs={6}>
                    <TextField
                        label='CONSIGNEE CONTACT PERSON NAME'
                        fullWidth
                        required
                        name='consigneeContactPerson'
                        value={jobcard.consignee.contactPersonName}
                        onChange={
                            (e) => setJobcard((prev) => ({
                                ...prev,
                                consignee: { ...prev.consignee, contactPersonName: e.target.value.toUpperCase() },
                            }))
                        }
                    />
                </Grid>

                <Grid item xs={6}>
                    <TextField
                        label='SHIPPER CONTACT PERSON NUMBER'
                        fullWidth
                        type='number'
                        name='shipperContactPersonNumber'
                        value={jobcard.shipper.contactPersonMobileNumber}
                        onChange={
                            (e) => {
                                if (e.target.value.length > 10) return
                                setJobcard((prev) => ({
                                    ...prev,
                                    shipper: { ...prev.shipper, contactPersonMobileNumber: e.target.value },
                                }))
                            }}
                        InputProps={{
                            startAdornment: <InputAdornment position="start">+91</InputAdornment>,
                        }}
                    />
                </Grid>
                <Grid item xs={6}>
                    <TextField
                        label='CONSIGNEE CONTACT PERSON NUMBER'
                        fullWidth
                        type='number'
                        required
                        name='consigneeContactPersonNumber'
                        value={jobcard.consignee.contactPersonMobileNumber}
                        onChange={
                            (e) => {
                                if (e.target.value.length > 10) return
                                setJobcard((prev) => ({
                                    ...prev,
                                    consignee: { ...prev.consignee, contactPersonMobileNumber: e.target.value },
                                }))
                            }}
                        InputProps={{
                            startAdornment: <InputAdornment position="start">+91</InputAdornment>,
                        }}
                    />
                </Grid>

                <Grid item xs={6}>
                    <TextField
                        label='SHIPPER CONTACT PERSON EMAIL'
                        fullWidth
                        name='shipperEmail'
                        value={jobcard.shipper.email}
                        onChange={
                            (e) => setJobcard((prev) => ({
                                ...prev,
                                shipper: { ...prev.shipper, email: e.target.value },
                            }))
                        }
                    />
                </Grid>
                <Grid item xs={6}>
                    <TextField
                        label='CONSIGNEE CONTACT PERSON EMAIL'
                        fullWidth
                        name='consigneeEmail'
                        value={jobcard.consignee.email}
                        onChange={
                            (e) => setJobcard((prev) => ({
                                ...prev,
                                consignee: { ...prev.consignee, email: e.target.value },
                            }))
                        }
                    />
                </Grid>


                <Grid item xs={12}>
                    <Divider />
                </Grid>

                <Grid item xs={6}>
                    <TextField
                        fullWidth
                        required
                        label="SUPPLIER INVOICE NUMBER"
                        name="fullname"
                        value={jobcard.supplierInvoiceNumber}
                        onChange={(e) => {
                            setJobcard((prev) => ({ ...prev, supplierInvoiceNumber: e.target.value.toUpperCase() }));
                        }}
                    />
                </Grid>
                <Grid item xs={6}>
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                        <DatePicker
                            fullWidth
                            label="INVOICE DATE"
                            name="invoiceDate"
                            format='DD/MM/YYYY'
                            value={jobcard.invoiceDate}
                            onChange={(date) => {
                                setJobcard((prev) => ({ ...prev, invoiceDate: date }));
                            }}
                            slotProps={{ textField: { fullWidth: true, required: true } }}
                        />
                    </LocalizationProvider>
                </Grid>



                <Grid item xs={6}>
                    <FormControl fullWidth required>
                        <InputLabel id="demo-simple-select-label">MODE</InputLabel>
                        <Select
                            labelId="demo-simple-select-label"
                            id="demo-simple-select"
                            value={jobcard.mode}
                            label="MODE"
                            name='age'
                            onChange={(e) => setJobcard((prev) => ({ ...prev, mode: e.target.value }))}
                        >
                            <MenuItem value='COURIER'>COURIER</MenuItem>
                            <MenuItem value='TRANSPORT'>TRANSPORT</MenuItem>
                        </Select>
                    </FormControl>
                </Grid>
                <Grid item xs={6}>
                    <TextField
                        label='REMARK'
                        fullWidth
                        name='remark'
                        value={jobcard.remark}
                        onChange={(e) => setJobcard((prev) => ({ ...prev, remark: e.target.value.toUpperCase() }))}
                    />
                </Grid>
                <Grid item xs={6}>
                    <Autocomplete
                        freeSolo
                        options={[4750, 5000, 6000, 10000000]}
                        value={jobcard.rFactor}
                        onChange={(event, newValue) => {
                            setJobcard((prev) => ({ ...prev, rFactor: newValue }));
                        }}
                        onInputChange={(e) => {
                            if (e?.target?.value) {
                                setJobcard((prev) => ({ ...prev, rFactor: e.target.value }))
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
                    <TextField
                        label='COMMODITY'
                        fullWidth
                        name='commodity'
                        value={jobcard.commodity}
                        onChange={
                            (e) => setJobcard((prev) => ({
                                ...prev,
                                commodity: e.target.value.toUpperCase()
                            }))
                        }
                    />
                </Grid>
                <Grid item xs={12}>
                    <Autocomplete
                        freeSolo
                        options={[
                            'MERIDIAN CARGO SERVICES, OFFICE NO. 102, SANT SRUSHTI APARTMENT, NEAR VETAL BUVA CHOWK, ZEAL COLLEGE ROAD, NARHE, PUNE, MAHARASHTRA - 411041, INDIA, Contact No. 7620199411.',
                            'MERIDIAN CARGO SERVICES, PUNE HUB - GODOWN NO. 7/8 BUCHADE WASTI, NEAR HARI OM KARYALAY. MARUNJI ROAD , HINJEWADI, TAL. MULSHI. DIST. PUNE – 411057, Contact No. 7620199411.',
                            'MERIDIAN CARGO SERVICES, BHIWANDI HUB - 3, JALARAM KUTIR BLDG, NR. NOERDHAN PETROL PUMP,NARPOLI, BHIWANDI ,MAHARASHTRA, Contact No. 7620199411.',
                            'MERIDIAN CARGO SERVICES, BHIWANDI HUB, BHIWANDI WAREHOUSE ADDRESS - GALA NO.46,GROUND FLOOR, RADHA KRISHNA INDUSTRIAL PARK, BUILDING NO. B/E, MUMBAI NASHIK HIGHWAY, PIMPLAS VILLAGE, TAL. BHIWANDI - 421302, Contact No. 7620199411.'
                        ]}
                        value={jobcard.returnWarehouseAddress}
                        onChange={(event, newValue) => {
                            setJobcard((prev) => ({ ...prev, returnWarehouseAddress: newValue }));
                        }}
                        onInputChange={(e) => {
                            if (e?.target?.value) {
                                setJobcard((prev) => ({ ...prev, returnWarehouseAddress: e.target.value.toUpperCase() }))
                            };
                        }
                        }
                        getOptionLabel={(option) => typeof option === 'number' ? option.toString() : option}
                        renderInput={(params) => (
                            <TextField
                                {...params}
                                label="RETURN WAREHOUSE ADDRESS"
                                name='returnWarehouseAddress'
                                variant="outlined"
                            />
                        )}
                    />
                </Grid>

                <Grid item xs={12}>
                    <Divider />
                </Grid>
                <Grid item xs={6}>
                    <TextField fullWidth label='NUMBER OF PACKAGES' type='number' value={jobcard.noOfPackages} onChange={(e) => setJobcard((prev) => ({ ...prev, noOfPackages: e.target.value }))} />
                </Grid>
                <Grid item xs={6} display='flex' justifyContent='flex-end' alignItems='center'>
                    <Button size='small' startIcon={<AddIcon />} variant='contained' color='primary' onClick={() => {

                        if (!jobcard.noOfPackages || parseFloat(jobcard.noOfPackages) <= 0) {
                            enqueueSnackbar('Please enter a value greater than 0 for number of packages!', { variant: 'error' });
                            return;
                        };

                        if (dimension.qty === null || dimension.length === null || dimension.breadth === null || dimension.height === null || dimension.grossWeight === null || dimension.netWeight === null) {
                            enqueueSnackbar('Please fill all the fields!!', { variant: 'error' })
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
                            enqueueSnackbar('Please enter values greater than 0 for No. of Packages, Length, Width, and Height!', { variant: 'error' });
                            return;
                        };


                        if (!jobcard.rFactor) {
                            enqueueSnackbar('Please enter R Factor value!', { variant: 'error' });
                            return;
                        };

                        //  I want to add the no dimension.qty by adding all qty in dimension array less than if there are no packages value
                        const prevDimensionQty = jobcard.dimensions.reduce((acc, item) => acc + parseFloat(item.qty), 0);
                        const dimensionQty = prevDimensionQty + parseFloat(dimension.qty);
                        if (parseFloat(jobcard.noOfPackages) < dimensionQty) {
                            enqueueSnackbar('Number of packages cannot be greater than the sum of all package quantities!', { variant: 'error' });
                            return;
                        };

                        // Calculate totalAmount and create a new overhead object
                        const newDimension = {
                            ...dimension,
                        };

                        setJobcard((prev) => ({ ...prev, dimensions: [...prev.dimensions, newDimension] }));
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
                    jobcard.dimensions.length > 0 &&
                    <>
                        <Grid item xs={12} sx={{ p: 4 }}>
                            DIMENSIONS
                            <DataTable
                                data={jobcard.dimensions}
                                columns={[
                                    {
                                        name: 'NO. OF PKG',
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
                                        name: 'NET WT.',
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
                                    },

                                    {
                                        name: 'GROSS WT.',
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
                                    },
                                    {
                                        name: 'VOL. WT.',
                                        selector: (row, index) => {
                                            const volumeWeight = ((row.length * row.breadth * row.height) / parseFloat(jobcard.rFactor)) * parseFloat(row.qty);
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
                                                                    const updatedDimensions = [...jobcard.dimensions];
                                                                    updatedDimensions[editingIndex] = editedDimension;
                                                                    setJobcard((prev) => ({ ...prev, dimensions: updatedDimensions }));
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
                                                                    const newDimensions = jobcard.dimensions.filter((_, i) => i !== index);
                                                                    setJobcard((prev) => ({ ...prev, dimensions: newDimensions }));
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
                        <Grid item xs={4}>
                            <TextField
                                fullWidth
                                disabled
                                name='totalWeight'
                                label='TOTAL GROSS WEIGHT'
                                value={jobcard.totalGrossWeight}
                            />
                        </Grid>
                        <Grid item xs={4}>
                            <TextField
                                fullWidth
                                disabled
                                name='chargableWeight'
                                label='CHARGABLE WEIGHT'
                                value={jobcard.chargableWeight}
                            />
                        </Grid>
                        <Grid item xs={4}>
                            <TextField
                                fullWidth
                                disabled
                                name='volumetricWeight'
                                label='TOTAL VOLUMETRIC WEIGHT'
                                value={jobcard.totalVolumetricWeight ? jobcard?.totalVolumetricWeight?.toFixed(2) : ''}
                            />
                        </Grid>
                    </>
                }

                <Grid item xs={12}>
                    <Divider />
                </Grid>

                {/* Make two buttons create and cancel  */}
                <Grid item xs={12} display='flex' justifyContent='flex-end' alignItems='center' gap='10px'>
                    <Button variant='contained' color='primary' onClick={editJC ? () => validateAndSubmit('UPDATE') : () => validateAndSubmit('ADD')} >{editJC ? 'UPDATE' : 'CREATE'}</Button>
                    <Button variant='contained' color='error' onClick={handleCancelJC}>CANCEL</Button>
                </Grid>

            </Grid>


            <Modal
                open={viewModal}
                aria-labelledby="modal-modal-title"
                aria-describedby="modal-modal-description"
            >
                <Box sx={style}>
                    <Typography id="modal-modal-title" variant="h6" component="h2">
                        DOCKET STICKERS
                    </Typography>
                    {console.log({ jobcard })}
                    {
                        parseInt(jobcard.noOfPackages, 10) > 2 &&
                        <div style={{ display: 'flex', flexDirection: 'row', gap: '10px', justifyContent: 'flex-end' }}>
                            <IconButton disabled={startIndex === 0} onClick={() => {
                                // Decrement startIndex to show the previous set of records
                                setStartIndex(prevIndex => Math.max(0, prevIndex - 2));
                                setEndIndex(prevIndex => Math.max(2, prevIndex - 2));

                            }} ><NavigateBeforeIcon /></IconButton>
                            <IconButton
                                disabled={
                                    endIndex >= parseInt(jobcard.noOfPackages, 10)
                                }
                                onClick={() => {
                                    setStartIndex(prevIndex => prevIndex + 2);
                                    setEndIndex(prevIndex => prevIndex + 2);
                                }} ><NavigateNextIcon /></IconButton>
                        </div>
                    }
                    <Sticker id='stickers'
                        setEndIndex={setEndIndex}
                        startIndex={parseInt(startIndex, 10)}
                        setStartIndex={setStartIndex}
                        totalPackages={parseInt(jobcard.noOfPackages, 10)}
                        jobcard={{ ...jobcard, noOfPackages: jobcard.houseDocketNumbers.slice(startIndex, endIndex).length, houseDocketNumbers: jobcard.houseDocketNumbers.slice(startIndex, endIndex) }}
                        setViewModal={setViewModal}
                        navigate={navigate}
                        editJC={editJC}
                    />
                </Box>
            </Modal>
        </Container >
    );
}
