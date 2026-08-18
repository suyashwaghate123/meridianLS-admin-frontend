// @mui
import { useState, React, useEffect } from 'react';
// components
import { useSettingsContext } from 'src/components/settings';
import { Grid, Container, Button, Typography, CircularProgress, Table, TableHead, TableRow, TableCell, TableBody, Box, TextField } from '@mui/material';
import dayjs from 'dayjs';
import html2canvas from 'html2canvas';
import JsPDF from 'jspdf';
import { useLocation, useNavigate } from 'react-router';


import { useSnackbar } from 'src/components/snackbar';
import axios, { endpoints } from 'src/utils/axios';
import { paths } from 'src/routes/paths';
import { ToWords } from 'to-words';
import MeridianLogo from 'src/assets/images/meridianlogo.jpg'
import MeridianLogisticLogo from 'src/assets/images/logo_single.jpg'
// ----------------------------------------------------------------------


const font = {
    fontSize: '8px',
    fontWeight: 'bold',
    textAlign: 'center'
};
const fontB = {
    fontSize: '10px',
    textAlign: 'center'
};
const paddingbottom = {
    padding: '5px',
};
const paddingtop = {
    paddingTop: '0px',
};

export default function CustomInvoiceView() {
    const settings = useSettingsContext();
    const [isLoading, setIsLoading] = useState(false);
    const location = useLocation();
    const toWords = new ToWords();
    const navigate = useNavigate();
    const [logo, setLogo] = useState(MeridianLogo)
    const [address, setAddress] = useState({
        title: 'MERIDIAN LOGISTICS SOLUTIONS',
        line1: 'Flat No. 303, Madhuban Apartment, Near Vasaya Foods, BJS Corner, Wagholi, Pune, Tal- Haveli, Dist. - Pune,',
        line2: 'Maharashtra, India, Pin – 412207, Ph: +91 7620199411, Email: info@meridianls.co.in, Website: www.meridianls.co.in',
        line3: 'GSTIN – 27ABRFM5746K1ZH, STATE CODE – 27, PAN –ABRFM5746K',
    });
    const [invoiceDetails, setInvoiceDetails] = useState({
        invoiceDate: null,
        gstNumber: '',
        stateCode: '',
        lessAdvance: '',
        invoiceNumber: ''
    });
    let invoiceData;

    if (location?.state?.customInvoice) {
        invoiceData = location.state;
    } else {
        invoiceData = location.state.invoiceData;
    }
    const { enqueueSnackbar } = useSnackbar();

    useEffect(() => {
        setIsLoading(true);


        setTimeout(() => {

            if (invoiceData && invoiceData?.customInvoice) {
                axios(endpoints.getSalesInvoiceNumber) // Replace with your API endpoint
                    .then(data => {
                        setInvoiceDetails(prev => ({
                            ...prev,
                            invoiceNumber: data.data.invoiceNumber,
                            invoiceDate: invoiceData.invoiceDate,
                            gstNumber: invoiceData.meridianGST,
                            stateCode: invoiceData.stateCode,
                        }));

                        setIsLoading(false);

                    })
                    .catch(error => {
                        console.error('Error fetching invoice number:', error);
                        setIsLoading(false);
                        navigate(-1);
                    });

            } else {
                setInvoiceDetails(prev => ({
                    ...prev,
                    invoiceNumber: location.state.invoiceDetails.invoiceNumber,
                    invoiceDate: location.state.invoiceDetails.invoiceDate,
                    gstNumber: location.state.invoiceDetails.gstNumber,
                    stateCode: location.state.invoiceDetails.stateCode,
                    lessAdvance: location.state.invoiceDetails.lessAdvance ? parseFloat(location.state.invoiceDetails.lessAdvance) : 0
                }));
                setIsLoading(false);
            }
        }, 0);

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        if (invoiceDetails.gstNumber === '27ABRFM5746K1ZH') {
            setAddress((prev) => ({
                title: 'MERIDIAN LOGISTICS SOLUTIONS',
                line1: 'Flat No. 303, Madhuban Apartment, Near Vasaya Foods, BJS Corner, Wagholi, Pune, Tal- Haveli, Dist. - Pune,',
                line2: 'Maharashtra, India, Pin – 412207, Ph: +91 7620199411, Email: info@meridianls.co.in, Website: www.meridianls.co.in',
                line3: 'GSTIN – 27ABRFM5746K1ZH, STATE CODE – 27, PAN –ABRFM5746K',
            }));
            setLogo(MeridianLogisticLogo)
        } else if (invoiceDetails.gstNumber === '27AFBPV5577K1ZQ') {
            setAddress((prev) => ({
                ...prev,
                title: 'MERIDIAN CARGO SERVICES ',
                line1: 'OFFICE NO. 102, 1ST FLOOR, SANT SHRUSTI COMPLEX, ABOVE GARAVA BIRYANI, ',
                line2: 'NEAR ZEAL COLLAGE, NARHE, PUNE - 411041 Tel: 020 35961117 I Mb. 7620199411 I e Mail - info@meridianls.co.in',
                line3: 'GST No. 27AFBPV5577K1ZQ PAN –AFBPV5577K',
            }));
             setLogo(MeridianLogo)
        }
    }, [invoiceDetails.gstNumber])


    const number = (num) => parseFloat(num);

    const handleExportToPDF = async (type) => {
        const invoice = document.getElementById(type);

        // Increase scale for higher resolution canvas capture
        const scale = 3;

        const canvas = await html2canvas(invoice, {
            scale, // Higher resolution capture
            useCORS: true, // Enable CORS for external images
            logging:false,
            imageTimeout:5000
        });

        const imgData = canvas.toDataURL('image/png');

        const doc = new JsPDF({orientation:'p',unit:'mm' , format:'a4'}); // Use points for better scaling

        // Calculate aspect ratio for proper image fit
        const width = doc.internal.pageSize.getWidth();
        // const height = doc.internal.pageSize.getHeight();
        const height = (canvas.height * width) / canvas.width;
        
        doc.addImage(imgData, 'PNG', 0, 0, width, height);

        const docName = type === 'quotation' ? 'invoice.pdf' : 'jobcard.pdf';
        doc.save(docName);

    };

    let otherStateCode = false;
    console.log({ stateCode: invoiceDetails.stateCode })
    if (invoiceDetails.stateCode && parseFloat(invoiceDetails.stateCode) !== 27) {
        otherStateCode = true;
    };

    const rows = [];

    let totalAmountValue = 0;
    let taxableAmountValue = 0;
    let totalCgst = 0;
    let totalSgst = 0;
    let totalIgst = 0;
    let grandTotalValue = 0;

    invoiceData.quotation.overheads.forEach((overhead, index) => {
        const totalAmount = (number(overhead.rate) * number(overhead.exRate) * number(overhead.qty));
        const taxableValue = totalAmount;
        const taxRate = number(overhead.taxRate);
        let igst = '';
        let cgst = '';
        let sgst = '';
        if (otherStateCode) {
            igst = (taxableValue * taxRate) / 100;
        } else {
            cgst = ((taxRate / 2) * taxableValue) / 100;
            sgst = ((taxRate / 2) * taxableValue) / 100;
        };

        const taxableValueOnTotalAmount = overhead.taxRate ? ((taxableValue * taxRate) / 100) : 0;
        const totalTaxableValue = number(overhead.taxRate) !== 0 ? number(totalAmount).toFixed(2) : 0;

        const grandTotalRow = totalAmount + taxableValueOnTotalAmount;
        rows.push({
            id: index + 1,
            particular: overhead.name.toUpperCase(),
            hsnCode: overhead.hsnCode || '-',
            qty: overhead.qty,
            unit: 'NOS.',
            rate: number(overhead.rate).toFixed(2),
            exRate: number(overhead.exRate),
            totalAmount: totalAmount.toFixed(2),
            taxableValue:  number(overhead.taxRate) !== 0 ? totalAmount.toFixed(2) : '-',
            taxRate: overhead.taxRate ? `${overhead.taxRate}%` : '-',
            sgst: overhead.taxRate ? number(sgst)?.toFixed(2) : '-',
            cgst: overhead.taxRate ? number(cgst)?.toFixed(2) : '-',
            igst: overhead.taxRate ? number(igst)?.toFixed(2) : '-',
            grandTotalRow: grandTotalRow.toFixed(2),
        });

        totalAmountValue += totalAmount;
        // taxableAmountValue += taxableValueOnTotalAmount;
        taxableAmountValue += number(totalTaxableValue);
        totalCgst += overhead.taxRate ? number(cgst) : 0;
        totalSgst += overhead.taxRate ? number(sgst) : 0;
        totalIgst += overhead.taxRate ? number(igst) : 0;
        grandTotalValue += grandTotalRow;

    });

    rows.push({
        total: true,
        id: '',
        particular: 'TOTAL',
        hsnCode: '',
        qty: '',
        unit: '',
        rate: '',
        exRate: '',
        totalAmount: totalAmountValue.toFixed(2),
        taxableValue: taxableAmountValue.toFixed(2),
        taxRate: '',
        sgst: totalSgst.toFixed(2),
        cgst: totalCgst.toFixed(2),
        igst: totalIgst.toFixed(2),
        grandTotalRow: grandTotalValue.toFixed(2),
    });

    const roundOffAmount = grandTotalValue - Math.round(grandTotalValue);
    const totalValueAfterRoundOff = Math.round(grandTotalValue);
    let grossTotal = totalValueAfterRoundOff;
    console.log("🚀 ~ InvoiceView ~ grossTotal:", invoiceDetails.lessAdvance)

    if (invoiceDetails.lessAdvance !== '') {
        grossTotal -= parseFloat(invoiceDetails.lessAdvance);
    }

    console.log("🚀 ~ InvoiceView ~ grossTotal:", grossTotal)

    let consignee;
    let consigneeAddress;
    let shipper;
    let shipperAddress;

    console.log("🚀 ~ CustomInvoiceView ~ invoiceData:", invoiceData)
    if (invoiceData?.customInvoice) {
        consignee = invoiceData.consigneeName;
        consigneeAddress = invoiceData.consigneeAddress;
        shipper = invoiceData.shipperName;
        shipperAddress = invoiceData.shipperAddress;
    };

    if (invoiceData && invoiceData.shipmentType) {
        if (invoiceData.shipmentType === 'IMPORT') {
            consignee = invoiceData.importerName;
            consigneeAddress = invoiceData.importerAddress;
            shipper = invoiceData.supplierName;
            shipperAddress = invoiceData.supplierAddress;
        } else if (invoiceData.shipmentType === 'EXPORT') {
            consignee = invoiceData.consigneeName;
            consigneeAddress = invoiceData.consigneeAddress;
            shipper = invoiceData.exporterName;
            shipperAddress = invoiceData.exporterAddress;
        }
    } else {
        consignee = invoiceData.consigneeName;
        consigneeAddress = invoiceData.consigneeAddress;
        shipper = invoiceData.shipperName;
        shipperAddress = invoiceData.shipperAddress;
    }


    console.log({ consignee })
    console.log({ shipper })

    const handleSaveInvoice = async () => {

        setIsLoading(true);

        // Create a new temporary object for the payload
        const temp = { ...invoiceData };

        // Delete customInvoice from the temporary object
        if (temp.customInvoice) {
            delete temp.customInvoice;
        }


        const payload = {
            invoiceData: temp,
            invoiceDetails,
            grossTotal,
            gstAmount: taxableAmountValue.toFixed(2),
            customInvoice: true
        };

        try {
            const response = await axios.post(endpoints.invoice.sales.add, payload);
            if (response.data.status) {
                enqueueSnackbar('Invoice saved successfully!', { variant: 'success' });
                setIsLoading(false);
                navigate(paths.dashboard.salesInvoice);
            }
        } catch (error) {
            enqueueSnackbar(error.error || 'Something went wrong!', { variant: 'error' });
            setIsLoading(false);
        }
    };


    return (
        <Container maxWidth={settings.themeStretch ? false : 'xl'}>
            <Typography variant="h4"> INVOICE VIEW </Typography>

            {/* ADD LOADER */}
            {isLoading ? (
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100px' }}>
                    <CircularProgress />
                </div>
            ) : (
                <div>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap:'2' }}>
                        {/* ADD BUTTON SAVE AND DOWNLOAD  */}
                          <Button variant='contained' color='primary' style={{marginRight: '10px'}} onClick={() => {
                            if (invoiceData?.customInvoice) {
                                console.log("invoiceData=>" , invoiceData)
                                handleExportToPDF('quotation');
                                // handleSaveInvoice();
                            } else {
                                handleExportToPDF('quotation');
                                // navigate('/dashboard/sales/invoice/list');
                            }
                        }}>{invoiceData?.customInvoice ? 'DOWNLOAD' : 'DOWNLOAD'}</Button>
                        <Button variant='contained' color='primary' onClick={() => {
                            if (invoiceData?.customInvoice) {
                                console.log("invoiceData=>" , invoiceData)
                                // handleExportToPDF('quotation');
                                handleSaveInvoice();
                            } else {
                                // handleExportToPDF('quotation');
                                navigate('/dashboard/sales/invoice/list');
                            }
                        }}>{invoiceData?.customInvoice ? 'SAVE' : 'SAVE'}</Button>
                    </div>

                    {
                        invoiceData?.customInvoice ?
                            <div style={{ padding: '10px' }}>
                                <Grid container spacing={2}>
                                    <Grid item xs={6}>
                                        <TextField

                                            fullWidth
                                            label="LESS ADVANCE AMOUNT"
                                            value={invoiceDetails.lessAmount}
                                            onChange={(event) => setInvoiceDetails((prev) => ({ ...prev, lessAdvance: event.target.value }))}
                                        />
                                    </Grid>
                                </Grid>
                            </div>

                            :
                            <Button variant='contained' color='primary' onClick={() => {
                                navigate(-1);
                            }}>GO BACK</Button>
                    }

                    <div id='quotation' style={{ padding: '30px', width: '1000px' ,color:'black' }}>
                        <Grid container sx={{ border: "1px solid black", padding: '10px' }} >

                            {/* <Grid item xs={12} display='flex' flexDirection='row' alignContent='center' justifyContent='center' sx={{ border: '1px solid black', mt: 1 }} >
                                <div style={{ width: '20%', padding: '15px', display: 'flex'}}>
                                    <img style={{maxHeight:'fit-content'}}
                                        src={logo}
                                        alt="Logo"
                                    />
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'center', flexDirection: 'column', alignContent: 'center', width: '85%', textAlign: 'center' }}>
                                    <Typography variant="h5" gutterBottom>{address.title}</Typography>
                                    <Typography variant="caption"  >{address.line1}</Typography>
                                    <Typography variant="caption"  >{address.line2}</Typography>
                                    <Typography variant="caption"  >{address.line3}</Typography>
                                </div>

                            </Grid> */}
                            <Grid
                              item
                              xs={12}
                              display="flex"
                              flexDirection="row"
                              alignContent="center"
                              justifyContent="center"
                              sx={{ border: '1px solid black', mt: 1 }}
                            >
                              {/* Logo — left if Logistics, right if Cargo */}
                              {invoiceDetails.gstNumber === '27ABRFM5746K1ZH' && (
                                <div style={{ width: '20%', padding: '15px', display: 'flex' }}>
                                  <img style={{maxHeight:'fit-content'}}
                                        src={logo}
                                        alt="Logo"
                                    />
                                </div>
                              )}
                            
                              {/* Address section */}
                              <div
                                style={{
                                  display: 'flex',
                                  justifyContent: 'center',
                                  flexDirection: 'column',
                                  alignContent: 'center',
                                  width: '85%',
                                  textAlign: 'center',
                                }}
                              >
                                <Typography variant="h5" gutterBottom>
                                  {address.title}
                                </Typography>
                                <Typography variant="caption">{address.line1}</Typography>
                                <Typography variant="caption">{address.line2}</Typography>
                                <Typography variant="caption">{address.line3}</Typography>
                              </div>
                            
                              {/* Logo on the right if Cargo */}
                              {invoiceDetails.gstNumber === '27AFBPV5577K1ZQ' && (
                                <div style={{ width: '20%', padding: '15px', display: 'flex' }}>
                                  <img style={{maxHeight:'fit-content'}}
                                        src={logo}
                                        alt="Logo"
                                    />
                                </div>
                              )}
                            </Grid>


                            {/* <Grid item xs={12} container sx={{ P: 0.5, mt: 1, border: '1px solid black' }}>
                                <Grid item xs={5} display='flex' justifyContent='flex-start' flexDirection='column' sx={{ borderRight: '1px solid black' }}>
                                    <Typography variant='caption' sx={{ ml: 1, fontWeight: 600 }}>BILL TO PARTY</Typography>
                                    <Typography variant='caption' sx={{ ml: 1, fontWeight: 600 }}>CONSIGNEE :</Typography>
                                    <Typography variant='caption' sx={{ ml: 1, fontWeight: 600 }}>{consignee?.toUpperCase()}</Typography>
                                    <Typography variant='caption' sx={{ ml: 1, }}>{consigneeAddress?.toUpperCase()} </Typography>
                                </Grid>
                                <Grid item xs={4} display='flex' justifyContent='flex-start' flexDirection='column' sx={{ borderRight: '1px solid black' }}>
                                    <Typography variant='caption' sx={{ ml: 1, fontWeight: 600 }}>SHIPPER : </Typography>
                                    <Typography variant='caption' sx={{ ml: 1, fontWeight: 600 }} >{shipper?.toUpperCase()} </Typography>
                                    <Typography variant='caption' sx={{ ml: 1 }} >{shipperAddress?.toUpperCase()} </Typography>
                                </Grid>
                                <Grid item xs={3} display='flex' justifyContent='flex-start' flexDirection='column' gap='20px'>
                                    <Typography variant='caption' sx={{ ml: 1, fontWeight: 600 }}>BILL NO. : {invoiceDetails.invoiceNumber} </Typography>
                                    <Typography variant='caption' sx={{ ml: 1, fontWeight: 600 }}>{`BILL DATE : ${dayjs(invoiceDetails.invoiceDate).format('DD/MM/YYYY')}`} </Typography>
                                </Grid>
                            </Grid> */}

                            <Grid item xs={12} container sx={{ p: 0.5, mt: 1, border: '1px solid black' }}>
                            
                            {/* First Grid: BILL TO PARTY */}
                            <Grid item xs={4} display='flex' justifyContent='flex-start' flexDirection='column' sx={{ borderRight: '1px solid black' }}>
                                <Typography variant='caption' sx={{ ml: 1, fontWeight: 600 }}>BILL TO PARTY: </Typography>
                                <Typography variant='caption' sx={{ ml: 1, fontWeight: 600 }}>Name : {invoiceData.btpName}</Typography>
                                <Typography variant='caption' sx={{ ml: 1, fontWeight: 600 }}>Address : {invoiceData.btpAddress}</Typography>
                                <Typography variant='caption' sx={{ ml: 1, fontWeight: 600 }}>GST : {invoiceData.btpGST}</Typography>

                            </Grid>
                            
                            {/* Second Grid: CONSIGNEE */}
                            <Grid item xs={4} display='flex' justifyContent='flex-start' flexDirection='column' sx={{ borderRight: '1px solid black' }}>
                                <Typography variant='caption' sx={{ ml: 1, fontWeight: 600 }}>CONSIGNEE :</Typography>
                                <Typography variant='caption' sx={{ ml: 1, fontWeight: 600 }}>{consignee?.toUpperCase()}</Typography>
                                <Typography variant='caption' sx={{ ml: 1 }}>{consigneeAddress?.toUpperCase()}</Typography>
                            </Grid>
                            
                            {/* Third Grid: SHIPPER on Top, BILL NO. and BILL DATE on Bottom */}
                            <Grid item xs={4} container direction='column'>
                                {/* Top Half: SHIPPER */}
                                <Grid item display='flex' flexDirection='column' sx={{ borderBottom: '1px solid black' }}>
                                <Typography variant='caption' sx={{ ml: 1, fontWeight: 600 }}>SHIPPER :</Typography>
                                <Typography variant='caption' sx={{ ml: 1, fontWeight: 600 }}>{shipper?.toUpperCase()}</Typography>
                                <Typography variant='caption' sx={{ ml: 1 }}>{shipperAddress?.toUpperCase()}</Typography>
                                </Grid>
                                
                                {/* Bottom Half: BILL NO. and BILL DATE */}
                                <Grid item display='flex' flexDirection='column' sx={{ mt: 1 }}>
                                <Typography variant='caption' sx={{ ml: 1, fontWeight: 600 }}>BILL NO. : {invoiceDetails.invoiceNumber}</Typography>
                                <Typography variant='caption' sx={{ ml: 1, fontWeight: 600 }}>{`BILL DATE : ${dayjs(invoiceDetails.invoiceDate).format('DD/MM/YYYY')}`}</Typography>
                                </Grid>
                            </Grid>

                            </Grid>

                            <Grid item xs={12} sx={{ borderLeft: "1px solid black", borderRight: "1px solid black", display: 'flex', flexDirection: 'row', gap: '10px' }}>
                                <Typography variant='caption' sx={{ ml: 1, fontWeight: 600 }}>GST NUMBER:</Typography>
                                <Typography variant='caption' sx={{ ml: 1 }}> {invoiceData?.quotation?.clientGSTNumber ? invoiceData?.quotation?.clientGSTNumber : 'N/A'} </Typography>
                                <Typography variant='caption' sx={{ ml: 1, fontWeight: 600 }}>STATE CODE : </Typography>
                                <Typography variant='caption' sx={{ ml: 1 }}>{invoiceDetails.stateCode} </Typography>
                            </Grid>

                            <Grid container item xs={12} sx={{ marginBottom: '10px' }}>
                                <Grid item xs={1.5} sx={{ border: '1px solid black', borderRight: 'none' }}>
                                    <Typography gutterBottom variant='caption' sx={{ pl: 1 }}>JOB.NO.</Typography>
                                </Grid>
                                <Grid item xs={2.5} sx={{ border: '1px solid black', borderRight: 'none' }}>
                                    <Typography gutterBottom variant='caption' sx={{ pl: 1 }}>{invoiceData.number}</Typography>
                                </Grid>
                                <Grid item xs={3} sx={{ border: '1px solid black', borderRight: 'none' }}>
                                    <Typography gutterBottom variant='caption' sx={{ pl: 1 }}>{`DATE: ${dayjs(invoiceData?.date).format('DD/MM/YYYY')}`}</Typography>
                                </Grid>
                                <Grid item xs={2} sx={{ border: '1px solid black', borderRight: 'none' }}>
                                    <Typography gutterBottom variant='caption' sx={{ pl: 1 }}>NO OF PKGS.</Typography>
                                </Grid>
                                <Grid item xs={3} sx={{ border: '1px solid black' }}>
                                    <Typography gutterBottom variant='caption' sx={{ pl: 1 }}>{invoiceData?.inquiry?.form?.numberOfPackages ? `${invoiceData.inquiry.form.numberOfPackages} PKG` : 'N/A'}</Typography>
                                </Grid>


                                {/* SECOND ROW */}

                                <Grid item xs={1.5} sx={{ border: '1px solid black', borderTop: 'none', borderRight: 'none' }}>
                                    <Typography gutterBottom variant='caption' sx={{ pl: 1 }}>MBL NO.</Typography>
                                </Grid>
                                <Grid item xs={2.5} sx={{ border: '1px solid black', borderTop: 'none', borderRight: 'none' }}>
                                    <Typography gutterBottom variant='caption' sx={{ pl: 1 }}>{invoiceData.mblNo}</Typography>
                                </Grid>
                                <Grid item xs={3} sx={{ border: '1px solid black', borderTop: 'none', borderRight: 'none' }}>
                                    <Typography gutterBottom variant='caption' sx={{ pl: 1 }}>{`DATE: ${dayjs(invoiceData.mblDate).format('DD/MM/YYYY')}`}</Typography>
                                </Grid>
                                <Grid item xs={2} sx={{ border: '1px solid black', borderTop: 'none', borderRight: 'none' }}>
                                    <Typography gutterBottom variant='caption' sx={{ pl: 1 }}>CH. WT/CBM.</Typography>
                                </Grid>
                                <Grid item xs={3} sx={{ border: '1px solid black', borderTop: 'none' }}>
                                    <Typography gutterBottom variant='caption' sx={{ pl: 1 }}>{invoiceData.quotation.cbm ? invoiceData.quotation.cbm : 'N/A'}</Typography>
                                </Grid>


                                {/* THIRD ROW */}
                                <Grid item xs={1.5} sx={{ border: '1px solid black', borderTop: 'none', borderRight: 'none' }}>
                                    <Typography gutterBottom variant='caption' sx={{ pl: 1 }}>HBL NO.</Typography>
                                </Grid>
                                <Grid item xs={2.5} sx={{ border: '1px solid black', borderTop: 'none', borderRight: 'none' }}>
                                    <Typography gutterBottom variant='caption' sx={{ pl: 1 }}>{invoiceData.hblNo}</Typography>
                                </Grid>
                                <Grid item xs={3} sx={{ border: '1px solid black', borderTop: 'none', borderRight: 'none' }}>
                                    <Typography gutterBottom variant='caption' sx={{ pl: 1 }}>{`DATE: ${dayjs(invoiceData.hblDate).format('DD/MM/YYYY')}`}</Typography>
                                </Grid>
                                <Grid item xs={2} sx={{ border: '1px solid black', borderTop: 'none', borderRight: 'none' }}>
                                    <Typography gutterBottom variant='caption' sx={{ pl: 1 }}>COMMODITY.</Typography>
                                </Grid>
                                <Grid item xs={3} sx={{ border: '1px solid black', borderTop: 'none' }}>
                                    <Typography gutterBottom variant='caption' sx={{ pl: 1 }}>{invoiceData?.inquiry?.form?.commodity?.toUpperCase()}</Typography>
                                </Grid>

                                {/* FOURTH ROW */}
                                <Grid item xs={1.5} sx={{ border: '1px solid black', borderTop: 'none', borderRight: 'none' }}>
                                    <Typography gutterBottom variant='caption' sx={{ pl: 1 }}>SUP. INV. NO.</Typography>
                                </Grid>
                                <Grid item xs={2.5} sx={{ border: '1px solid black', borderTop: 'none', borderRight: 'none' }}>
                                    <Typography gutterBottom variant='caption' sx={{ pl: 1 }}>{invoiceData.splrNo}</Typography>
                                </Grid>
                                <Grid item xs={3} sx={{ border: '1px solid black', borderTop: 'none', borderRight: 'none' }}>
                                    <Typography gutterBottom variant='caption' sx={{ pl: 1 }}>{`DATE: ${dayjs(invoiceData.splrDate).format('DD/MM/YYYY')}`}</Typography>
                                </Grid>
                                <Grid item xs={2} sx={{ border: '1px solid black', borderTop: 'none', borderRight: 'none' }}>
                                    <Typography gutterBottom variant='caption' sx={{ pl: 1 }}>ORIGIN/POL</Typography>
                                </Grid>
                                <Grid item xs={3} sx={{ border: '1px solid black', borderTop: 'none' }}>
                                    <Typography gutterBottom variant='caption' sx={{ pl: 1 }}>{invoiceData.inquiry.form.portOfLoading.toUpperCase()}</Typography>
                                </Grid>

                                {/* FIFTH ROW */}
                                <Grid item xs={1.5} sx={{ border: '1px solid black', borderTop: 'none', borderRight: 'none' }}>
                                    <Typography gutterBottom variant='caption' sx={{ pl: 1 }}>BE NO.</Typography>
                                </Grid>
                                <Grid item xs={2.5} sx={{ border: '1px solid black', borderTop: 'none', borderRight: 'none' }}>
                                    <Typography gutterBottom variant='caption' sx={{ pl: 1 }}>{invoiceData.billOfEntryNo}</Typography>
                                </Grid>
                                <Grid item xs={3} sx={{ border: '1px solid black', borderTop: 'none', borderRight: 'none' }}>
                                    <Typography gutterBottom variant='caption' sx={{ pl: 1 }}>{`DATE: ${dayjs(invoiceData.billOfEntryDate).format('DD/MM/YYYY')}`}</Typography>
                                </Grid>
                                <Grid item xs={2} sx={{ border: '1px solid black', borderTop: 'none', borderRight: 'none' }}>
                                    <Typography gutterBottom variant='caption' sx={{ pl: 1 }}>DESTINATION/POD</Typography>
                                </Grid>
                                <Grid item xs={3} sx={{ border: '1px solid black', borderTop: 'none' }}>
                                    <Typography gutterBottom variant='caption' sx={{ pl: 1 }}>{invoiceData.inquiry.form.portOfDischarge.toUpperCase()}</Typography>
                                </Grid>
                            </Grid>


                            <Grid item xs={12} sx={{ border: '1px solid black' }}>
                                <Table size="small" sx={{ tableLayout: 'fixed', width: '100%' }}>
                                    <TableHead>
                                        <TableRow sx={{ borderBottom: '1px solid black', textAlign: 'center' }}>
                                            <TableCell sx={{ borderRight: '1px solid black', width: '8px', ...font }}>SR</TableCell>
                                            <TableCell sx={{ ...paddingbottom, width: '230px', ...font, borderRight: '1px solid black', }}>PARTICULARS</TableCell>
                                            <TableCell sx={{ ...paddingbottom, width:'60px',...font, borderRight: '1px solid black', }}>HSN CODE</TableCell>
                                            <TableCell sx={{ ...paddingbottom, width: '50px', ...font, borderRight: '1px solid black', }}>QTY</TableCell>
                                            <TableCell sx={{ ...paddingbottom, width: '50px', ...font, borderRight: '1px solid black', }}>UNIT</TableCell>
                                            <TableCell sx={{ ...paddingbottom, width:'70px',...font, borderRight: '1px solid black', }}>RATE</TableCell>
                                            <TableCell sx={{ ...paddingbottom, width:'50px',...font, borderRight: '1px solid black', }}>EX. RATE</TableCell>
                                            <TableCell sx={{ ...paddingbottom, ...font, borderRight: '1px solid black', }}>TOTAL AMOUNT</TableCell>
                                            <TableCell sx={{ ...paddingbottom, ...font, borderRight: '1px solid black', }}>TAXABLE VALUE</TableCell>
                                            <TableCell sx={{ ...paddingbottom, width:'50px',...font, borderRight: '1px solid black', }}>TAX RATE</TableCell>
                                            {
                                                otherStateCode ?
                                                    <TableCell sx={{ ...paddingbottom, width:'70px',...font, borderRight: '1px solid black', }}>IGST</TableCell>
                                                    :
                                                    <>
                                                        <TableCell sx={{ ...paddingbottom, ...font, borderRight: '1px solid black', }}>CGST (RS)</TableCell>
                                                        <TableCell sx={{ ...paddingbottom, ...font, borderRight: '1px solid black', }}>SGST(RS)</TableCell>
                                                    </>
                                            }
                                            <TableCell sx={{ ...paddingbottom, ...font }}>GRAND TOTAL AMOUNT (RS)</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {rows.map((row, index) => (
                                            <TableRow key={index} sx={{ borderTop: row.total ? '1px solid black' : 'none' }}>
                                                <TableCell sx={{ ...paddingbottom, ...fontB, borderRight: '1px solid black' }}>{row.id}</TableCell>
                                                <TableCell sx={{ ...paddingbottom, ...fontB, borderRight: '1px solid black' }}>{row.particular}</TableCell>
                                                <TableCell sx={{ ...paddingbottom, ...fontB, borderRight: '1px solid black' }}>{row.hsnCode}</TableCell>
                                                <TableCell sx={{ ...paddingbottom, ...fontB, borderRight: '1px solid black' }}>{row.qty}</TableCell>
                                                <TableCell sx={{ ...paddingbottom, ...fontB, borderRight: '1px solid black' }}>{row.unit}</TableCell>
                                                <TableCell sx={{ ...paddingbottom, ...fontB, borderRight: '1px solid black' }}>{row.rate}</TableCell>
                                                <TableCell sx={{ ...paddingbottom, ...fontB, borderRight: '1px solid black' }} >{row.exRate}</TableCell>
                                                <TableCell sx={{ ...paddingbottom, ...fontB, borderRight: '1px solid black', fontWeight: row.total ? 'bold' : 'none' }}>{row.totalAmount}</TableCell>
                                                <TableCell sx={{ ...paddingbottom, ...fontB, borderRight: '1px solid black', fontWeight: row.total ? 'bold' : 'none' }} >{row.taxableValue}</TableCell>
                                                <TableCell sx={{ ...paddingbottom, ...fontB, borderRight: '1px solid black' }} >{row.taxRate}</TableCell>
                                                {
                                                    otherStateCode ?
                                                        <TableCell sx={{ ...paddingbottom, ...fontB, borderRight: '1px solid black', fontWeight: row.total ? 'bold' : 'none' }} >{row.igst}</TableCell>
                                                        :
                                                        <>

                                                            <TableCell sx={{ ...paddingbottom, ...fontB, borderRight: '1px solid black', fontWeight: row.total ? 'bold' : 'none' }} >{row.cgst}</TableCell>
                                                            <TableCell sx={{ ...paddingbottom, ...fontB, borderRight: '1px solid black', fontWeight: row.total ? 'bold' : 'none' }} >{row.sgst}</TableCell>
                                                        </>
                                                }
                                                <TableCell sx={{ ...paddingbottom, ...fontB, fontWeight: row.total ? 'bold' : 'none' }}>{row.grandTotalRow}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </Grid>


                            <Grid item xs={8} display='flex' flexDirection='row'>
                                <div style={{ border: '1px solid black', borderTop: 'none', padding: '10px', width: '100%' }}>
                                    <div>
                                        <Typography variant='caption' sx={{ fontWeight: 600 }}>PAN:</Typography>
                                        <Typography variant='caption' sx={{ marginLeft: '5px' }}>ABRFM5746K</Typography>
                                    </div>
                                    <div>
                                        <Typography variant='caption' sx={{ fontWeight: 600 }}>BENEFICIARY NAME :</Typography>
                                        <Typography variant='caption' sx={{ marginLeft: '5px' }}>MERIDIAN CARGO SERVICES</Typography>
                                    </div>
                                    <div>
                                        <Typography variant='caption' sx={{ fontWeight: 600 }}>CURRENT ACCOUNT NO.:</Typography>
                                        <Typography variant='caption' sx={{ marginLeft: '5px' }}>003905029166</Typography>
                                    </div>
                                    <div>
                                        <Typography variant='caption' sx={{ fontWeight: 600 }}>IFSC:</Typography>
                                        <Typography variant='caption' sx={{ marginLeft: '5px' }}>ICIC0000039</Typography>
                                    </div>
                                    <div>
                                        <Typography variant='caption' sx={{ fontWeight: 600 }}>BANK &BRANCH:</Typography>
                                        <Typography variant='caption' sx={{ marginLeft: '5px' }}>ICICI BANK SHIVAJI NAGAR</Typography>
                                    </div>
                                </div>
                            </Grid>
                            <Grid item xs={4} container>
                                <Grid item xs={6} sx={{ borderRight: '1px solid black', borderBottom: '1px solid black' }}>
                                    <Typography gutterBottom variant='caption' sx={{ pl: 1 }}>ROUND OFF</Typography>
                                </Grid>
                                <Grid item xs={6} sx={{ borderBottom: '1px solid black', borderRight: '1px solid black', }}>
                                    <Typography gutterBottom variant='caption' sx={{ pl: 1, fontWeight: 'bold' }}>{Math.abs(roundOffAmount.toFixed(2))}</Typography>
                                </Grid>

                                <Grid item xs={6} sx={{ borderRight: '1px solid black', borderBottom: '1px solid black' }}>
                                    <Typography gutterBottom variant='caption' sx={{ pl: 1 }}>TOTAL AMOUNT</Typography>
                                </Grid>
                                <Grid item xs={6} sx={{ borderBottom: '1px solid black', borderRight: '1px solid black', }}>
                                    <Typography gutterBottom variant='caption' sx={{ pl: 1, fontWeight: 'bold' }}>{totalValueAfterRoundOff.toFixed(2)}</Typography>
                                </Grid>

                                <Grid item xs={6} sx={{ borderRight: '1px solid black', borderBottom: '1px solid black' }}>
                                    <Typography gutterBottom variant='caption' sx={{ pl: 1 }}>LESS ADVANCE</Typography>
                                </Grid>
                                <Grid item xs={6} sx={{ borderBottom: '1px solid black', borderRight: '1px solid black', }}>
                                    <Typography gutterBottom variant='caption' sx={{ pl: 1, fontWeight: 'bold' }}>{invoiceDetails.lessAdvance ? number(invoiceDetails.lessAdvance).toFixed(2) : '-'}</Typography>
                                </Grid>
                            </Grid>

                            <Grid item xs={8} sx={{ pl: 1, borderLeft: '1px solid black', borderRight: '1px solid black', borderBottom: '1px solid black' }} display='flex' flexDirection='row' gap='5px' >
                                <Typography variant='caption' sx={{ fontWeight: 'bold' }}>AMOUNT IN WORDS :</Typography>
                                <Typography variant='caption'>{toWords.convert(grossTotal, { currency: true })}</Typography>
                            </Grid>
                            <Grid item xs={2} sx={{ pl: 1, borderRight: '1px solid black', borderBottom: '1px solid black' }}>
                                <Typography variant='caption' sx={{ fontWeight: 'bold' }}>GROSS TOTAL </Typography>
                            </Grid>
                            <Grid item xs={2} sx={{ pl: 1, borderRight: '1px solid black', borderBottom: '1px solid black' }}>
                                <Typography variant='caption' sx={{ fontWeight: 'bold' }}> {grossTotal.toFixed(2)}</Typography>
                            </Grid>

                            {/* FOOTER */}
                            <Grid item xs={12}>
                                <Typography variant='caption' sx={{ fontStyle: 'italic' }}>
                                    E. & O.E.
                                </Typography>
                            </Grid>

                            <Grid item container xs={12} sx={{ borderBottom: '2px solid black', pb: 1 }}>
                                <Grid item xs={8} display='flex' flexDirection='column'>

                                    <Typography variant='caption' sx={{ fontWeight: 'bold', textDecoration: 'underline' }}>
                                        TERMS OF PAYMENT:
                                    </Typography>
                                    <Typography variant='caption' sx={{ mb: 1 }}>
                                        All Cheques & Demand Draft should be in favor of MERIDIAN CARGO SERVICES
                                    </Typography>
                                    <Typography variant='caption'>
                                        Payable at Pune
                                    </Typography>

                                </Grid>
                                <Grid item xs={4} sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'flex-end' }}>
                                    <Typography variant='caption' sx={{ fontWeight: 'bold' }}>
                                        For MERIDIAN CARGO SERVICES
                                    </Typography>
                                    <Box
                                        component="img"
                                        sx={{
                                            height: 50,
                                            width: 100,
                                            display: 'block',
                                            mt: 1,
                                        }}
                                        alt="Signature"
                                        src="https://img.freepi.com/free-photo/abstract-autumn-beauty-multi-colored-leaf-vein-pattern-generated-by-ai_188544-9871.jpg?w=1060&t=st=1718876871~exp=1718877471~hmac=b3321179ac8a9bbc44e28330a7093885c38a9082f4e13e48ff31a7c337e0ab7"  // Replace with the actual path to the signature image
                                    />
                                    <Typography variant='caption'>
                                        Authorized Signatory
                                    </Typography>
                                </Grid>
                            </Grid>

                            <Grid item xs={12}>
                                <Typography variant='caption' sx={{ fontWeight: 'bold', pt: 1 }}>
                                    NO DEDUCTIONS WILL BE ENTERTAINED UNLESS NOTIFIED IN WRITING WITHIN 10 DAYS FROM THE DATE OF RECEIPT OF THIS BILL.
                                </Typography>
                                <Typography variant='body2'>
                                    All disputes Subject to Pune Jurisdiction
                                </Typography>
                            </Grid>

                            <Grid item xs={8}>{" "}</Grid> {/* Empty space to align the signature on the right */}

                        </Grid >
                    </div >
                </div >

            )
            }

        </Container >
    );
}
