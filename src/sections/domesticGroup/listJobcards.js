// @mui
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import dayjs from 'dayjs';
// components
import { useSettingsContext } from 'src/components/settings';
import { Button, Menu, MenuItem, Modal, TextField } from '@mui/material';
import DataTable from 'react-data-table-component';
import axios, { endpoints } from 'src/utils/axios';
import { useSnackbar } from 'src/components/snackbar';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { paths } from 'src/routes/paths';
import * as XLSX from 'xlsx';
import 'jspdf-autotable';
import { saveAs } from 'file-saver';
import ViewJobcard from './jobcardView';

// ----------------------------------------------------------------------
const dateFunction = (dateValue) => dateValue ? dayjs(dateValue).format('DD/MM/YYYY') : 'N/A'

const statusMap = {
    bookingInformationReceived: 'Booking Information Received',
    shipmentDispatched: 'Shipment Dispatched',
    inTransit: 'In Transit',
    delivered: 'Delivered'
};

export default function ListJobcardView() {
    const settings = useSettingsContext();
    const navigate = useNavigate();
    const { enqueueSnackbar } = useSnackbar();

    const [isLoading, setIsLoading] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [jobcards, setJobcards] = useState([]);
    const [tempData, setTempData] = useState({});
    const [viewJobcardModal, setViewJobcardModal] = useState(false);
    const [isQuotationScroll, setIsQuotationScroll] = useState(false);

    // For Actions Dropdown
    const [anchorEl, setAnchorEl] = useState(null);
    const openMenu = Boolean(anchorEl);


    const fetchData = async () => {
        try {

            const response = await axios.post(endpoints.domesticGroup.jobcard.list);
            if (response.data.data) {
                setIsLoading(false);
                const modifiedData = response.data.data.map((data, index) => ({ ...data, index: index + 1 }));
                setJobcards(modifiedData);
            }
        } catch (err) {
            enqueueSnackbar(err.error || 'Something went wrong!', { variant: 'error' });
            setIsLoading(false);
        }
    };

    useEffect(() => {
        setIsLoading(true);
        fetchData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);


    const handleEditDetails = () => {
        setAnchorEl(null);
        // Redirection to Job Card page
        const routeWithState = { state: tempData, }
        navigate(paths.dashboard.domesticGroup.jobcard, routeWithState);
    };

    const handleViewJobcard = () => {
        setViewJobcardModal(true);
        setIsQuotationScroll(false);
        setAnchorEl(null);
    };


    const columns = [
        {
            name: 'SR. NO.',
            selector: (row, index) => row?.index,
            sortable: true,
            width: '100px'
        },
        {
            name: 'TRACKING NO.',
            selector: (row, index) => row?.trackingNumber || 'N/A',
            sortable: true,
            width: '160px'
        },
        {
            name: 'DOCKET NO.',
            selector: (row) => row.number,
            sortable: true,
        },
        {
            name: 'CONSIGNEE NAME',
            selector: (row) => row.consignee.name.toUpperCase(),
            sortable: true,
        },
        {
            name: 'STATUS',
            selector: (row) => {
                if (row.shipmentId) {
                    return statusMap[row?.shipmentId?.statuses[row.shipmentId.statuses.length - 1]?.value].toUpperCase();
                };
                return 'N/A'
            },
            sortable: true,
            width: '300px'
        },
        {
            name: 'ACTIONS',
            cell: (row) => (
                <>
                    <Button color="info" variant="outlined" onClick={(event) => {
                        setAnchorEl(event.currentTarget);
                        setTempData(row);
                    }} >
                        ACTION
                    </Button>
                    <Menu
                        id="basic-menu"
                        anchorEl={anchorEl}
                        open={openMenu}
                        onClose={() => {
                            setAnchorEl(null);
                            setTempData({});
                        }}
                        MenuListProps={{
                            'aria-labelledby': 'basic-button',
                        }}
                    >
                        <MenuItem onClick={() => handleEditDetails()}>UPDATE DOCKET</MenuItem>
                        <MenuItem onClick={() => handleViewJobcard()}>VIEW DOCKET</MenuItem>
                    </Menu>
                </>
            ),
        },
    ];

    const handleRedirectToAdd = () => {
        navigate(`${paths.dashboard.domesticGroup.jobcard}?action=create`);
    };

    const filteredData = jobcards.filter((record) => record.consignee.name.toLowerCase().includes(searchQuery.toLowerCase()))

    const handleDownloadExcel = () => {
        const list = filteredData;

        if (list.length === 0) {
            enqueueSnackbar('No data available!', { variant: 'error' });
            return;
        };

        const excelData = list.map((item, index) => ({
            'SR. NO': index + 1,
            'DOCKET DATE': dateFunction(item?.date),
            'DOCKET NO.': item?.number,
            'TRACKING NO.': item?.trackingNumber || 'N/A',

            'SHIPPER NAME': item?.shipper?.name || 'N/A',
            'SHIPPER ADDRESS': item?.shipper?.address || 'N/A',
            'SHIPPER PINCODE': item?.shipper?.pincode || 'N/A',
            'SHIPPER CONTACT PERSON NAME': item?.shipper?.contactPersonName || 'N/A',
            'SHIPPER CONTACT PERSON MOBILE NUMBER': item?.shipper?.contactPersonMobileNumber || 'N/A',
            'SHIPPER CONTACT PERSON EMAIL': item?.shipper?.email || 'N/A',

            'CONSIGNEE NAME': item?.consignee?.name || 'N/A',
            'CONSIGNEE ADDRESS': item?.consignee?.address || 'N/A',
            'CONSIGNEE PINCODE': item?.consignee?.pincode || 'N/A',
            'CONSIGNEE CONTACT PERSON NAME': item?.consignee?.contactPersonName || 'N/A',
            'CONSIGNEE CONTACT PERSON MOBILE NUMBER': item?.consignee?.contactPersonMobileNumber || 'N/A',
            'CONSIGNEE CONTACT PERSON EMAIL': item?.consignee?.email || 'N/A',

            'SUPPLIER INVOICE NUMBER': item?.supplierInvoiceNumber || 'N/A',
            'SUPPLIER INVOICE DATE': dateFunction(item?.supplierInvoiceDate),
            'MODE': item?.mode || 'N/A',
            'REMARK': item?.remark || 'N/A',
            'R FACTOR': item?.rFactor || 'N/A',
            'COMMODITY': item?.commodity || 'N/A',
            'RETURN WAREHOUSE ADDRESS': item?.returnWarehouseAddress || 'N/A',
            'NO OF PKGS': item?.noOfPackages || 'N/A',
            'TOTAL VOLUMETRIC WEIGHT': item?.totalVolumetricWeight || 'N/A',
            'TOTAL GROSS WEIGHT': item?.totalGrossWeight || 'N/A',
            'TOTAL CHARGABLE WEIGHT': item?.chargableWeight || 'N/A',
            'MASTER DOCKET NUMBER': item?.masterDocketNumber || 'N/A',
            'HOUSE DOCKET NUMBERS': item?.houseDocketNumbers.join(', ') || 'N/A',
            'CREATED ON': dateFunction(item?.createdAt) || 'N/A',
        }));

        // Create a new workbook
        const workbook = XLSX.utils.book_new();

        // Convert the data to a worksheet
        const worksheet = XLSX.utils.json_to_sheet(excelData);

        const reportTypeLabel = 'DOCKET REPORT';
        const fileName = 'docket_report.xlsx';

        // Add the worksheet to the workbook
        XLSX.utils.book_append_sheet(workbook, worksheet, reportTypeLabel);

        // Convert the workbook to a binary Excel file
        const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });

        // Create a Blob from the buffer
        const dataBlob = new Blob([excelBuffer], {
            type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8'
        });

        // Save the Blob as a file using file-saver
        saveAs(dataBlob, fileName);
    };


    return (
        <Container maxWidth={settings.themeStretch ? false : 'xl'} sx={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <Typography variant="h4"> DOMESTIC DOCKETS</Typography>
            <div style={{ display: 'flex', flexDirection: 'flex-row', justifyContent: 'space-between' }}>
                <TextField
                    label='SEARCH CONSIGNEE NAME'
                    value={searchQuery}
                    size='small'
                    sx={{ width: '300px' }}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    variant='outlined'
                />
                <div style={{ display: 'flex', flexDirection: 'flex-row', justifyContent: 'space-between', gap: '10px' }}>
                    <Button variant='outlined' color='primary' disabled={filteredData.length === 0} onClick={handleDownloadExcel}>DOWNLOAD EXCEL</Button>
                    <Button variant='contained' color='primary' onClick={handleRedirectToAdd}>ADD DOMESTIC DOCKET</Button>
                </div>
            </div>

            {/* DATATABLE */}
            <DataTable
                columns={columns}
                data={filteredData}
                pagination
                progressPending={isLoading}
            />


            {/* JOBCARD MODAL */}
            <Modal
                open={viewJobcardModal}
                aria-labelledby="modal-modal-title"
                aria-describedby="modal-modal-description"
            >
                <ViewJobcard jobcard={tempData} setViewModal={setViewJobcardModal} isQuotationScroll={isQuotationScroll} setIsQuotationScroll={setIsQuotationScroll} />
            </Modal>

        </Container>
    );
}
