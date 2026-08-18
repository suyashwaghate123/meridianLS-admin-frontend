import { Typography, Button, Grid, Box } from '@mui/material';
import { useEffect, useState, useCallback } from 'react';
import DataTable from 'react-data-table-component';
import { Helmet } from 'react-helmet-async';
import axios, { endpoints } from 'src/utils/axios';
import { useSnackbar } from 'src/components/snackbar';
import dayjs from 'dayjs';
import { useNavigate } from 'react-router';
import { paths } from 'src/routes/paths';
import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import PropTypes from 'prop-types'; // Added import for PropTypes
import * as XLSX from 'xlsx'; // Import XLSX

function ActionDropdown({ row }) { // New Component for Action Dropdown
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);
  const navigate = useNavigate();

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  return (
    <>
      <Button
        variant="contained"
        color="primary"
        onClick={handleClick}
      >
        Actions
      </Button>
      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
      >
        <MenuItem
          onClick={() => {
            window.open(`${process.env.REACT_APP_HOST_API}${row.invoiceUrl}`, '_blank');
            handleClose();
          }}
        >
          Download
        </MenuItem>
        <MenuItem
          onClick={() => {
            navigate(paths.dashboard.purchaseEdit, { state: { row } });
            handleClose();
          }}
        >
          Edit
        </MenuItem>
      </Menu>
    </>
  );
}

// Added PropTypes validation for ActionDropdown component
ActionDropdown.propTypes = {
  row: PropTypes.shape({
    invoiceUrl: PropTypes.string,
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]), // Allow for string or number
  }).isRequired,
};

export default function PurchaseList() {
  const [data, setData] = useState([]);
  const [startDate, setStartDate] = useState(dayjs().startOf('month'));
  const [endDate, setEndDate] = useState(dayjs());
  const [currentPage, setCurrentPage] = useState(1);
const [rowsPerPage, setRowsPerPage] = useState(10);
  const { enqueueSnackbar } = useSnackbar();
  const navigate = useNavigate();

  const fetchData = useCallback(async () => {
    try {
      const response = await axios.post(endpoints.invoice.purchase.list);
      if (response) {
        // const modifiedData = response.data.data
        //   .map((d, index) => ({ ...d, index: index + 1 }))
        //   .filter((row) => {
        //     const invoiceDate = dayjs(row.invoiceDate);
        //     return invoiceDate.isBetween(startDate, endDate, null, '[]');
        //   });
        const modifiedData = response.data.data
        .filter((row) => {
          const invoiceDate = dayjs(row.invoiceDate);
          return invoiceDate.isBetween(startDate, endDate, null, '[]');
        })
        // Sort by ascending date (oldest → newest)
        .sort((a, b) => dayjs(a.invoiceDate).valueOf() - dayjs(b.invoiceDate).valueOf())
        // Add index after sorting & filtering
        // .map((d, index) => ({ ...d, index: index + 1 }));
        setData(modifiedData);
      }
    } catch (err) {
      enqueueSnackbar(err.error || 'Something went wrong!', { variant: 'error' });
    }
  }, [startDate, endDate, enqueueSnackbar]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const downloadExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Purchases');
    XLSX.writeFile(workbook, 'Purchases_List.xlsx');
  };

  return (
    <>
      <Helmet>
        <title> PURCHASE INVOICE : LIST</title>
      </Helmet>

      <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between' }}>
        <Typography variant="h4"> PURCHASE INVOICES LIST </Typography>
        <Button
          variant="contained"
          color="primary"
          onClick={() => {
            navigate(paths.dashboard.purchaseAdd);
          }}
        >
          ADD PURCHASE INVOICE
        </Button>
      </div>

      <Grid container spacing={2} style={{ marginTop: '20px' }} alignItems="center">
        <Grid item xs={8}>
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <Box sx={{ display: 'flex', flexDirection: 'row', gap: '10px', alignItems: 'center' }}>
              <DatePicker
                label="FROM"
                format="DD/MM/YYYY"
                maxDate={dayjs()}
                value={startDate}
                slotProps={{ textField: { size: 'small' } }}
                onChange={(date) => setStartDate(date)}
              />
              <Typography>-</Typography>
              <DatePicker
                label="TO"
                format="DD/MM/YYYY"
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

      <div style={{ marginTop: '30px' }}>
        <DataTable
          data={data}
          columns={[
            {
              name: '#',
              selector: (row, index) => (currentPage - 1) * rowsPerPage + index + 1,
              sortable: true,
              width: '60px',
            },
            {
              name: 'INV. DATE',
              selector: (row) => dayjs(row.invoiceDate).format('DD/MM/YYYY'),
              sortable: true,
              sortFunction: (a, b) => dayjs(a.invoiceDate).valueOf() - dayjs(b.invoiceDate).valueOf(),
            },
            {
              name: 'NAME',
              selector: (row, index) => row?.name || 'N/A',
              sortable: true,
              width: '150px',
              allowOverflow: true,
              wrap: true,
            },
            {
              name: 'DESCRIPTION',
              selector: (row, index) => row?.description || 'N/A',
              sortable: true,
              width: '200px',
              allowOverflow: true,
              wrap: true,
            },
            {
              name: 'TOTAL AMT',
              selector: (row) => row.totalAmount?.toFixed(2),
              sortable: true,
              center: true,
            },
            {
              name: 'ACTIONS',
              cell: (row) => <ActionDropdown row={row} />,
              sortable: true,
            },
          ]}
          pagination
            paginationPerPage={rowsPerPage}
  onChangePage={(page) => setCurrentPage(page)}
  onChangeRowsPerPage={(newPerPage, page) => {
    setRowsPerPage(newPerPage);
    setCurrentPage(page);
  }}

        />
      </div>
    </>
  );
}
