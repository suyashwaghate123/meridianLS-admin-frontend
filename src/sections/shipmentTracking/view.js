// @mui
import { useState, useEffect, useRef } from 'react';
// components
import { useSettingsContext } from 'src/components/settings';
import { Button, Modal, Grid, MenuItem, Box, Container, Typography, TextField, FormControl, InputLabel, Select, IconButton, Menu } from '@mui/material';
import Iconify from 'src/components/iconify';
import { formatDate } from 'src/utils/common';
import axios, { endpoints } from 'src/utils/axios';
import { enqueueSnackbar } from 'notistack';
import DataTable from 'react-data-table-component';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DateTimePicker } from '@mui/x-date-pickers';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import * as Yup from 'yup';
// ----------------------------------------------------------------------

const statusMap = {
  'PreShipmentDoc': 'PRE SHIPMENT DOC',
  'PickedUp': 'PICKED UP',
  'InTransitOrigin': 'IN TRANSIT TO ORIGIN',
  'ClearanceatOriginPort': 'CLEARANCE AT ORIGIN PORT',
  'InTransitOverseas': 'IN TRANSIT OVERSEAS',
  'ClearanceatDestinationPort': 'CLEARANCE AT DESTINATION PORT',
  'InTransitDestination': 'IN TRANSIT DESTINATION',
  'Delivered': 'DELIVERED',
};

const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: "600px",
  bgcolor: 'background.paper',
  borderRadius: "10px",
  boxShadow: 24,
  height: 'auto',
  p: 2,
};
dayjs.extend(utc);

export default function ShipmentTrackingStatusUpdate() {
  const settings = useSettingsContext();

  const [isLoading, setIsLoading] = useState(false);
  const [data, setData] = useState([]);
  const [updateCurrentStatus, setUpdateCurrentStatus] = useState(false);
  const [podButton, setIsPODButton] = useState(false);
  const [PODFile, setPODFile] = useState();
  const [actionAnchorEl, setActionAnchorEl] = useState(null);
  const [actionRow, setActionRow] = useState(null);
  const schema = Yup.object().shape({
    location: Yup.string().trim().test('notAllDigits', 'Location cannot be all digits', (value) => !/^\d+$/.test(value)).test('noSpecialCharacters', 'Location cannot contain special characters', (value) => /^[a-zA-Z0-9\s]+$/.test(value)).required('Location is required'),
    msg: Yup.string().trim().test('notAllDigits', 'Message cannot be all digits', (value) => !/^\d+$/.test(value)).test('noSpecialCharacters', 'Message cannot contain special characters', (value) => /^[a-zA-Z0-9\s]+$/.test(value)).required('Message is required.'),
    exceptionalMsg: Yup.string().trim().nullable().test('notAllDigits', 'Exceptional msg cannot be all digits', (value) => !/^\d+$/.test(value)).test('noSpecialCharacters', 'Exceptional msg cannot contain special characters', (value) => /^[a-zA-Z0-9\s]+$/.test(value))
  });
  const formatDateUTC = (dateValue) => dayjs(dateValue).format('DD/MM/YYYY');
  const fetchData = async () => {
    try {
      console.log('Fetching data');
      const response = await axios.post(endpoints.shipment.list);
      if (response) {
        console.log({ response });
        setIsLoading(false);
        const mpdifiedData = response.data.data.map((d, index) => ({ ...d, index: index + 1 }));
        setData(mpdifiedData);
      }
    } catch (err) {
      console.log({ err });
      enqueueSnackbar('Failed to fetch shipments!', { variant: 'error' });
      setIsLoading(false);
    }
  };

  useEffect(() => {
    setIsLoading(true);
    fetchData();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);


  const columns = [
    {
      name: '#',
      selector: (row, index) => row.index,
      sortable: true,
      width: '70px',
    },
    {
      name: 'TRACKING NO.',
      selector: (row) => row.trackingNo,
      sortable: true,
      width: '150px'
    },
    {
      name: 'JOBCARD NO.',
      selector: (row) => row.jobcardNo,
      sortable: true,
      width: '150px'
    },
    {
      name: 'CLIENT NAME',
      selector: (row) => row?.clientName.toUpperCase(),
      sortable: true,
      width: '250px',
      allowOverflow: true,
      wrap: true
    },
    {
      name: 'STATUS',
      selector: (row) => statusMap[row.statuses[row.statuses.length - 1].value],
      sortable: true,
      width: '200px',
      allowOverflow: true,
      wrap: true
    },
    {
      name: 'JOBCARD STATUS',
      selector: (row) => row.jobcardStatus,
      sortable: true,
      width: '150px'
    },
    {
      name: 'POD STATUS',
      selector: (row) => row.pod === undefined ? 'NO' : 'YES',
      sortable: true,
      center: true
    },
    {
      name: 'LAST UPDATED ',
      selector: (row) => formatDateUTC(row.updatedAt),
      sortable: true,
    },
    {
      name: 'ACTIONS',
      center: true,
      width: '80px',
      cell: (row) => (
        <IconButton
          size="small"
          onClick={(e) => {
            setActionAnchorEl(e.currentTarget);
            setActionRow(row);
          }}
        >
          <Iconify icon="eva:more-vertical-fill" />
        </IconButton>
      ),
    },
  ];


  const [openModal, setOpenModal] = useState(false);
  const [trackingDetails, setTrackingDetails] = useState({
    id: '',
    value: '',
    location: '',
    dateTime: null,
    msg: '',
    exceptionalMsg: ''
  });

  const [status, setStatus] = useState({
    preShipmentDoc: false,
    pickedUp: false,
    inTransitOrigin: false,
    clearanceAtOriginPort: false,
    inTransitOverseas: false,
    clearanceAtDestinationPort: false,
    inTransitDestination: false,
    delivered: false
  });


  const handleOpenModal = (row) => {
    setOpenModal(true);
    const statusObject = row.statuses[row.statuses.length - 1];
    if (statusObject.value === 'PreShipmentDoc') {
      setStatus((prev) => ({
        ...prev,
        preShipmentDoc: true,
        pickedUp: false,
        inTransitOrigin: true,
        clearanceAtOriginPort: true,
        inTransitOverseas: true,
        clearanceAtDestinationPort: true,
        inTransitDestination: true,
        delivered: true

      }))
    } else if (statusObject.value === 'PickedUp') {
      setStatus((prev) => ({
        ...prev,
        preShipmentDoc: true,
        pickedUp: true,
        inTransitOrigin: false,
        clearanceAtOriginPort: true,
        inTransitOverseas: true,
        clearanceAtDestinationPort: true,
        inTransitDestination: true,
        delivered: true
      }))
    } else if (statusObject.value === 'InTransitOrigin') {
      setStatus((prev) => ({
        ...prev,
        preShipmentDoc: true,
        pickedUp: true,
        inTransitOrigin: true,
        clearanceAtOriginPort: false,
        inTransitOverseas: true,
        clearanceAtDestinationPort: true,
        inTransitDestination: true,
        delivered: true
      }))
    } else if (statusObject.value === 'ClearanceatOriginPort') {
      setStatus((prev) => ({
        ...prev,
        preShipmentDoc: true,
        pickedUp: true,
        inTransitOrigin: true,
        clearanceAtOriginPort: true,
        inTransitOverseas: false,
        clearanceAtDestinationPort: true,
        inTransitDestination: true,
        delivered: true
      }))
    } else if (statusObject.value === 'InTransitOverseas') {
      setStatus((prev) => ({
        ...prev,
        preShipmentDoc: true,
        pickedUp: true,
        inTransitOrigin: true,
        clearanceAtOriginPort: true,
        inTransitOverseas: true,
        clearanceAtDestinationPort: false,
        inTransitDestination: true,
        delivered: true
      }))
    } else if (statusObject.value === 'ClearanceatDestinationPort') {
      setStatus((prev) => ({
        ...prev,
        preShipmentDoc: true,
        pickedUp: true,
        inTransitOrigin: true,
        clearanceAtOriginPort: true,
        inTransitOverseas: true,
        clearanceAtDestinationPort: true,
        inTransitDestination: false,
        delivered: true
      }))
    } else if (statusObject.value === 'InTransitDestination') {
      setStatus((prev) => ({
        ...prev,
        preShipmentDoc: true,
        pickedUp: true,
        inTransitOrigin: true,
        clearanceAtOriginPort: true,
        inTransitOverseas: true,
        clearanceAtDestinationPort: true,
        inTransitDestination: true,
        delivered: false
      }))
    } else if (statusObject.value === 'Delivered') {
      setStatus((prev) => ({
        ...prev,
        preShipmentDoc: true,
        pickedUp: true,
        inTransitOrigin: true,
        clearanceAtOriginPort: true,
        inTransitOverseas: true,
        clearanceAtDestinationPort: true,
        inTransitDestination: true,
        delivered: true
      }))
    }

    setTrackingDetails({
      value: statusObject?.value ? statusObject.value : '',
      location: statusObject?.location ? statusObject.location : '',
      dateTime: statusObject?.dateTime ? dayjs(statusObject.dateTime) : null,
      msg: statusObject?.msg ? statusObject.msg : '',
      exceptionalMsg: statusObject?.exceptionalMsg ? statusObject.exceptionalMsg : '',
      id: row._id
    })

  };

  console.log({ trackingDetails })
  const handleCloseModal = () => {
    setOpenModal(false);
  };

  const handleActionMenuClose = () => {
    setActionAnchorEl(null);
    setActionRow(null);
  };

  const handleUpdateMilestoneClick = () => {
    if (!actionRow) return;
    const row = actionRow;
    handleActionMenuClose();
    setUpdateCurrentStatus(false);
    handleOpenModal(row);
    if (row.statuses[row.statuses.length - 1].value === 'Delivered' && row.pod === undefined) {
      setIsPODButton(true);
    } else {
      setIsPODButton(false);
    }
  };

  const handleUpdateCurrentStatusClick = () => {
    if (!actionRow) return;
    const row = actionRow;
    handleActionMenuClose();
    setUpdateCurrentStatus(true);
    handleOpenModal(row);
    setTrackingDetails((prev) => ({
      ...prev,
      location: '',
      dateTime: null,
      msg: '',
      exceptionalMsg: '',
    }));
  };

  const handleUpdateTrackingDetails = async () => {
    // 
    try {
      const dataToValidate = {
        location: trackingDetails.location,
        msg: trackingDetails.msg,
        exceptionalMsg: trackingDetails.exceptionalMsg.length > 1 ? trackingDetails.exceptionalMsg : null
      }
      await schema.validate(dataToValidate, { abortEarly: false });
      console.log('schema validated')
    } catch (error) {
      console.log("🚀 ~ handleUpdateTrackingDetails ~ error:", error)
      // Handle validation errors
      enqueueSnackbar(error.errors[0], { variant: 'error' });
      return;
    }

    // Show alert box before submitting
    if (window.confirm('Are you sure you want to submit?')) {
      axios.post(endpoints.shipment.update, trackingDetails)
        .then((res) => {
          enqueueSnackbar('Shipment updated successfully!', { variant: 'success' });
          fetchData();
          handleCloseModal();
          setTrackingDetails({
            value: '',
            location: '',
            dateTime: null,
            msg: '',
            exceptionalMsg: '',
            id: ''
          })
        }).catch((err) => {
          enqueueSnackbar(err.error || err.msg, { variant: 'error' });
        })
    };

  };


  const handleUpdateCurrentStatus = async () => {
    try {
      const dataToValidate = {
        location: trackingDetails.location,
        msg: trackingDetails.msg,
        exceptionalMsg: trackingDetails.exceptionalMsg.length > 1 ? trackingDetails.exceptionalMsg : null
      }
      await schema.validate(dataToValidate, { abortEarly: false });
      console.log('schema validated')
    } catch (error) {
      console.log("🚀 ~ handleUpdateTrackingDetails ~ error:", error)
      // Handle validation errors
      enqueueSnackbar(error.errors[0], { variant: 'error' });
      return;
    }

    // Show alert box before submitting
    if (window.confirm('Are you sure you want to submit?')) {
      axios.post(endpoints.shipment.updateCurrentStatus, trackingDetails)
        .then((res) => {
          console.log(res)
          enqueueSnackbar('Current Shipment updated successfully!', { variant: 'success' });
          fetchData();
          handleCloseModal();
          setUpdateCurrentStatus(false);
          setTrackingDetails({
            value: '',
            location: '',
            dateTime: null,
            msg: '',
            exceptionalMsg: '',
            id: ''
          })
        }).catch((err) => {
          enqueueSnackbar(err.error || err.msg, { variant: 'error' });
        })
    }
  };

  const handleFileInputChange = (event) => {
    const selectedFile = event.target.files[0];
    setPODFile(selectedFile);

    // Call api and save to server
    const formData = new FormData();
    formData.append('pod', selectedFile);
    formData.append('id', trackingDetails.id);

    formData.forEach((value, key) => {
      console.log(key, value);
    });

    axios.post(endpoints.shipment.uploadPOD, formData, {
      headers: {
        Authorization: `Bearer ${sessionStorage.getItem('accessToken')}`,
        'content-type': 'multipart/form-data'
      },
    })
      .then((res) => {
        enqueueSnackbar('POD uploaded successfully!', { variant: 'success' });
        fetchData();
        handleCloseModal();
        setTrackingDetails({
          value: '',
          location: '',
          dateTime: null,
          msg: '',
          exceptionalMsg: '',
          id: ''
        });
        setOpenModal(false);
      }).catch((err) => {
        console.log(err)
        enqueueSnackbar(err.error || err.msg, { variant: 'error' });
      })

  };
  return (
    <Container maxWidth={settings.themeStretch ? false : 'xl'}>
      <Typography variant="h4"> SHIPMENT TRACKING LIST </Typography>
      <div style={{ marginTop: "20px" }}>
        <DataTable
          columns={columns}
          data={data}
          pagination
          progressPending={isLoading}
        />
      </div>

      <Menu
        anchorEl={actionAnchorEl}
        open={Boolean(actionAnchorEl)}
        onClose={handleActionMenuClose}
      >
        <MenuItem onClick={handleUpdateMilestoneClick}>UPDATE MILESTONE</MenuItem>
        <MenuItem onClick={handleUpdateCurrentStatusClick}>UPDATE CURRENT STATUS</MenuItem>
      </Menu>

      {/* Make a modal and make  */}
      <Modal open={openModal} >
        <Box sx={style}>

          <Grid container spacing={1} >
            <Grid item xs={12}>
              <Typography variant="h5" gutterBottom>
                {updateCurrentStatus ? 'Update Current Tracking Details' : 'Update Tracking Details'}
              </Typography>
            </Grid>

            {/* Add form fields for tracking details */}
            <Grid item xs={6}>
              <FormControl fullWidth required>
                <InputLabel id="shipment-status-select">Select Status</InputLabel>
                <Select
                  disabled={updateCurrentStatus}
                  labelId="shipment-status-select"
                  id="demo-simple-select"
                  value={trackingDetails.value}
                  label="Select Status"
                  onChange={(e) => {
                    setTrackingDetails((prev) => ({ ...prev, value: e.target.value }))
                  }}
                >
                  <MenuItem disabled={status.preShipmentDoc} value='PreShipmentDoc'>Pre Shipment Doc</MenuItem>
                  <MenuItem disabled={status.pickedUp} value='PickedUp'>Picked Up</MenuItem>
                  <MenuItem disabled={status.inTransitOrigin} value='InTransitOrigin'>In Transit to Origin</MenuItem>
                  <MenuItem disabled={status.clearanceAtOriginPort} value='ClearanceatOriginPort'>Clearance at Origin Port</MenuItem>
                  <MenuItem disabled={status.inTransitOverseas} value='InTransitOverseas'>Overseas Transit</MenuItem>
                  <MenuItem disabled={status.clearanceAtDestinationPort} value='ClearanceatDestinationPort'>Clearance at Destination Port</MenuItem>
                  <MenuItem disabled={status.inTransitDestination} value='InTransitDestination'>In Transit Destination</MenuItem>
                  <MenuItem disabled={status.delivered} value='Delivered'>Delivered</MenuItem>

                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={6}>
              <LocalizationProvider dateAdapter={AdapterDayjs} >
                <DateTimePicker
                  label="Date and Time"
                  value={trackingDetails.dateTime}
                  onChange={(newValue) => {
                    setTrackingDetails((prev) => ({ ...prev, dateTime: newValue }));
                  }}
                  format="DD/MM/YYYY hh:mm A"
                  slotProps={{ textField: { fullWidth: true, required: true } }}
                />
              </LocalizationProvider>
            </Grid>


            <Grid item xs={12}>
              <TextField
                multiline
                rows={3}
                label="Location"
                placeholder='Enter Location'
                value={trackingDetails.location}
                onChange={(e) => setTrackingDetails({ ...trackingDetails, location: e.target.value })}
                fullWidth
                required
              />
            </Grid>

            <Grid item xs={6}>
              <TextField
                multiline
                rows={2}
                label="Message"
                placeholder='Enter Message'
                value={trackingDetails.msg}
                onChange={(e) => setTrackingDetails({ ...trackingDetails, msg: e.target.value })}
                fullWidth
                required
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                multiline
                rows={2}
                label="Exceptional Message"
                placeholder='Enter Exceptional Message'
                value={trackingDetails.exceptionalMsg}
                onChange={(e) => setTrackingDetails({ ...trackingDetails, exceptionalMsg: e.target.value })}
                fullWidth
              />
            </Grid>

            <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <Button onClick={updateCurrentStatus ? handleUpdateCurrentStatus : handleUpdateTrackingDetails}
                disabled={trackingDetails.value === '' ||
                  trackingDetails.dateTime === null ||
                  trackingDetails.location === '' ||
                  trackingDetails.msg === ''
                }
                variant="contained" color="primary">
                {updateCurrentStatus ? 'Update Current Status' : 'Update Status'}
              </Button>
              {
                podButton &&
                <>
                  <Button variant="contained" color="primary" onClick={
                    () => {
                      // Find the file input element by its ID and trigger a click event
                      document.getElementById('fileInput').click();
                    }}>
                    Upload POD
                  </Button>
                  <input
                    id="fileInput"
                    type="file"
                    style={{ display: 'none' }}
                    onChange={handleFileInputChange}
                  />
                </>
              }
              <Button onClick={() => {
                handleCloseModal();
                setTrackingDetails({
                  value: '',
                  location: '',
                  dateTime: null,
                  msg: '',
                  exceptionalMsg: '',
                  id: ''
                });

                if (updateCurrentStatus) {
                  setUpdateCurrentStatus(false);
                };

                setIsPODButton(false); //
              }} variant='contained' color='error' sx={{ mr: 1 }}>
                Cancel
              </Button>
            </Grid>
          </Grid>


        </Box>
      </Modal >

    </Container >
  );
}
