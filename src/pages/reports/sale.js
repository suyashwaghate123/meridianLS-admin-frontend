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
      const response = await axios.post(endpoints.reports.sale, {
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
  console.log("=================setData==========" , data) ;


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
    // {
    //   name: 'INVOICE NUMBER',
    //   selector: (row) => row.invoiceDetails.invoiceNumber,
    //   sortable: true,
    //   center: true
    // },
    {
      name: 'CLIENT NAME',
      selector: (row) => row?.invoiceData?.leadId?.name || 'N/A',
      sortable: true,
      allowOverflow: true,
      wrap: true,
    },

    {
      name: 'DESCRIPTION',
      selector: (row) => row?.invoiceData?.leadId?.description || 'N/A',
      sortable: true,
      allowOverflow: true,
      wrap: true,
    },
    {
      name: 'NON TAXABLE AMT',
      selector: (row) => row?.gstAmount === 0 ? row.totalAmount : 0,
      sortable: true,
      allowOverflow: true,
      wrap: true,
    },
    {
      name: 'TAXABLE AMT',
      selector: (row) => row?.gstAmount !== 0 ? row?.totalAmount : 0,
      sortable: true,
      allowOverflow: true,
      wrap: true,
    },
    {
      name: 'GST AMOUNT',
      selector: (row) => row?.gstAmount || 0,
      sortable: true,
      allowOverflow: true,
      wrap: true,
    },

    {
      name: 'TOTAL AMOUNT',
      selector: (row) => row.totalAmount,
      sortable: true,
      center: true
    },
    // {
    //   name: 'PAID AMOUNT',
    //   selector: (row) => (row.totalAmount - (row?.remainingAmount || 0)),
    //   sortable: true,
    //   center: true
    // },
    // {
    //   name: 'REMAINING AMOUNT',
    //   selector: (row) => (row?.remainingAmount || 0),
    //   sortable: true,
    //   center: true
    // },
    {
      name: 'TDS AMOUNT',
      selector: (row) => (row.totalAmount * 0.02).toFixed(2),
      sortable: true,
      center: true,
    },
    {
      name: 'PAYMENT TO BE RECIVED',
      selector: (row) => {
        const totalAmount = row.totalAmount ? parseFloat(row.totalAmount) : 0;
        const gstAmount = row.gstAmount ? parseFloat(row.gstAmount) : 0;
        return (totalAmount + gstAmount).toFixed(2);
      },      sortable: true,
      center: true,
    },
    {
      name: 'TDS AMOUNT',
      selector: (row) => row.totalAmount.toFixed(2),
      sortable: true,
      center: true,
    },
    {
      name: 'PAYMENT DATE',
      selector: (row) => dayjs(row.invoiceData.invoiceDate).format('DD/MM/YYYY'),
      sortable: true,
      center: true,
    },
    {
      name: 'BALANCE AMOUNT',
      selector: (row) => row.totalAmount.toFixed(2) - row.remainingAmount.toFixed(2) ,
      sortable: true,
      center: true,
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
      item.invoiceDetails.invoiceNumber || 'N/A',
      (item.totalAmount - (item?.remainingAmount || 0)) || 'N/A',
      (item?.remainingAmount || 0),
      dayjs(item.createdAt).format('DD/MM/YYYY') || 'N/A',
    ]);;
    const headers = ['SR. NO', 'INVOICE NUMBER ', 'PAID AMOUNT', 'REMAINING AMOUNT', 'INVOICE DATE'];;
    const pdfName = 'sales_report.pdf';

    const reportTypeLabel = 'SALES REPORT';

    doc.text(reportTypeLabel, 10, 10);

    // Add table to PDF
    doc.autoTable({
      head: [headers],
      body: tableData,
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
      'INVOICE NUMBER': item.invoiceDetails.invoiceNumber,
      'PAID AMOUNT': (item.totalAmount - (item?.remainingAmount || 0)),
      'REMAINING AMOUNT': (item?.remainingAmount || 0),
      'INVOICE DATE': dayjs(item.createdAt).format('DD/MM/YYYY') || 'N/A',
    }));



    // Create a new workbook
    const workbook = XLSX.utils.book_new();
    // Convert the data to a worksheet
    const worksheet = XLSX.utils.json_to_sheet(excelData);

    const reportTypeLabel = 'SALES REPORT';
    const fileName = 'sales_report.xlsx';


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
    <>
      <Helmet>
        <title> REPORTS : SALE</title>
      </Helmet>

      <Grid container spacing={2}>

        <Grid item xs={6}>
          <Typography variant='h4' gutterBottom>SALE REPORTS</Typography>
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
    </>
  );
}
