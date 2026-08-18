import { Button, Container, Grid, Typography, MenuItem, Menu, Box, TextField } from '@mui/material';
import dayjs from 'dayjs';
import { useEffect, useState } from 'react';
import DataTable from 'react-data-table-component';
import { Helmet } from 'react-helmet-async';
import { useBoolean } from 'src/hooks/use-boolean';
import axios, { endpoints } from 'src/utils/axios';
import { color } from 'src/utils/common';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import { constants } from 'src/utils/constant';
import { useSnackbar } from 'src/components/snackbar';
import SearchIcon from '@mui/icons-material/Search';
import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import * as XLSX from 'xlsx';
import JsPDF from 'jspdf';
import 'jspdf-autotable';
import { saveAs } from 'file-saver';
// sections

// ----------------------------------------------------------------------

export default function SalePage() {

    const isLoading = useBoolean();
    const { enqueueSnackbar } = useSnackbar();
    // For Actions Dropdown
    const [anchorEl, setAnchorEl] = useState(null);
    const openMenu = Boolean(anchorEl);

    const [data, setData] = useState([]);
    const [startDate, setStartDate] = useState(dayjs().startOf('month'));
    const [endDate, setEndDate] = useState(dayjs().endOf('day'));

    const fetchData = async (date1, date2) => {
        try {
            isLoading.onTrue();
            const response = await axios.post(endpoints.reports.expense, {
                start_date: date1.toISOString(),
                end_date: date2.toISOString()
            });
            if (response) {
                setData(response.data.data);
                isLoading.onFalse();
            }
        } catch (err) {
            isLoading.onFalse();
            enqueueSnackbar(err.error || 'Something went wrong!', { variant: 'error' });
        }
    };


    useEffect(() => {

        fetchData(startDate, endDate);

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [startDate, endDate]);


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
            center: true
        },
        {
            name: 'DESCRIPTION',
            selector: (row) => row.description || '-',
            sortable: true,
            center: true
        },
        {
            name: 'CATEGORY',
            selector: (row) => row.category || '-',
            sortable: true,
            center: true
        },
        {
            name: 'TOTAL AMOUNT',
            selector: (row) => row.amount,
            sortable: true,
            center: true
        },
    ];

    const handleDownloadPDF = (list, type) => {

        if (list.length === 0) {
            enqueueSnackbar('No data available!', { variant: 'error' });
            return;

        };
        setAnchorEl(null);
        const doc = new JsPDF();

        const tableData = list.map((item, index) => [
            index + 1, // SR.No
            item.invoiceNumber || 'N/A',
            (item?.amount),
            (item.description) || 'N/A',
            (item.category) || 'N/A',
            dayjs(item.createdAt).format('DD/MM/YYYY') || 'N/A',
        ]);;
        const headers = ['SR. NO', 'INVOICE NUMBER ', 'PAID AMOUNT', 'DESCRIPTION', 'CATEGORY', 'INVOICE DATE'];;
        const pdfName = 'expense_report.pdf';

        const reportTypeLabel = 'EXPENSE REPORT';

        doc.text(reportTypeLabel, 10, 10);

        // Add table to PDF with custom column widths and word wrapping
        doc.autoTable({
            head: [headers],
            body: tableData,
            styles: { overflow: 'linebreak', cellWidth: 'wrap' },
            columnStyles: {
                3: { cellWidth: 40 },  // DESCRIPTION
            },
        });


        doc.save(pdfName);
    };

    const handleDownloadExcel = (list, type) => {
        setAnchorEl(null);
        if (list.length === 0) {
            enqueueSnackbar('No data available!', { variant: 'error' });
            return;
        };
        // Convert data to a format suitable for Excel
        const excelData = list.map((item, index) => ({
            'SR.NO': index + 1,
            'INVOICE NUMBER': item.invoiceNumber,
            "DESCRIPTION": item.description,
            "CATEGORY": item.category,
            'PAID AMOUNT': (item.amount),
            'INVOICE DATE': dayjs(item.createdAt).format('DD/MM/YYYY') || 'N/A',
        }));



        // Create a new workbook
        const workbook = XLSX.utils.book_new();
        // Convert the data to a worksheet
        const worksheet = XLSX.utils.json_to_sheet(excelData);

        const reportTypeLabel = 'EXPENSE REPORT';
        const fileName = 'expense_report.xlsx';


        // Add the worksheet to the workbook
        XLSX.utils.book_append_sheet(workbook, worksheet, reportTypeLabel);

        // Convert the workbook to a binary Excel file
        const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
        // Create a Blob from the buffer
        const dataBlob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8' });
        // Save the Blob as a file using file-saver
        saveAs(dataBlob, fileName);
    };

    return (
        <Container>
            <Helmet>
                <title> REPORTS : EXPENSE</title>
            </Helmet>

            <Grid container spacing={2}>

                <Grid item xs={6}>
                    <Typography variant='h4' gutterBottom>EXPENSE REPORTS</Typography>
                </Grid>

                <Grid item xs={6} display='flex' justifyContent='flex-end' alignItems='center'>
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
                        <MenuItem onClick={() => handleDownloadPDF(data)}>DOWNLOAD AS PDF</MenuItem>
                        <MenuItem onClick={() => handleDownloadExcel(data)}>DOWNLOAD AS EXCEL</MenuItem>

                    </Menu>
                </Grid>

                <Grid item xs={12}>
                    <LocalizationProvider dateAdapter={AdapterDayjs} >
                        <Box sx={{ display: 'flex', flexDirection: 'row', gap: '10px', alignItems: 'center' }}>
                            <DatePicker
                                label="FROM"
                                format='DD/MM/YYYY'
                                maxDate={dayjs()}
                                value={startDate}
                                slotProps={{ textField: { size: 'small' } }}
                                onChange={(date) => setStartDate(date)}
                            />
                            <Typography>-</Typography>
                            <DatePicker
                                label="TO"
                                format='DD/MM/YYYY'
                                value={endDate}
                                maxDate={dayjs()}
                                slotProps={{ textField: { size: 'small' } }}
                                onChange={(date) => setEndDate(date)}
                            />
                        </Box>
                    </LocalizationProvider>
                </Grid>
                <Grid item xs={12} mt={2}>
                    <DataTable
                        columns={columns}
                        data={data}
                        progressPending={isLoading.value}
                        highlightOnHover
                    />
                </Grid>

            </Grid>
        </Container>
    );
}
