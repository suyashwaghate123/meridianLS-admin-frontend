import { Box, Button, Chip, Container, Divider, FormControl, IconButton, InputAdornment, InputLabel, Menu, MenuItem, Select, Stack, TextField, Typography } from '@mui/material';
import { Helmet } from 'react-helmet-async';
import { useSettingsContext } from 'src/components/settings';
import { color } from 'src/utils/common';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import { useState, useEffect } from 'react';
import { constants } from 'src/utils/constant';
import { useLocation, useNavigate } from 'react-router';
import axios, { endpoints } from 'src/utils/axios';
import { useSnackbar } from 'src/components/snackbar';
import DataTable from 'react-data-table-component';
import SearchIcon from '@mui/icons-material/Search';
import CustomBreadcrumbs from 'src/components/custom-breadcrumbs/custom-breadcrumbs';
import { paths } from 'src/routes/paths';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';
import { DatePicker } from '@mui/x-date-pickers';
import * as XLSX from 'xlsx';
import JsPDF from 'jspdf';
import 'jspdf-autotable';
import { saveAs } from 'file-saver';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
// // sections

// ----------------------------------------------------------------------

const getUniqueValues = (array, key) => {
    if (!array || array.length === 0) return [];
    const values = array.map(item => item[key]);
    return [...new Set(values)];
};


export default function LedgerDetails() {
    const settings = useSettingsContext();
    const [isLoading, setIsLoading] = useState(false)
    const [list, setList] = useState([]);
    const navigate = useNavigate();
    const { enqueueSnackbar } = useSnackbar();
    const location = useLocation();
    const rowData = location?.state;
    const [selectedClient, setSelectedClient] = useState('');
    const [selectedVendor, setSelectedVendor] = useState('');
    const [showDataTable, setShowDataTable] = useState(true);

    // const [selectedDateRange, setSelectedDateRange] = useState([dayjs().startOf('year'), dayjs().endOf('year')]);
    // // Function to handle date range change

    // For Actions Dropdown
    const [anchorEl, setAnchorEl] = useState(null);
    const openMenu = Boolean(anchorEl);

    const fetchData = async (startDate, endDate, vendorId) => {
        try {
            const response = await axios.post(endpoints.reports.ledgerDetails, { account: rowData.account, startDate, endDate });
            if (response) {
                setIsLoading(false);
                const mpdifiedData = response.data.data.map((d, index) => ({ ...d, index: index + 1 }))
                setList(mpdifiedData);
            };

        } catch (err) {
            enqueueSnackbar(err.error || 'Something went wrong!', { variant: 'error' });
            setIsLoading(false);
        }
    };


    const [startDate, setStartDate] = useState(dayjs().startOf('month'));
    const [endDate, setEndDate] = useState(dayjs().endOf('day'));

    const handleStartDateChange = (date) => {
        setStartDate(date);
    };

    const handleEndDateChange = (date) => {
        setEndDate(date);
    };

    useEffect(() => {
        setIsLoading(true);
        fetchData(startDate.toDate(), endDate.toDate());
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [startDate, endDate]);

    useEffect(() => {
        if (rowData.account === 'CLIENT PAYMENTS' || rowData.account === 'VENDOR PAYMENTS') {
            setShowDataTable(false);
        } else {
            setShowDataTable(true);
        }
    }, [rowData.account]);

    const filteredList = list.filter((data) => {
        if (rowData.account === 'CLIENT PAYMENTS') {
            return data.invoiceData.consigneeName === selectedClient || !selectedClient;
        }
    
        if (rowData.account === 'VENDOR PAYMENTS') {
            return data.name === selectedVendor || !selectedVendor;
        }
    
        return true;
    });
    // console.log(filteredList,'Filter_List');
    // console.log(rowData,'ROw_Data');
    

    const handleClientChange = (e) => {
        setSelectedClient(e.target.value);
        setShowDataTable(true); 
    };

    // Handle vendor filter change
    const handleVendorChange = (e) => {
        setSelectedVendor(e.target.value);
        setShowDataTable(true); 
    };
    
    const uniqueClientNames = getUniqueValues(list.map(item => item.invoiceData).filter(data => data && data.consigneeName), 'consigneeName');
    const uniqueVendorNames = getUniqueValues(list, 'name');


    // const columns = [
    //     {
    //         name: '#',
    //         selector: (row, index) => row?.index,
    //         sortable: 'true',
    //         width: '56px'
    //     },
    //     {
    //         name: 'NAME',
    //         selector: (row) => row.name,
    //         sortable: 'true',
    //         omit: rowData.account === 'EXPENSE',
    //         width: '150px',
    //         allowOverflow: true,
    //         wrap: true,
    //     },
    //     {
    //         name: 'TNX DATE',
    //         selector: row => dayjs(row.createdAt).format('DD-MM-YYYY'),
    //         sortable: 'true',
    //         width: '120px'
    //     },
    //     {
    //         name: 'PARTICULARS',
    //         selector: row => row.description || '-',
    //         center: 'true',
    //         width: '200px'
    //     },
    //     {
    //         name: 'TYPE',
    //         selector: row => row.partyType,
    //         sortable: 'true',
    //     },
    //     {
    //         name: 'VOUCHER NO.',
    //         selector: row => `${row.invoiceNumber} / ${row.refNo}`,
    //         sortable: true,
    //         width: '250px'
    //     },
    //     {
    //         name: 'DEBIT',
    //         selector: row => {
    //             if (rowData.account === 'EXPENSE' || rowData.account === 'PURCHASE') {
    //                 return Math.round(row.amount);
    //             };
    //             return row.originalInvoiceAmount;

    //         },
    //         sortable: true
    //     },
    //     {
    //         name: 'CREDIT',
    //         selector: row => {
    //             if (rowData.account === 'SALE') {
    //                 return row.amount.toFixed(2);
    //             };
    //             if (rowData.account === 'PURCHASE') {
    //                 return row.originalInvoiceAmount;
    //             }
    //             return row.amount.toFixed(2);
    //         },
    //         sortable: 'true',
    //     },
    //     {
    //         name: 'BALANCE',
    //         selector: row => Math.round(row.balance),
    //         sortable: 'true',
    //     },
    // ];

    const columns = [
        {
            name: '#',
            selector: (row, index) => row?.index,
            sortable: true,
            width: '56px'
        },
        {
            name: 'NAME',
            selector: (row) => {
                if (Array.isArray(row.payments) && row.payments.length > 0) {
                    return row.payments[0]?.name || '-';
                }
                return row.name || '-';
            },
            sortable: true,
            omit: rowData.account === 'EXPENSE',
            width: '150px',
            allowOverflow: true,
            wrap: true,
        },
        {
            name: 'TNX DATE',
            selector: (row) => {
                if (Array.isArray(row.payments) && row.payments.length > 0) {
                    return dayjs(row.payments[0]?.createdAt).format('DD-MM-YYYY');
                }
                return dayjs(row.createdAt).format('DD-MM-YYYY');
            },
            sortable: true,
            width: '120px'
        },
        {
            name: 'PARTICULARS',
            selector: (row) => {
                // console.log(row,'PARTICULAR ROW')
                if (Array.isArray(row.payments) && row.payments.length > 0) {
                    const paymentDescription = row.payments.find(payment => payment && payment.description)?.description;
                    // const paymentDescription = row.payments.description
                    if (paymentDescription) {
                        return paymentDescription || '-';
                    }
                }
                return row.description || '-';
            },
            center: true,
            width: '200px'
        },
        {
            name: 'TYPE',
            selector: (row) => {
                if (Array.isArray(row.payments) && row.payments.length > 0) {
                    return row.payments[0]?.partyType || '-';
                }
                return row.partyType || '-';
            },
            sortable: true,
        },
        {
            name: 'VOUCHER NO.',
            selector: (row) => {
                if (Array.isArray(row.payments) && row.payments.length > 0) {
                    const payment = row.payments[0];
                    return `${payment?.invoiceNumber || '-'} / ${payment?.refNo || '-'}`;
                }
                return `${row.invoiceNumber || '-'} / ${row.refNo || '-'}`;
            },
            sortable: true,
            width: '250px'
        },
        {
            name: 'DEBIT',
            selector: (row) => {
                if (rowData.account === 'SALE') {
                    // Ensure SALE is excluded from DEBIT
                    return '-';
                }        
                if (Array.isArray(row.payments) && row.payments.length > 0) {
                    const paymentAmount = row.payments[0]?.amount;
                    if (rowData.account === 'EXPENSE' || rowData.account === 'PURCHASE') {
                        return Math.round(paymentAmount) || '-';
                    }
                    return row.payments[0]?.originalInvoiceAmount || '-';
                }
                return Math.round(row.amount) || '-';
            },
            sortable: true
        },
        {
            name: 'CREDIT',
            selector: (row) => {
                if (rowData.account === 'PURCHASE' || rowData.account === 'EXPENSE') {
                    // Ensure PURCHASE is excluded from DEBIT
                    return '-';
                }  
                if (Array.isArray(row.payments) && row.payments.length > 0) {
                    const paymentAmount = row.payments[0]?.amount;
                    if (rowData.account === 'SALE') {
                        return paymentAmount?.toFixed(2) || '-';
                    }
                    if (rowData.account === 'PURCHASE') {
                        return row.payments[0]?.originalInvoiceAmount || '-';
                    }
                    return paymentAmount?.toFixed(2) || '-';
                }
                return row.amount?.toFixed(2) || '-';
            },
            sortable: true,
        },
        {
            name: 'BALANCE',
            selector: (row) => {
                if (Array.isArray(row.payments) && row.payments.length > 0) {
                    return Math.round(row.payments[0]?.balance) || '-';
                }
                return Math.round(row.balance) || '-';
            },
            sortable: true,
        }
    ];
    
    
    

    // const handleDownloadPDF = () => {
    //     if (list.length === 0) {
    //         enqueueSnackbar('No data found', { variant: 'error' });
    //         return;
    //     }
    //     setAnchorEl(null);
    //     const doc = new JsPDF();
    //     doc.text(`${rowData.account} Ledger Report`, 10, 10);

    //     const tableData = list.map((item, index) => [
    //         index + 1,
    //         item.name || '-',
    //         dayjs(item.createdAt).format('DD/MM/YYYY'),
    //         item.description,
    //         item.partyType,
    //         `${item.invoiceNumber} / ${item.refNo}`,
    //         (rowData.account === 'EXPENSE' || rowData.account === 'PURCHASE') ? Math.round(item.amount) : item?.originalInvoiceAmount,
    //         (() => { // Immediately invoked function expression (IIFE) to get rowData.account
    //             if (rowData?.account === 'SALE') {
    //                 return item?.amount?.toFixed(2) || '-'; // Optional chaining and default value
    //             }
    //             if (rowData?.account === 'PURCHASE') {
    //                 return item?.originalInvoiceAmount || '-';
    //             }
    //             return item?.amount?.toFixed(2) || '-';
    //         })(),
    //         Math.round(item.balance),
    //     ]);

    //     // Set column headers
    //     const headers = ['SERIAL NO', 'NAME', 'DATE', 'PARTICULARS', 'TYPE', 'DEBIT', 'CREDIT', 'BALANCE'];

    //     // Add table to PDF
    //     doc.autoTable({
    //         head: [headers],
    //         body: tableData,
    //     });

    //     doc.save(`${rowData.account}_ledger_report.pdf`);
    // };

    const handleDownloadPDF = () => {
        if (filteredList.length === 0) {
            enqueueSnackbar('No data found', { variant: 'error' });
            return;
        }
    
        setAnchorEl(null);
        const doc = new JsPDF();
    
        doc.text(`${rowData.account} Ledger Report`, 10, 10);
    
        const headers = ['SERIAL NO', 'NAME', 'DATE', 'PARTICULARS', 'TYPE', 'VOUCHER NO.', 'DEBIT', 'CREDIT', 'BALANCE'];
    
        const tableData = filteredList.map((item, index) => {
            const isPaymentAvailable = Array.isArray(item.payments) && item.payments.length > 0;
            const payment = isPaymentAvailable ? item.payments[0] : {};
    
            const name = payment.name || item.name || '-';
            const date = isPaymentAvailable ? dayjs(payment.createdAt).format('DD/MM/YYYY') : dayjs(item.createdAt).format('DD/MM/YYYY');
            const particulars = payment.description || item.description || '-';
            const type = payment.partyType || item.partyType || '-';
            const voucherNo = `${payment.invoiceNumber || '-'} / ${payment.refNo || '-'}`;
            
            let debit;
            if (isPaymentAvailable) {
                debit = rowData.account === 'EXPENSE' || rowData.account === 'PURCHASE'
                    ? Math.round(payment.amount) || '-'
                    : payment.originalInvoiceAmount || '-';
            } else {
                debit = rowData.account === 'EXPENSE' || rowData.account === 'PURCHASE'
                    ? Math.round(item.amount) || '-'
                    : item.amount?.toFixed(2) || '-';
            }
    
            let credit;
            if (isPaymentAvailable) {
                credit = rowData.account === 'SALE'
                    ? payment.amount?.toFixed(2) || '-'
                    : payment.originalInvoiceAmount || '-';
            } else {
                credit = rowData.account === 'SALE'
                    ? item.amount?.toFixed(2) || '-'
                    : item.amount?.toFixed(2) || '-';
            }
    
            const balance = Math.round(isPaymentAvailable ? payment.balance : item.balance);
    
            return [
                index + 1,
                name,
                date,
                particulars,
                type,
                voucherNo,
                debit,
                credit,
                balance,
            ];
        });
    
        doc.autoTable({
            head: [headers],
            body: tableData,
            margin: { top: 20 },
            styles: { fontSize: 10 },
        });
    
        doc.save(`${rowData.account}_ledger_report.pdf`);
    };
    
    

    // const handleDownloadExcel = () => {

    //     if (list.length === 0) {
    //         enqueueSnackbar('No data found', { variant: 'error' });
    //         return;
    //     }
    //     setAnchorEl(null);
    //     // Convert data to a format suitable for Excel
    //     const excelData = list.map((item, index) => ({
    //         'SERIAL NO': index + 1,
    //         'NAME': item.name || '-',
    //         'DATE': dayjs(item.createdAt).format('DD/MM/YYYY'),
    //         'PARTICULARS': item.description,
    //         'TYPE': item.partyType,
    //         'VOUCHER NO': `${item.invoiceNumber} / ${item.refNo}`,
    //         'DEBIT': (rowData.account === 'EXPENSE' || rowData.account === 'PURCHASE') ? Math.round(item.amount) : item?.originalInvoiceAmount,
    //         'CREDIT': () => {
    //             if (rowData.account === 'SALE') {
    //                 return item.amount.toFixed(2);
    //             };
    //             if (rowData.account === 'PURCHASE') {
    //                 return item.originalInvoiceAmount;
    //             }
    //             return item.amount.toFixed(2);
    //         },
    //         'BALANCE': Math.round(item.balance),
    //     }));

    //     // Create a new workbook
    //     const workbook = XLSX.utils.book_new();
    //     // Convert the data to a worksheet
    //     const worksheet = XLSX.utils.json_to_sheet(excelData);
    //     // Add the worksheet to the workbook
    //     XLSX.utils.book_append_sheet(workbook, worksheet, `${rowData.account}_Ledger Report`);

    //     // Convert the workbook to a binary Excel file
    //     const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    //     // Create a Blob from the buffer
    //     const data = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8' });
    //     // Save the Blob as a file using file-saver
    //     saveAs(data, `${rowData.account}_ledger_report.xlsx`);
    // };


    // const filteredSales = rowData.account === 'PURCHASE' ? list : list?.filter((data) => data?.userName?.toLowerCase().includes(vendor?.toLowerCase()));

    const handleDownloadExcel = () => {
        if (filteredList.length === 0) {
            enqueueSnackbar('No data found', { variant: 'error' });
            return;
        }
    
        setAnchorEl(null);
    
        const accountType = rowData.account;
    
        const excelData = filteredList.map((item, index) => {
            const name = (Array.isArray(item.payments) && item.payments.length > 0)
                ? item.payments[0]?.name || '-'
                : item.name || '-';
    
            const date = (Array.isArray(item.payments) && item.payments.length > 0)
                ? dayjs(item.payments[0]?.createdAt).format('DD/MM/YYYY')
                : dayjs(item.createdAt).format('DD/MM/YYYY');
    
            const particulars = (Array.isArray(item.payments) && item.payments.length > 0)
                ? (item.payments.find(payment => payment.description)?.description || '-')
                : (item.description || '-');
    
            const type = (Array.isArray(item.payments) && item.payments.length > 0)
                ? item.payments[0]?.partyType || '-'
                : item.partyType || '-';
    
            const voucherNo = (Array.isArray(item.payments) && item.payments.length > 0)
                ? `${item.payments[0]?.invoiceNumber || '-'} / ${item.payments[0]?.refNo || '-'}`
                : `${item.invoiceNumber || '-'} / ${item.refNo || '-'}`;
    
            let debit;
            if (Array.isArray(item.payments) && item.payments.length > 0) {
                debit = accountType === 'EXPENSE' || accountType === 'PURCHASE'
                    ? Math.round(item.payments[0]?.amount)
                    : item.payments[0]?.originalInvoiceAmount || '-';
            } else {
                debit = accountType === 'EXPENSE' || accountType === 'PURCHASE'
                    ? Math.round(item.amount)
                    : item.amount?.toFixed(2) || '-';
            }
    
            let credit;
            if (Array.isArray(item.payments) && item.payments.length > 0) {
                credit = accountType === 'SALE'
                    ? item.payments[0]?.amount?.toFixed(2) || '-'
                    : item.payments[0]?.originalInvoiceAmount || '-';
            } else {
                credit = accountType === 'SALE'
                    ? item.amount?.toFixed(2) || '-'
                    : item.amount?.toFixed(2) || '-';
            }
    
            const balance = (Array.isArray(item.payments) && item.payments.length > 0)
                ? Math.round(item.payments[0]?.balance)
                : Math.round(item.balance);
    
            return {
                'SERIAL NO': index + 1,
                'NAME': name,
                'DATE': date,
                'PARTICULARS': particulars,
                'TYPE': type,
                'VOUCHER NO': voucherNo,
                'DEBIT': debit,
                'CREDIT': credit,
                'BALANCE': balance,
            };
        });
    
        const workbook = XLSX.utils.book_new();
        const worksheet = XLSX.utils.json_to_sheet(excelData);
        XLSX.utils.book_append_sheet(workbook, worksheet, `${rowData.account}_Ledger Report`);
    
        const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
        const data = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8' });
        saveAs(data, `${rowData.account}_ledger_report.xlsx`);
    };
    

    return (
        <Container maxWidth={settings.themeStretch ? false : 'xl'}>
            <Helmet>
                <title> Reports: Ledger Details</title>
            </Helmet>

            <CustomBreadcrumbs
                heading='LEDGER DETAILS'
                links={[
                    {
                        name: 'LEDGER',
                        href: paths.dashboard.reports.ledgers,
                    },
                    {
                        name: `${rowData.account}`,
                    },
                ]}
                sx={{
                    mb: { xs: 2, md: 2 },
                }}
            />

            <div>
                <IconButton onClick={() => {
                    navigate(-1);
                }}>
                    <ArrowBackIcon />
                </IconButton>
            </div>
            <div style={{ display: 'flex', flexDirection: 'row', justifyContent: "space-between", marginTop: "20px" }}>
                <Stack direction="row" spacing={1}>
                    <Chip
                        label={`OPENING BALANCE : ${list.length ? list[0]?.balance : 0}`}
                        variant="outlined"
                    />
                    <Chip
                        label={`CLOSING BALANCE : ${list ? list[list.length - 1]?.balance : 0}`}
                        variant="outlined"
                    />
                </Stack>

                <Stack>
                    <Button style={{ color: color.actionButton }} endIcon={<ArrowDropDownIcon />} variant='outlined' onClick={(e) => setAnchorEl(e.currentTarget)}>
                        ACTIONS
                    </Button>
                    <Menu
                        id="basic-menu"
                        anchorEl={anchorEl}
                        open={openMenu}
                        onClose={() => {
                            setAnchorEl(null);
                        }}
                        MenuListProps={{
                            'aria-labelledby': 'basic-button',
                        }}
                    >
                        <MenuItem onClick={handleDownloadPDF}>DOWNLOAD AS PDF</MenuItem>
                        <MenuItem onClick={handleDownloadExcel}>DOWNLOAD AS EXCEL</MenuItem>
                    </Menu>
                </Stack>
            </div>

            <div style={{ display: "flex", gap: '10px', marginTop: "20px" }}>

            {/* Show filter for CLIENT PAYMENTS */}
            {rowData.account === 'CLIENT PAYMENTS' && (
                <FormControl sx={{ minWidth: 200, marginBottom: '20px' }}>
                    <InputLabel id="client-filter-label">Filter by Consignee Name</InputLabel>
                    <Select
                        labelId="client-filter-label"
                        id="client-filter"
                        value={selectedClient}
                        onChange={handleClientChange}
                    >
                        {uniqueClientNames.map((name, index) => (
                            <MenuItem key={index} value={name}>
                                {name}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>
            )}

            {/* Show filter for VENDOR PAYMENTS */}
            {rowData.account === 'VENDOR PAYMENTS' && (
                <FormControl sx={{ minWidth: 200, marginBottom: '20px' }}>
                    <InputLabel id="vendor-filter-label">Filter by Vendor Name</InputLabel>
                    <Select
                        labelId="vendor-filter-label"
                        id="vendor-filter"
                        value={selectedVendor}
                        onChange={handleVendorChange}
                    >
                        {uniqueVendorNames.map((name, index) => (
                            <MenuItem key={index} value={name}>
                                {name}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>
            )}

                <div>
                    <LocalizationProvider dateAdapter={AdapterDayjs} >
                        <Box sx={{ display: 'flex', flexDirection: 'row', gap: '10px', alignItems: 'center' }}>
                            <DatePicker
                                label="FROM"
                                value={startDate}
                                slotProps={{ textField: { size: 'small' } }}
                                onChange={handleStartDateChange}
                                format='DD/MM/YYYY'
                                renderInput={(props) => <TextField {...props} />}
                            />
                            <Typography>-</Typography>
                            <DatePicker
                                label="TO"
                                value={endDate}
                                format='DD/MM/YYYY'
                                slotProps={{ textField: { size: 'small' } }}
                                onChange={handleEndDateChange}
                                renderInput={(props) => <TextField {...props} />}
                            />
                        </Box>
                    </LocalizationProvider>
                </div>
            </div>
            <div style={{ marginTop: "20px" }}>
            {showDataTable && (

                <DataTable
                    columns={columns}
                    data={filteredList}
                    // data={list}
                    pagination
                    progressPending={isLoading}
                    conditionalRowStyles={
                        [
                            {
                                when: row => row.partyType === 'TDS',
                                style: {
                                    backgroundColor: 'rgba(0, 0, 0, 0.04)',
                                },
                            },
                        ]
                    }
                />
            )}
            </div>
        </Container>
    );
}
