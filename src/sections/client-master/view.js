import React, { useCallback, useEffect, useState } from 'react';
import {
  Box,
  Button,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  Modal,
  TextField,
  Typography,
} from '@mui/material';
import DataTable from 'react-data-table-component';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { LoadingButton } from '@mui/lab';
import { useSettingsContext } from 'src/components/settings';
import { useSnackbar } from 'src/components/snackbar';
import axios, { endpoints } from 'src/utils/axios';
import { useAuthContext } from 'src/auth/hooks';
import dayjs from 'dayjs';

const formatClientDate = (dateValue) => (dateValue ? dayjs(dateValue).format('DD/MM/YYYY') : 'N/A');

const modalStyle = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: '85%',
  maxWidth: 520,
  bgcolor: 'background.paper',
  borderRadius: '10px',
  boxShadow: 24,
  p: 2,
};

const emptyForm = { id: '', name: '' };

function extractListPayload(response) {
  const body = response?.data;
  if (Array.isArray(body)) return body;
  if (Array.isArray(body?.data)) return body.data;
  return [];
}

function createdByLabel(row) {
  const cb = row?.createdBy;
  if (!cb) return 'N/A';
  if (typeof cb === 'object') {
    return cb.name || cb.email || cb._id || 'N/A';
  }
  return String(cb);
}

export default function ClientMasterView() {
  const settings = useSettingsContext();
  const { enqueueSnackbar } = useSnackbar();
  const { user } = useAuthContext();

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [viewOpen, setViewOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [viewRow, setViewRow] = useState(null);
  const [deleteRow, setDeleteRow] = useState(null);
  const [saving, setSaving] = useState(false);

  const currentUserId = user?._id || user?.id;

  const fetchClients = useCallback(async () => {
    try {
      setLoading(true);
      const res = await axios.post(endpoints.client.list);
      const list = extractListPayload(res).map((item, index) => ({
        ...item,
        index: index + 1,
      }));
      setRows(list);
    } catch (err) {
      enqueueSnackbar(err?.msg || err?.error || 'Failed to fetch clients', { variant: 'error' });
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [enqueueSnackbar]);

  useEffect(() => {
    fetchClients();
  }, [fetchClients]);

  const openAdd = () => {
    setEditMode(false);
    setForm(emptyForm);
    setFormOpen(true);
  };

  const openEdit = (row) => {
    setEditMode(true);
    setForm({ id: row._id, name: row.name || '' });
    setFormOpen(true);
  };

  const openView = (row) => {
    setViewRow(row);
    setViewOpen(true);
  };

  const openDelete = (row) => {
    setDeleteRow(row);
    setDeleteOpen(true);
  };

  const handleSave = async () => {
    const name = (form.name || '').trim().toUpperCase();
    if (!name) {
      enqueueSnackbar('Please enter client name', { variant: 'error' });
      return;
    }
    if (!currentUserId) {
      enqueueSnackbar('Unable to read logged-in user', { variant: 'error' });
      return;
    }
    setSaving(true);
    try {
      if (editMode) {
        await axios.post(endpoints.client.update, { id: form.id, name });
        enqueueSnackbar('Client updated', { variant: 'success' });
      } else {
        await axios.post(endpoints.client.add, { name, createdBy: currentUserId });
        enqueueSnackbar('Client added', { variant: 'success' });
      }
      setFormOpen(false);
      setForm(emptyForm);
      await fetchClients();
    } catch (err) {
      enqueueSnackbar(err?.msg || err?.error || 'Save failed', { variant: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteRow?._id) return;
    try {
      await axios.post(endpoints.client.delete, { id: deleteRow._id });
      enqueueSnackbar('Client deleted', { variant: 'success' });
      setDeleteOpen(false);
      setDeleteRow(null);
      await fetchClients();
    } catch (err) {
      enqueueSnackbar(err?.msg || err?.error || 'Delete failed', { variant: 'error' });
    }
  };

  const columns = [
    {
      name: '#',
      selector: (row) => row.index,
      width: '60px',
    },
    {
      name: 'CLIENT NAME',
      selector: (row) => (row.name || '').toUpperCase(),
      sortable: true,
    },
    {
      name: 'CREATED BY',
      selector: (row) => createdByLabel(row),
      sortable: true,
    },
    {
      name: 'CREATED ON',
      selector: (row) => formatClientDate(row.createdAt),
      sortable: true,
    },
    {
      name: 'ACTIONS',
      center: true,
      cell: (row) => (
        <Box display="flex" gap={1} justifyContent="center" flexWrap="wrap">
          <Button size="small" variant="outlined" color="info" startIcon={<VisibilityIcon />} onClick={() => openView(row)}>
            VIEW
          </Button>
          <Button size="small" variant="outlined" color="primary" startIcon={<EditIcon />} onClick={() => openEdit(row)}>
            EDIT
          </Button>
          <Button size="small" variant="outlined" color="error" startIcon={<DeleteIcon />} onClick={() => openDelete(row)}>
            DELETE
          </Button>
        </Box>
      ),
    },
  ];

  return (
    <Container maxWidth={settings.themeStretch ? false : 'xl'}>
      <Typography variant="h4">CLIENT MASTER</Typography>

      <Box sx={{ pt: 1, display: 'flex', justifyContent: 'flex-end' }}>
        <Button variant="outlined" color="primary" onClick={openAdd}>
          ADD CLIENT
        </Button>
      </Box>

      <Box sx={{ mt: 2 }}>
        <DataTable columns={columns} data={rows} pagination progressPending={loading} />
      </Box>

      <Modal open={formOpen} onClose={() => !saving && setFormOpen(false)}>
        <Box sx={modalStyle}>
          <Typography variant="h6" sx={{ mb: 2 }}>
            {editMode ? 'EDIT CLIENT' : 'ADD CLIENT'}
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="CLIENT NAME"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value.toUpperCase() }))}
                required
              />
            </Grid>
          </Grid>
          <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
            <Button variant="outlined" color="inherit" disabled={saving} onClick={() => setFormOpen(false)}>
              CANCEL
            </Button>
            <LoadingButton variant="contained" color="primary" loading={saving} onClick={handleSave}>
              {editMode ? 'UPDATE' : 'SAVE'}
            </LoadingButton>
          </Box>
        </Box>
      </Modal>

      <Dialog open={viewOpen} onClose={() => setViewOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Client details</DialogTitle>
        <DialogContent dividers>
          {viewRow && (
            <Box display="flex" flexDirection="column" gap={1}>
              <Typography>
                <strong>Name:</strong> {(viewRow.name || '').toUpperCase()}
              </Typography>
              <Typography>
                <strong>Created by:</strong> {createdByLabel(viewRow)}
              </Typography>
              <Typography>
                <strong>Created on:</strong>{' '}
                {formatClientDate(viewRow.createdAt)}
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setViewOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={deleteOpen} onClose={() => setDeleteOpen(false)}>
        <DialogTitle>Delete client</DialogTitle>
        <DialogContent>
          Are you sure you want to delete client &quot;{(deleteRow?.name || '').toUpperCase()}&quot;?
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteOpen(false)}>Cancel</Button>
          <Button variant="contained" color="error" onClick={handleConfirmDelete}>
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}
