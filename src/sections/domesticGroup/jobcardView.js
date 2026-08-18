import { Box, Button, Divider, Grid, Typography } from '@mui/material';
import React from 'react';
import PropTypes from 'prop-types';
import html2canvas from 'html2canvas';
import JsPDF from 'jspdf';
import DataTable from 'react-data-table-component';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';


dayjs.extend(utc);
function JobcardView({ jobcard, setViewModal, isQuotationScroll, setIsQuotationScroll }) {

    const style = {
        position: 'absolute',
        top: '50%',
        left: '50%',
        // transform: 'translate(-50%, -30%)',
        transform: `translate(-50%, ${isQuotationScroll ? -50 : -30}%)`,
        width: '70%',
        bgcolor: 'background.paper',
        borderRadius: '10px',
        border: '1px solid black',
        boxShadow: 24,
        p: 4,
    };

    const formatDateUTC = (dateValue) => dayjs(dateValue).format('DD/MM/YYYY');
    const handleExportToPDF = async () => {
        try {
            const quotationElement = document.getElementById('domesticJC'); // Get the quotation div element

            // Use html2canvas to capture the content of the div
            const canvas = await html2canvas(quotationElement, { scrollY: -window.scrollY });

            // Initialize jsPDF with A4 size
            const pdf = new JsPDF('p', 'mm', 'a4');

            // Calculate the height of the content on A4 size page
            const contentHeight = canvas.height * 210 / canvas.width; // A4 width is 210mm

            // Add the captured content to the PDF
            pdf.addImage(canvas, 'PNG', 0, 0, 210, contentHeight);

            // Download the PDF
            pdf.save('domesticJC.pdf');
        } catch (error) {
            console.error('Error exporting to PDF:', error);
        }
    };

    const renderJC = () => (
        <div style={{ padding: '40px', flexDirection: 'column', gap: '2px', height: isQuotationScroll ? '500px' : null, overflowY: 'auto' }} >

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', paddingRight: '60px' }}>
                <div>
                    <Typography id="modal-modal-title" sx={{ fontSize: 30, ml: 20 }} component="h2">
                        MERIDIAN DOMESTIC DOCKET
                    </Typography>
                </div>
                <div >
                    <img
                        src="/logo/logo_single.png"
                        alt="Logo"
                        style={{ width: '60px', height: '60px', objectFit: 'cover' }}
                    />
                </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', gap: '20px', alignItems: 'center', width: '50%' }} >
                    <Typography variant="subtitle1" gutterBottom>
                        JOB NO.:
                    </Typography>
                    <Typography variant="body2" gutterBottom>
                        {jobcard?.number}
                    </Typography>
                </div>

                <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', gap: '20px', alignContent: 'flex-start', width: '50%' }} >
                    <Typography variant="subtitle1" gutterBottom>
                        DATE :
                    </Typography>
                    <Typography variant="body2" gutterBottom>
                        {formatDateUTC(jobcard?.date)}
                    </Typography>
                </div>
            </div>

            <div>
                <Divider sx={{ mt: 3, mb: 3 }} />
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', gap: '20px', alignItems: 'center', width: '50%' }} >
                    <Typography variant="subtitle1" gutterBottom>
                        SHIPPER NAME  :
                    </Typography>
                    <Typography variant="body2" gutterBottom>
                        {jobcard?.shipper.name || 'N/A'}
                    </Typography>
                </div>

                <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', gap: '20px', alignItems: 'center', width: '50%' }} >
                    <Typography variant="subtitle1" gutterBottom>
                        CONSIGNEE NAME  :
                    </Typography>
                    <Typography variant="body2" gutterBottom>
                        {jobcard?.consignee.name || 'N/A'}
                    </Typography>
                </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', gap: '20px', alignItems: 'center', width: '50%' }} >
                    <Typography variant="subtitle1" gutterBottom>
                        ADDRESS  :
                    </Typography>
                    <Typography variant="body2" gutterBottom>
                        {jobcard?.shipper.address || 'N/A'}
                    </Typography>
                </div>

                <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', gap: '20px', alignItems: 'center', width: '50%' }} >
                    <Typography variant="subtitle1" gutterBottom>
                        ADDRESS  :
                    </Typography>
                    <Typography variant="body2" gutterBottom>
                        {jobcard?.consignee.address || 'N/A'}
                    </Typography>
                </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', gap: '20px', alignItems: 'center', width: '50%' }} >
                    <Typography variant="subtitle1" gutterBottom>
                        PINCODE  :
                    </Typography>
                    <Typography variant="body2" gutterBottom>
                        {jobcard?.shipper.pincode || 'N/A'}
                    </Typography>
                </div>

                <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', gap: '20px', alignItems: 'center', width: '50%' }} >
                    <Typography variant="subtitle1" gutterBottom>
                        PINCODE  :
                    </Typography>
                    <Typography variant="body2" gutterBottom>
                        {jobcard?.consignee.pincode || 'N/A'}
                    </Typography>
                </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', gap: '20px', alignItems: 'center', width: '50%' }} >
                    <Typography variant="subtitle1" gutterBottom>
                        CONTACT PERSON  :
                    </Typography>
                    <Typography variant="body2" gutterBottom>
                        {jobcard?.shipper.contactPersonName || 'N/A'}
                    </Typography>
                </div>

                <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', gap: '20px', alignItems: 'center', width: '50%' }} >
                    <Typography variant="subtitle1" gutterBottom>
                        CONTACT PERSON  :
                    </Typography>
                    <Typography variant="body2" gutterBottom>
                        {jobcard?.consignee.contactPersonName || 'N/A'}
                    </Typography>
                </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', gap: '20px', alignItems: 'center', width: '50%' }} >
                    <Typography variant="subtitle1" gutterBottom>
                        CONTACT NUMBER  :
                    </Typography>
                    <Typography variant="body2" gutterBottom>
                        {jobcard?.shipper.contactPersonMobileNumber || 'N/A'}
                    </Typography>
                </div>

                <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', gap: '20px', alignItems: 'center', width: '50%' }} >
                    <Typography variant="subtitle1" gutterBottom>
                        CONTACT NUMBER  :
                    </Typography>
                    <Typography variant="body2" gutterBottom>
                        {jobcard?.consignee.contactPersonMobileNumber || 'N/A'}
                    </Typography>
                </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', gap: '20px', alignItems: 'center', width: '50%' }} >
                    <Typography variant="subtitle1" gutterBottom>
                        EMAIL  :
                    </Typography>
                    <Typography variant="body2" gutterBottom>
                        {jobcard?.shipper.email || 'N/A'}
                    </Typography>
                </div>

                <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', gap: '20px', alignItems: 'center', width: '50%' }} >
                    <Typography variant="subtitle1" gutterBottom>
                        EMAIL  :
                    </Typography>
                    <Typography variant="body2" gutterBottom>
                        {jobcard?.consignee.email || 'N/A'}
                    </Typography>
                </div>
            </div>

            <div>
                <Divider sx={{ mt: 3, mb: 3 }} />
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', gap: '20px', alignItems: 'center', width: '50%' }} >
                    <Typography variant="subtitle1" gutterBottom>
                        SUPPLIER INV NO.  :
                    </Typography>
                    <Typography variant="body2" gutterBottom>
                        {jobcard?.supplierInvoiceNumber || 'N/A'}
                    </Typography>
                </div>

                <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', gap: '20px', alignItems: 'center', width: '50%' }} >
                    <Typography variant="subtitle1" gutterBottom>
                        INVOICE DATE  :
                    </Typography>
                    <Typography variant="body2" gutterBottom>
                        {jobcard.invoiceDate ? formatDateUTC(jobcard?.invoiceDate) : 'N/A'}
                    </Typography>
                </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', gap: '20px', alignItems: 'center', width: '50%' }} >
                    <Typography variant="subtitle1" gutterBottom>
                        MODE  :
                    </Typography>
                    <Typography variant="body2" gutterBottom>
                        {jobcard?.mode || 'N/A'}
                    </Typography>
                </div>

                <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', gap: '20px', alignItems: 'center', width: '50%' }} >
                    <Typography variant="subtitle1" gutterBottom>
                        REMARK :
                    </Typography>
                    <Typography variant="body2" gutterBottom>
                        {jobcard.remark || 'N/A'}
                    </Typography>
                </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', gap: '20px', alignItems: 'center', width: '50%' }} >
                    <Typography variant="subtitle1" gutterBottom>
                        COMMODITY  :
                    </Typography>
                    <Typography variant="body2" gutterBottom>
                        {jobcard?.commodity || 'N/A'}
                    </Typography>
                </div>
            </div>


            <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', gap: '20px', alignItems: 'center' }} >
                <Typography variant="subtitle1" gutterBottom>
                    RETURN WAREHOUSE ADDRESS :
                </Typography>
                <Typography variant="body2" gutterBottom>
                    {jobcard.returnWarehouseAddress || 'N/A'}
                </Typography>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', gap: '20px', alignItems: 'center', width: '50%' }} >
                    <Typography variant="subtitle1" gutterBottom>
                        R FACTOR  :
                    </Typography>
                    <Typography variant="body2" gutterBottom>
                        {jobcard?.rFactor || 'N/A'}
                    </Typography>
                </div>

                <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', gap: '20px', alignItems: 'center', width: '50%' }} >
                    <Typography variant="subtitle1" gutterBottom>
                        NO. OF PACKAGES :
                    </Typography>
                    <Typography variant="body2" gutterBottom>
                        {jobcard.noOfPackages || 'N/A'}
                    </Typography>
                </div>
            </div>

            <div>
                <Divider sx={{ mt: 3, mb: 3 }} />
            </div>

            <div >
                <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', gap: '20px', alignItems: 'center', width: '50%' }} >
                    <Typography variant="subtitle1" gutterBottom>
                        DIMENSIONS :
                    </Typography>
                </div>
                <div style={{ border: '1px solid black' }}>
                    <DataTable
                        data={jobcard?.dimensions}
                        columns={[
                            {
                                name: 'SN',
                                selector: (row, index) => index + 1,
                                width: '50px'
                            },

                            {
                                name: 'LENGTH',
                                selector: (row, index) => row.length,
                                width: '100px'

                            },
                            {
                                name: 'WIDTH',
                                selector: (row, index) => row.breadth,
                                width: '100px'


                            },
                            {
                                name: 'HEIGHT',
                                selector: (row, index) => row.height,
                                width: '100px'


                            },
                            {
                                name: 'N. O. PKG',
                                selector: (row, index) => row.qty,
                                width: '100px'

                            },

                            {
                                name: 'Nt. WT/PKG',
                                selector: (row, index) => row.netWeight,
                                width: '100px'

                            },
                            {
                                name: 'Gr. WT/PKG',
                                selector: (row, index) => row.grossWeight,
                                width: '100px'

                            },
                            {
                                name: 'T. Nt. Wt.',
                                selector: (row, index) => parseFloat(row.netWeight, 10) * parseFloat(row.qty),
                                width: '100px'

                            },
                            {
                                name: 'T. Gr. Wt..',
                                selector: (row, index) => parseFloat(row.grossWeight, 10) * parseFloat(row.qty),
                                width: '100px'

                            },
                        ]}
                    />
                </div>
            </div>

            <div>
                <Divider sx={{ mt: 3, mb: 3 }} />
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', gap: '20px', alignItems: 'center', width: '50%' }} >
                    <Typography variant="subtitle1" gutterBottom>
                        TOTAL GROSS WEIGHT :
                    </Typography>
                    <Typography variant="body2" gutterBottom>
                        {jobcard?.totalGrossWeight || 'N/A'}.
                    </Typography>
                </div>

                <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', gap: '20px', alignItems: 'center', width: '50%' }} >
                    <Typography variant="subtitle1" gutterBottom>
                        CHARGABLE WEIGHT/ CBM  :
                    </Typography>
                    <Typography variant="body2" gutterBottom>
                        {jobcard?.chargableWeight || 'N/A'}
                    </Typography>
                </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', gap: '20px', alignItems: 'center' }} >
                <Typography variant="subtitle1" gutterBottom>
                    MASTER DOCKET NUMBER :
                </Typography>
                <Typography variant="body2" gutterBottom>
                    {jobcard?.masterDocketNumber || 'N/A'}
                </Typography>
            </div>
            <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', gap: '20px', alignItems: 'center' }} >
                <Typography variant="subtitle1" gutterBottom>
                    HOUSE DOCKET NUMBER
                </Typography>
                <Typography variant="subtitle1" gutterBottom>:</Typography>
                <Typography variant="body2" display="inline" gutterBottom >
                    {jobcard.houseDocketNumbers.join(', ')}
                </Typography>
            </div>

        </div>
    )

    const handleQuotationScrollable = () => {
        setIsQuotationScroll(!isQuotationScroll);
    }

    return (
        <Box sx={style}>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '5px' }} >
                <Button onClick={handleExportToPDF} color='primary' variant='contained'>EXPORT</Button>
                <Button onClick={handleQuotationScrollable} color='primary' variant='contained'>
                    {isQuotationScroll ? 'MAKE UNSCROLLABLE' : 'MAKE SCROLLABLE'}
                </Button>
                <Button color='error' variant='contained' onClick={() => setViewModal(false)}>
                    CANCEL
                </Button>
            </div>
            <div style={{ border: '1px solid black', borderRadius: '20px', margin: '10px' }}>

                <div id='domesticJC'>
                    {renderJC()}
                </div>
            </div>

        </Box>
    );
};

JobcardView.propTypes = {
    jobcard: PropTypes.object.isRequired,
    setViewModal: PropTypes.func.isRequired,
    isQuotationScroll: PropTypes.bool,
    setIsQuotationScroll: PropTypes.func.isRequired,
};

export default JobcardView;
