import { Typography, Button, Menu, MenuItem, Grid, Box } from '@mui/material';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import { useEffect, useState, useCallback } from 'react';
import DataTable from 'react-data-table-component';
import { Helmet } from 'react-helmet-async';
import axios, { endpoints } from 'src/utils/axios';
import { useSnackbar } from 'src/components/snackbar';
import dayjs from 'dayjs';
import { useNavigate } from 'react-router';
import { paths } from 'src/routes/paths';
import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs'; // Correct import
import * as XLSX from 'xlsx'; // Correct import for named exports
import { saveAs } from 'file-saver'; // Import file-saver

export default function SalesList() {
  const [data, setData] = useState([]);
  const [anchorEl, setAnchorEl] = useState(null);
  const [tempData, setTempData] = useState({});
  const [startDate, setStartDate] = useState(dayjs().startOf('month'));
  const [endDate, setEndDate] = useState(dayjs());
  const { enqueueSnackbar } = useSnackbar();
  const navigate = useNavigate();

  // Memoize fetchData function to avoid re-creation on every render
  const fetchData = useCallback(async () => {
    try {
      const response = await axios.post(endpoints.invoice.sales.list);
      if (response) {
        const modifiedData = response.data.data
          .map((d, index) => ({ ...d, index: index + 1 }))
          .filter((row) => {
            const invoiceDate = dayjs(row.invoiceDetails.invoiceDate);
            return invoiceDate.isBetween(startDate, endDate, null, '[]');
          });
        console.log("======modifiedData=======", modifiedData);
        setData(modifiedData);
      }
    } catch (err) {
      enqueueSnackbar(err.error || 'Something went wrong!', { variant: 'error' });
    }
  }, [startDate, endDate, enqueueSnackbar]);

  useEffect(() => {
    fetchData();
  }, [fetchData]); // Add fetchData as a dependency

  const handleMenuClick = (event, row) => {
    setAnchorEl(event.currentTarget);
    setTempData(row);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setTempData({});
  };

  const handleView = () => {
    console.log(tempData);
    navigate('/dashboard/sales/custom-invoice/view', { state: tempData });
    handleMenuClose();
  };

  const handleEdit = () => {
    console.log(tempData);
    navigate(paths.dashboard.salesInvoiceEdit, { state: tempData });
    handleMenuClose();
  };

  const handleDownload = () => {
    console.log('Download clicked for:', tempData);
    handleMenuClose();
  };

  const downloadExcel = () => {
    // Create a new workbook and a worksheet
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(data);

    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(wb, ws, 'Sales Data');

    // Write workbook to buffer
    const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });

    // Save the file
    saveAs(new Blob([wbout], { type: 'application/octet-stream' }), 'sales_data.xlsx');
  };

  return (
    <>
      <Helmet>
        <title>SALES INVOICE: LIST</title>
      </Helmet>

      <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between' }}>
        <Typography variant="h4">SALES INVOICES LIST</Typography>
        <Button variant='contained' color='primary' onClick={() => navigate(paths.dashboard.salesInvoiceAdd)}>ADD SALES INVOICE</Button>
      </div>

      <Grid container spacing={2} style={{ marginTop: '20px' }} alignItems="center">
  <Grid item xs={8}>
    <LocalizationProvider dateAdapter={AdapterDayjs}>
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
  <Grid item xs={4} style={{ textAlign: 'right' }}>
    <Button variant='contained' color='secondary' onClick={downloadExcel}>Download as Excel</Button>
  </Grid>
</Grid>


      {/* <div style={{ marginTop: '30px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between' }}>
        <Button variant='contained' color='secondary' onClick={downloadExcel}>Download as Excel</Button>
      </div> */}

      <div style={{ marginTop: '30px' }}>
        <DataTable
          data={data}
          columns={[
            {
              name: '#',
              selector: (row, index) => parseInt(row?.number.split('/').pop(), 10),
              sortable: true,
            },
            {
              name: 'INV. DATE',
              selector: (row) => dayjs(row.invoiceDetails.invoiceDate).format('DD/MM/YYYY'),
              sortable: true,
            },
            {
              name: 'CLIENT NAME',
              selector: (row) => row?.invoiceData?.leadId?.name || 'N/A',
              sortable: true,
              allowOverflow: true,
              wrap: true,
            },
            {
              name: 'DESCRIPTION',
              selector: (row) => row?.invoiceData?.description || 'N/A',
              sortable: true,
              allowOverflow: true,
              wrap: true,
            },
            {
              name: 'TOTAL AMOUNT',
              selector: (row) => row.totalAmount.toFixed(2),
              sortable: true,
              center: true,
            },
            {
              name: 'ACTIONS',
              cell: (row) => (
                <>
                  <Button
                    onClick={(event) => handleMenuClick(event, row)}
                    variant="outlined"
                    endIcon={<ArrowDropDownIcon />}
                    style={{ color: 'primary' }}
                  >
                    ACTION
                  </Button>
                  <Menu
                    id="action-menu"
                    anchorEl={anchorEl}
                    open={Boolean(anchorEl)}
                    onClose={handleMenuClose}
                    MenuListProps={{ 'aria-labelledby': 'action-button' }}
                  >
                    <MenuItem onClick={handleView}>VIEW</MenuItem>
                    <MenuItem onClick={handleEdit}>EDIT</MenuItem>
                    {/* <MenuItem onClick={handleDownload}>DOWNLOAD</MenuItem> */}
                  </Menu>
                </>
              ),
              sortable: true,
            }
          ]}
          pagination
        />
      </div>
    </>
  );
}
