import { Button, Container, Grid, Typography, MenuItem, Modal, TextField, Select, FormControl, InputLabel, Box, Tabs, Tab } from '@mui/material';
import { Helmet } from 'react-helmet-async';
import { color, common } from 'src/utils/common';
import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';
import { useEffect, useState } from 'react';
import axios, { endpoints } from 'src/utils/axios';
import { useSnackbar } from 'notistack';
import { useBoolean } from 'src/hooks/use-boolean';
import DataTable from 'react-data-table-component';
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore';

// sections
// ----------------------------------------------------------------------

// extend dayjs with the plugins
dayjs.extend(isSameOrAfter);
dayjs.extend(isSameOrBefore);

const style = {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: 700,
    bgcolor: color.modalbackground,
    boxShadow: 24,
    borderRadius: '8px',
    p: 2,
    height: 'auto'
};

const categories = [
    'STAFF SALARY',
    'OFFICE EXPENSES',
    'DEVELOPMENT',
    'HAND LOAN',
    'RENT',
    'OTHER',
];


const initialPaymentData = {
    partyType: '',
    category: '',
    description: '',
    refNo: '',
    tdsAmount: '',
    tdsBank: '',
    date: null,
    invoice: '',
    invoiceAmount: 0,
    discount: 0,
    totalAmount: 0,
    paymentMode: '',
    bank: ''
};

export default function PaymentPage() {
    const { enqueueSnackbar } = useSnackbar();
    const [open, setOpen] = useState(false);
    const isLoading = useBoolean();
    const [banks, setBanks] = useState([]);
    const [invoicesList, setInvoicesList] = useState([]);
    const [payments, setPayments] = useState([]);
    const [temp, setTemp] = useState([]);
    const [salesInvoices, setSalesInvoices] = useState([]);
    const [purchaseInvoices, setPurchaseInvoices] = useState([]);
    const [tabValue, setTabValue] = useState('SALE');
    const [paymentData, setPaymentData] = useState(initialPaymentData)
    const [fromDate, setFromDate] = useState(null);
    const [toDate, setToDate] = useState(null);

    const openPaymentModal = () => {
        setOpen(true);
        // if bank.isDefault is true then select that bank 
        if (banks.length > 0) {
            const defaultBank = banks.find(bank => bank.isDefault);
            if (defaultBank) {
                setPaymentData(prev => ({ ...prev, bank: defaultBank._id }));
            };
        };

        setPaymentData(prev => ({ ...prev, tdsAmount: 0 }));
    };

    const handleClose = () => {
        setOpen(false);
        setPaymentData(initialPaymentData);
    };

    const fetchBanks = async () => {

        try {
            const response = await axios.post(endpoints.bank.list);
            if (response) {
                setBanks(response.data.data);
            }
        } catch (err) {
            enqueueSnackbar('Failed to fetch bank accounts!', { variant: 'error' });
        }
    };

    const fetchSalesInvoices = async () => {
        try {
            const response = await axios.post(endpoints.invoice.sales.list);
            if (response) {
                setSalesInvoices(response.data.data);
            }
        } catch (err) {
            enqueueSnackbar(err.error || 'Something went wrong!', { variant: 'error' });
        }
    };

    const fetchPurchaseInvoices = async () => {
        try {
            const response = await axios.post(endpoints.invoice.purchase.list);
            if (response) {
                setPurchaseInvoices(response.data.data);
            }
        } catch (err) {
            enqueueSnackbar(err.error || 'Something went wrong!', { variant: 'error' });
        }
    };

    const fetchPayments = async () => {
        try {
            isLoading.onTrue();
            const response = await axios.post(endpoints.payment.list);
            if (response) {
                setPayments(response.data.data.filter(payment => (payment.partyType === 'SALE') || ((payment.partyType === 'TDS'))));
                setTemp(response.data.data);
                console.log({ ck: response.data.data })
                isLoading.onFalse();
            }
        } catch (err) {
            isLoading.onFalse();
            enqueueSnackbar(err.error || 'Something went wrong!', { variant: 'error' });
        }
    };


    useEffect(() => {
        fetchPayments();
        fetchBanks();
        fetchSalesInvoices();
        fetchPurchaseInvoices();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);


    useEffect(() => {
        if (paymentData.partyType === 'PURCHASE') {
            setPaymentData((rec) => ({ ...rec, invoice: '', totalAmount: '', discount: '', invoiceAmount: '' }))
            setInvoicesList(purchaseInvoices);
        } else if (paymentData.partyType === 'SALE') {
            setInvoicesList(salesInvoices);
            setPaymentData((rec) => ({ ...rec, invoice: '', totalAmount: '', discount: '', invoiceAmount: '' }))
            console.log("==============paymentData=============" , (rec) => ({ ...rec, invoice: '', totalAmount: '', discount: '', invoiceAmount: '' })) ;
            console.log("==============invoicesList=============" , salesInvoices) ;
        } else {
            setInvoicesList([]);
            setPaymentData((rec) => ({ ...rec, invoice: '', totalAmount: '', discount: '', invoiceAmount: '' }))
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [paymentData.partyType]);


    useEffect(() => {
        const totalAmount = parseFloat(paymentData.invoiceAmount) - parseFloat(paymentData.discount || 0);
        setPaymentData((prev) => ({ ...prev, totalAmount }));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [paymentData.discount, paymentData.invoiceAmount]);


    const handleChangeSelect = (event) => {
        const { target: { value } } = event;
        console.log({ value })
        const selectedInvoice = invoicesList.find(invoice => paymentData.partyType === 'PURCHASE' ? invoice?.number === value : invoice?.invoiceDetails?.invoiceNumber === value);
        setPaymentData((prev) => ({ ...prev, invoice: value, invoiceAmount: selectedInvoice?.remainingAmount, totalAmount: selectedInvoice?.remainingAmount }));
    };


    const handleAddPayment = async () => {
        try {
            const response = await axios.post(endpoints.payment.add, paymentData);
            if (response.data.success) {
                enqueueSnackbar('Payment added successfully!', { variant: 'success' });
                handleClose();
                fetchBanks();
                fetchSalesInvoices();
                fetchPurchaseInvoices();
                fetchPayments();
                setTabValue('SALE');
            }
        } catch (error) {
            enqueueSnackbar(error.error || 'Something went wrong!', { variant: 'error' });
        }
    }


    const handleTabChange = (e, value) => {
        setTabValue(value);
        if (value === 'SALE') {
            setPayments(temp.filter(payment => (payment.partyType === 'SALE') || (payment.partyType === 'TDS')));
        } else if (value === 'PURCHASE') {
            setPayments(temp.filter(payment => payment.partyType === 'PURCHASE'));
        } else {
            setPayments(temp.filter(payment => payment.partyType === 'EXPENSE'));
        }
    };

    const columns = [
        {
            name: 'INVOICE DATE',
            selector: (row) => dayjs(row.createdAt).format('DD/MM/YYYY'),
            sortable: true
        },
        {
            name: 'INVOICE NUMBER',
            selector: (row) => row.invoiceNumber,
            sortable: true,
        },
        {
            name: 'DESCRIPTION',
            selector: (row) => row.description || 'N/A',
            grow: 2,
            allowOverFlow: true,
            wrap: true
        },
        {
            name: 'TOTAL AMOUNT',
            selector: (row) => row.amount,
            sortable: true,
            center: true
        },
        {
            name: 'DISCOUNT',
            selector: (row) => row.discount,
            sortable: true,
            center: true
        },
        {
            name: 'PAID AMOUNT',
            selector: (row) => row.invoiceAmount,
            sortable: true,
            center: true
        }
    ];


    return (
        <>
            <Helmet>
                <title>PAYMENTS</title>
            </Helmet>
            <Container>
                <Typography variant='h4' gutterBottom>PAYMENTS</Typography>
                <Grid container spacing={2}>
                    <Grid item xs={12} md={12} display='flex' justifyContent='space-between' alignContent='center' alignItems='center'>
                        <Tabs
                            value={tabValue}
                            onChange={handleTabChange}
                            textColor="secondary"
                            indicatorColor="secondary"
                            aria-label="secondary tabs example"
                        >

                            <Tab label="SALE" value="SALE" />
                            <Tab label="PURCHASE" value="PURCHASE" />
                            <Tab label="EXPENSE" value="EXPENSE" />
                        </Tabs>

                        <Button variant='contained' color='primary' onClick={openPaymentModal}>ADD PAYMENT</Button>
                    </Grid>

                    <Grid item xs={12}>
                        <DataTable
                            columns={columns}
                            data={payments}
                            pagination
                            progressPending={isLoading.value}
                        />
                    </Grid>
                </Grid>


                <Modal
                    open={open}
                >
                    <Box sx={style}>
                        <Typography id="modal-modal-title" variant="h6" component="h2" sx={{ marginBottom: '10px' }}>
                            ADD PAYMENT
                        </Typography>

                        <div style={{ backgroundColor: 'white', padding: '10px', borderRadius: '8px' }}>

                            <Grid container spacing={2} sx={{ maxHeight: '480px', overflowY: 'auto' }} >
                                <Grid item xs={12}>
                                    <FormControl fullWidth required>
                                        <InputLabel id="demo-simple-select-label">PARTY TYPE</InputLabel>
                                        <Select
                                            labelId="demo-simple-select-label"
                                            id="demo-simple-select"
                                            value={paymentData.partyType}
                                            label="PARTY TYPE"
                                            autoFocus
                                            onChange={(e) => setPaymentData((prev) => ({ ...prev, partyType: e.target.value }))}
                                        >
                                            <MenuItem value='PURCHASE'>PURCHASE</MenuItem>
                                            <MenuItem value='SALE'>SALE</MenuItem>
                                            <MenuItem value='EXPENSE'>EXPENSE</MenuItem>
                                        </Select>
                                    </FormControl>
                                </Grid>

                                {
                                    paymentData.partyType === 'EXPENSE' ?
                                        <Grid item xs={12}>
                                            <FormControl fullWidth required>
                                                <InputLabel id="demo-simple-select-label">SELECT CATEGORY</InputLabel>
                                                <Select
                                                    labelId="demo-simple-select-label"
                                                    id="demo-simple-select"
                                                    name='category'
                                                    value={paymentData.category}
                                                    label="SELECT CATEGORY"
                                                    onChange={(e) => {
                                                        setPaymentData((prev) => ({ ...prev, category: e.target.value }))
                                                    }}
                                                >
                                                    {
                                                        categories.map((category, i) => (
                                                            <MenuItem key={i} value={category}>{category}</MenuItem>
                                                        ))
                                                    }
                                                </Select>
                                            </FormControl>
                                        </Grid>
                                        :
                                        <Grid item xs={12}>
                                            <FormControl fullWidth required>
                                                <InputLabel id="demo-single-select-label">SELECT INVOICE</InputLabel>
                                                <Select
                                                    labelId="demo-single-select-label"
                                                    id="demo-single-select"
                                                    name='invoice'
                                                    label='SELECT INVOICE'
                                                    value={paymentData.invoice} // Store a single invoice number
                                                    onChange={handleChangeSelect}
                                                >
                                                    {invoicesList.filter(inv => inv?.paymentStatus === 'PENDING')
                                                        .map((invoiceObj, index) => (
                                                            <MenuItem key={index} value={paymentData.partyType === 'PURCHASE' ? invoiceObj?.number : invoiceObj?.invoiceDetails?.invoiceNumber}>
                                                                {paymentData.partyType === 'PURCHASE' ? `INV : ${invoiceObj?.number?.toUpperCase()} - AMOUNT: ${invoiceObj?.remainingAmount?.toFixed(2)}` : `INV : ${invoiceObj?.invoiceDetails?.invoiceNumber.toUpperCase()} - AMOUNT: ${invoiceObj?.remainingAmount.toFixed(2)} | TDS: ${(invoiceObj.totalAmount * 0.02).toFixed(2)}`}
                                                            </MenuItem>
                                                        ))}
                                                </Select>
                                            </FormControl>
                                        </Grid>
                                }



                                <Grid item xs={6}>
                                    <TextField
                                        fullWidth
                                        required
                                        label="INVOICE AMOUNT"
                                        type="number"
                                        value={paymentData.invoiceAmount}
                                        onChange={(e) => setPaymentData((prev) => ({ ...prev, invoiceAmount: e.target.value }))}
                                        name='invoiceAmount'
                                    />
                                </Grid>
                                <Grid item xs={6}>
                                    <TextField
                                        name='discount'
                                        fullWidth
                                        value={paymentData.discount}
                                        onChange={(e) => {

                                            setPaymentData((prev) => ({ ...prev, discount: e.target.value }))
                                        }}
                                        onBlur={
                                            () => {
                                                if (paymentData.discount === '') {
                                                    setPaymentData((prev) => ({ ...prev, discount: 0 }));
                                                };

                                                if (parseFloat(paymentData.discount) > paymentData.invoiceAmount) {
                                                    setPaymentData((prev) => ({ ...prev, discount: paymentData.invoiceAmount }));
                                                    enqueueSnackbar('Discount cannot be greater than invoice amount!', { variant: 'error' });
                                                };
                                            }
                                        }
                                        label="ROUND OFF IF ANY"
                                        type="number"
                                    />

                                </Grid>
                                <Grid item xs={12}>
                                    <TextField
                                        name='description'
                                        fullWidth
                                        multiline
                                        type='textarea'
                                        rows={2}
                                        value={paymentData.description}
                                        onChange={(e) => setPaymentData((prev) => ({ ...prev, description: e.target.value.toUpperCase() }))}
                                        label="PAYMENT DESCRIPTION"
                                    />
                                </Grid>
                                <Grid item xs={6}>
                                    <TextField
                                        name='refNo'
                                        fullWidth
                                        value={paymentData.refNo}
                                        onChange={(e) => setPaymentData((prev) => ({ ...prev, refNo: e.target.value.toUpperCase() }))}
                                        label="REFERENCE NUMBER"
                                    />
                                </Grid>
                                <Grid item xs={6}>
                                    <TextField
                                        name='totalAmount'
                                        fullWidth
                                        value={paymentData.totalAmount}
                                        label="TOTAL AMOUNT"
                                        type="number"
                                        disabled
                                    />
                                </Grid>
                                <Grid item xs={6}>
                                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                                        <DatePicker
                                            label="PAYMENT DATE"
                                            value={paymentData.date}
                                            format='DD/MM/YYYY'
                                            maxDate={dayjs()}
                                            onChange={(newValue) => {
                                                setPaymentData((prev) => ({ ...prev, date: newValue }))
                                            }}
                                            slotProps={{ textField: { fullWidth: true, required: true } }}
                                        />
                                    </LocalizationProvider>
                                </Grid>

                                <Grid item xs={6}>
                                    <FormControl fullWidth required>
                                        <InputLabel id="demo-simple-select-label">PAYMENT MODE</InputLabel>
                                        <Select
                                            labelId="demo-simple-select-label"
                                            id="demo-simple-select"
                                            value={paymentData.paymentMode}
                                            label="PAYMENT MODE"
                                            onChange={(e) => setPaymentData((prev) => ({ ...prev, paymentMode: e.target.value }))}
                                        >
                                            {
                                                common.paymentMode.filter(paymentMode => paymentData.partyType !== 'EXPENSE' || paymentMode !== 'PART PAYMENT')
                                                    .map((paymentMode, index) =>
                                                        <MenuItem key={index} value={paymentMode}>{paymentMode}</MenuItem>
                                                    )
                                            }
                                        </Select>
                                    </FormControl>
                                </Grid>



                                <Grid item xs={6}>
                                    <FormControl fullWidth required>
                                        <InputLabel id="demo-simple-select-label">SELECT BANK</InputLabel>
                                        <Select
                                            labelId="demo-simple-select-label"
                                            id="demo-simple-select"
                                            value={paymentData.bank}
                                            onChange={(e) => setPaymentData((prev) => ({ ...prev, bank: e.target.value }))}
                                            label="SELECT BANK"
                                        >
                                            {
                                                banks.map(bank =>
                                                    <MenuItem key={bank._id} value={bank._id}>{bank.bankName}</MenuItem>
                                                )
                                            }
                                        </Select>
                                    </FormControl>
                                </Grid>

                                {
                                    paymentData.partyType === 'SALE' &&
                                    <>
                                        <Grid item xs={6}>
                                            <TextField
                                                fullWidth
                                                required
                                                label="TDS AMOUNT"
                                                type="number"
                                                value={paymentData.tdsAmount}
                                                onChange={(e) => setPaymentData((prev) => ({ ...prev, tdsAmount: e.target.value }))}
                                                name='invoiceAmount'
                                            />
                                        </Grid>

                                        {
                                            parseFloat(paymentData.tdsAmount) > 0 &&
                                            <Grid item xs={6}>
                                                <FormControl fullWidth required>
                                                    <InputLabel id="demo-simple-select-label">SELECT TDS BANK</InputLabel>
                                                    <Select
                                                        labelId="demo-simple-select-label"
                                                        id="demo-simple-select"
                                                        value={paymentData.tdsBank}
                                                        onChange={(e) => setPaymentData((prev) => ({ ...prev, tdsBank: e.target.value }))}
                                                        label="SELECT TDS BANK"
                                                    >
                                                        {
                                                            banks.filter(bank => bank._id !== paymentData.bank).map(bank =>
                                                                <MenuItem key={bank._id} value={bank._id}>{bank.bankName}</MenuItem>
                                                            )
                                                        }
                                                    </Select>
                                                </FormControl>
                                            </Grid>
                                        }
                                    </>
                                }
                            </Grid>
                        </div>


                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>

                            <Button color='primary' variant='contained' disabled={
                                !paymentData.partyType ||
                                (paymentData.partyType !== 'EXPENSE' && !paymentData.invoice) || // Conditional check
                                !paymentData.invoiceAmount ||
                                !paymentData.totalAmount ||
                                !paymentData.date ||
                                !paymentData.paymentMode ||
                                !paymentData.bank ||
                                (parseFloat(paymentData.tdsAmount) > 0 && !paymentData.tdsBank)
                                // add a check if tds amount > 0 then tds bank must be there 
                            } onClick={handleAddPayment}>
                                ADD
                            </Button>
                            <Button onClick={handleClose} variant='outlined'>
                                CANCEL
                            </Button>
                        </div>
                    </Box>
                </Modal>

            </Container>
        </>
    );
}
