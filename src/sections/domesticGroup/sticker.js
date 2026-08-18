import { Button, Divider, Typography } from '@mui/material';
import React from 'react';
import PropTypes from 'prop-types';
import MeridianLogo from 'src/assets/images/meridianlogo.jpg'
import Barcode from 'react-barcode';
import html2canvas from 'html2canvas';
import JsPDF from 'jspdf';

function StickerComponent({ jobcard, setViewModal, navigate, editJC, setStartIndex, setEndIndex, totalPackages, startIndex }) {
    const renderStickers = () => {
        const stickers = [];
        const stickerStyle = {
            fontFamily: 'Century Gothic'
        };

        // console.log({ startIndex })
        // console.log({ totalPackages });
        // console.log({ noOfPackages: jobcard.noOfPackages });

        for (let i = 1; i <= jobcard.noOfPackages; i += 1) {
            // const packageNumber = jobcard.noOfPackages > 1 ? `${i}/${jobcard.noOfPackages}` : '1/1';
            const packageNumber = parseInt(totalPackages, 10) === 1 ? `1/1` : `${i + startIndex}/${totalPackages}`;

            stickers.push(
                <div style={{ border: '1px solid black', marginTop: '10px', marginBottom: '50px' }} key={i}>

                    <div style={{ display: 'flex', flexDirection: 'row' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', width: '50%' }}>
                            <img src={MeridianLogo} alt='meridian.jpg' style={{ width: '80%', height: '80%' }} />
                        </div>
                        <Divider sx={{ border: '1px solid black' }} />
                        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', width: '50%' }}>
                            <Typography sx={stickerStyle} variant='subtitle2'>ORDER ID</Typography>
                            <Typography sx={stickerStyle} variant='body2'>{jobcard.supplierInvoiceNumber}</Typography>
                        </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'row', borderTop: '1px solid black' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', width: '50%' }}>
                            <Typography sx={stickerStyle} variant='subtitle2'>MASTER DOCKET NUMBER</Typography>
                            <Typography sx={stickerStyle} variant='body2'>{jobcard.masterDocketNumber}</Typography>
                        </div>
                        <Divider sx={{ border: '1px solid black' }} />
                        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', width: '50%' }}>
                            <Typography sx={stickerStyle} variant='subtitle2'>HOUSE DOCKET NUMBERS  </Typography>
                            <Typography sx={stickerStyle} variant='body2'>{jobcard.houseDocketNumbers[i - 1]}</Typography>
                        </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'row', borderTop: '1px solid black' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', width: '75%' }}>
                            <Barcode value={jobcard.masterDocketNumber} height={60} />
                        </div>
                        <Divider sx={{ border: '1px solid black' }} />
                        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', width: '25%' }}>
                            <Typography sx={stickerStyle} variant='subtitle2'>NO. OF PACKAGES  </Typography>
                            <Typography sx={stickerStyle} variant='body2'>{packageNumber}</Typography>
                        </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'row', borderTop: '1px solid black' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', width: '75%' }}>
                            <Typography sx={stickerStyle} variant='subtitle2'>SHIPPING ADDRESS</Typography>
                            <Typography sx={{ ...stickerStyle, padding: '10px' }} variant='body2'>{`${jobcard.consignee.name}, ${jobcard.consignee.address} - ${jobcard.consignee.pincode}, ${jobcard.consignee.contactPersonName}, +91${jobcard.consignee.contactPersonMobileNumber}`}</Typography>
                        </div>
                        <Divider sx={{ border: '1px solid black' }} />
                        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', width: '25%' }}>
                            <Typography sx={stickerStyle} variant='subtitle2'>COMMODITY  </Typography>
                            <Typography sx={stickerStyle} variant='body2'>{jobcard.commodity}</Typography>
                        </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', borderTop: '1px solid black', padding: '20px' }}>
                        <Typography sx={stickerStyle} variant='subtitle2'>IF NOT DELIVERED RETURN ADDRESS</Typography>
                        <Typography sx={stickerStyle} variant='body2'>{jobcard.returnWarehouseAddress}</Typography>
                    </div>
                </div>
            );
        }
        return stickers;
    };

    // const handleExportToPDF = async () => {
    //     try {
    //         const quotationElement = document.getElementById('stickers'); // Get the quotation div element

    //         // Use html2canvas to capture the content of the div
    //         const canvas = await html2canvas(quotationElement, { scrollY: -window.scrollY });
    //         console.log("🚀 ~ handleExportToPDF ~ canvas:", canvas)

    //         // Initialize jsPDF with A4 size
    //         const pdf = new JsPDF('p', 'mm', 'a4');

    //         // Calculate the height of the content on A4 size page
    //         const contentHeight = canvas.height * 210 / canvas.width; // A4 width is 210mm
    //         console.log("🚀 ~ handleExportToPDF ~ contentHeight:", contentHeight)

    //         // Define page height and width
    //         const pageHeight = pdf.internal.pageSize.getHeight();
    //         console.log("🚀 ~ handleExportToPDF ~ pageHeight:", pageHeight)
    //         const pageWidth = pdf.internal.pageSize.getWidth();
    //         console.log("🚀 ~ handleExportToPDF ~ pageWidth:", pageWidth)

    //         let position = 0;

    //         while (position < canvas.height) {
    //             // Add the captured content to the PDF
    //             pdf.addImage(canvas, 'PNG', 0, position, pageWidth, pageHeight);

    //             position += pageHeight;

    //             // Check if another page is required
    //             if (position < canvas.height) {
    //                 pdf.addPage();
    //             }
    //         }

    //         // Add the captured content to the PDF
    //         // pdf.addImage(canvas, 'PNG', 0, 0, 210, contentHeight);

    //         // Download the PDF
    //         pdf.save('jobcardStickers.pdf');
    //     } catch (error) {
    //         console.error('Error exporting to PDF:', error);
    //     }
    // };

    // const handleExportToPDF = async () => {
    //     try {
    //         const quotationElement = document.getElementById('stickers'); // Get the quotation div element

    //         // Use html2canvas to capture the content of the div
    //         const canvas = await html2canvas(quotationElement, { scrollY: -window.scrollY });

    //         // Initialize jsPDF with A4 size
    //         const pdf = new JsPDF('p', 'mm', 'a4');

    //       

    //         // Calculate the number of stickers per row and per column
    //         const stickersPerRow = Math.floor(pdf.internal.pageSize.getWidth() / stickerWidth);
    //         const stickersPerColumn = Math.floor(pdf.internal.pageSize.getHeight() / stickerHeight);

    //         let positionX = 0;
    //         let positionY = 0;
    //         let stickerIndex = 0;

    //         // Loop through each sticker in the canvas
    //         for (let y = 0; y < stickersPerColumn; y+=1) {
    //             for (let x = 0; x < stickersPerRow; x+=1) {
    //                 // Add the sticker image to the PDF
    //                 pdf.addImage(canvas, 'PNG', positionX, positionY, stickerWidth, stickerHeight);

    //                 // Move to the next sticker position
    //                 positionX += stickerWidth;

    //                 // Increment sticker index
    //                 stickerIndex+=1;

    //                 // Check if we need to move to the next row
    //                 if (stickerIndex % stickersPerRow === 0) {
    //                     positionX = 0;
    //                     positionY += stickerHeight;

    //                     // Check if we need to add a new page
    //                     if (stickerIndex < canvas.length) {
    //                         pdf.addPage();
    //                     }
    //                 }
    //             }
    //         }

    //         // Download the PDF
    //         pdf.save('jobcardStickers.pdf');
    //     } catch (error) {
    //         console.error('Error exporting to PDF:', error);
    //     }
    // };

    const handleExportToPDF = async () => {
        try {
            const quotationElement = document.getElementById('stickers'); // Get the quotation div element

            // Use html2canvas to capture the content of the div
            const canvas = await html2canvas(quotationElement, { scrollY: -window.scrollY });

            // Initialize jsPDF with A4 size
            const pdf = new JsPDF('p', 'mm', 'a4');

            // Calculate the height of the content on A4 size page
            const contentHeight = canvas.height * 210 / canvas.width; // A4 width is 210mm

            // Add the captured content to the PDF
            pdf.addImage(canvas, 'PNG', 0, 0, 210, contentHeight);

            // Download the PDF
            pdf.save('docket_sticker.pdf');
        } catch (error) {
            console.error('Error exporting to PDF:', error);
        }
    };


    return (
        <>
            <div id='stickers' style={{ padding: '20px' }}>
                {renderStickers()}
            </div>
            <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-end', gap: '20px', padding: '20px' }}>
                <Button variant='contained' color='primary' onClick={() => {
                    setViewModal(false);
                    navigate(-1);
                }}>{editJC ? 'UPDATE' : 'SAVE'} </Button>
                <Button variant='contained' color='primary' onClick={handleExportToPDF}>EXPORT </Button>
                <Button variant='contained' color='error' onClick={
                    () => {
                        setViewModal(false);
                        setStartIndex(0);
                        setEndIndex(2);
                    }
                }>CLOSE</Button>
            </div>
        </>
    );
};

StickerComponent.propTypes = {
    jobcard: PropTypes.object.isRequired,
    setViewModal: PropTypes.func.isRequired,
    navigate: PropTypes.func.isRequired,
    editJC: PropTypes.bool,
    setEndIndex: PropTypes.func,
    totalPackages: PropTypes.number,
    setStartIndex: PropTypes.func,
    startIndex: PropTypes.number,
};

export default StickerComponent;
