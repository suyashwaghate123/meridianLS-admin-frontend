import { Container, Grid, Button, Modal, InputAdornment, IconButton, MenuItem, Divider, Box, Typography, TextField, Switch } from '@mui/material';
import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import axios, { endpoints } from 'src/utils/axios';
import { useSnackbar } from 'src/components/snackbar';
import DataTable from 'react-data-table-component';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as Yup from 'yup';
import FormProvider, { RHFTextField, RHFSelect } from 'src/components/hook-form';
import { LoadingButton } from '@mui/lab';
import DeleteIcon from '@mui/icons-material/Delete';
import { useBoolean } from 'src/hooks/use-boolean';
import Iconify from 'src/components/iconify';
import EditIcon from '@mui/icons-material/Edit';
import { ConfirmDialog } from 'src/components/custom-dialog';
// ----------------------------------------------------------------------

const style = {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: "60%",
    bgcolor: 'background.paper',
    borderRadius: "10px",
    boxShadow: 24,
    height: "auto",
    p: 2,
};

export default function UserManagement() {

    const [users, setUsers] = useState([]);
    const [roles, setRoles] = useState([]);
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [edit, setEdit] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const { enqueueSnackbar } = useSnackbar();
    const password = useBoolean();
    const confirm = useBoolean();


    const userSchema = Yup.object().shape({
        name: Yup.string().required('User name required'),
        email: Yup.string().required('Email is required').email('Email must be a valid email address'),
        password: Yup.string().required('Password is required'),
        role: Yup.string().required('Role is required'),
    });

    const defaultValues = {
        id: '',
        name: '',
        email: '',
        password: '',
        role: '',
    };

    const methods = useForm({
        resolver: yupResolver(userSchema),
        defaultValues,
    });

    const {
        reset,
        handleSubmit,
        setValue,
        watch,
        formState: { isSubmitting },
    } = methods;

    const onSubmit = handleSubmit(async (data) => {
        try {
            console.log({ data })
            const url = edit ? endpoints.user.update : endpoints.user.add
            await axios.post(url, data);
            enqueueSnackbar(`User ${edit ? 'updated' : 'added'} successfully`, { variant: 'success' });
            reset();
            fetchData();
            setOpen(false);
            setEdit(false);
        } catch (error) {
            enqueueSnackbar(error.error || 'Something went wrong!', { variant: 'error' });
        }
    });


    const fetchData = async () => {
        setLoading(true);
        try {
            const response = await axios.post(endpoints.user.list);
            if (response) {
                setLoading(false);
                setUsers(response.data.users);
                setRoles(response.data.roles.map(role => ({ value: role._id, label: role.name })));
            }
        } catch (err) {
            enqueueSnackbar(err.error, { variant: 'error' });
            setLoading(false);
        }
    };

    const columns = [
        {
            name: 'NAME',
            selector: (row) => row.name,
            sortable: 'true',
        },
        {
            name: 'EMAIL',
            selector: (row) => row.email,
            sortable: 'true',
        },
        {
            name: 'ROLE',
            selector: (row) => row.roleId.name,
            sortable: 'true',
        },
        {
            name: 'BLOCK STATUS',
            center: 'true',
            cell: (row) => (
                <Switch
                    checked={row?.isBlocked}
                    onChange={async (e) => {
                        try {
                            const response = await axios.post(endpoints.user.block, { id: row._id, isBlocked: !row.isBlocked });
                            if (response.data.data) {
                                fetchData();
                                enqueueSnackbar(response.data.msg, { variant: 'success' });
                            }
                        } catch (err) {
                            enqueueSnackbar(err.error || 'Something went wrong!', { variant: 'error' });
                        }
                    }}
                />
            ),
        },
        {
            name: 'ACTION',
            center: 'true',
            cell: (row) => (
                <div style={{ display: 'flex', gap: '10px', flexDirection: 'row' }}>
                    <IconButton color='primary' onClick={
                        () => {
                            setEdit(true);
                            setOpen(true);
                            setValue('name', row.name);
                            setValue('email', row.email);
                            setValue('role', row.roleId._id);
                            setValue('password', row.password);
                            setValue('id', row._id);
                        }
                    }>
                        <EditIcon />
                    </IconButton>
                    <IconButton color='error' onClick={
                        () => {
                            confirm.onTrue();
                            setValue('id', row._id);
                        }
                    }>
                        <DeleteIcon />
                    </IconButton>
                </div>
            ),
        },
    ];

    useEffect(() => {
        fetchData();

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleOpen = () => {
        setOpen(true);
        setEdit(false);
        reset();
    };

    const handleConfirmDelete = async () => {
        try {
            const response = await axios.post(endpoints.user.delete, { id: methods.getValues('id') });
            if (response.data.data) {
                fetchData();
                enqueueSnackbar(response.data.msg, { variant: 'success' });
            }
        } catch (err) {
            console.log(err);
            enqueueSnackbar('Something went wrong!', { variant: 'error' });
        } finally {
            setValue('id', '');
            confirm.onFalse();
        }
    };

    return (
        <>
            <Helmet>
                <title> USER MANAGEMENT </title>
            </Helmet>
            <Container>
                <Grid container spacing={2}>

                    <Grid item xs={12} display='flex' justifyContent='space-between' >
                        <Typography variant="h4"> USER MANAGEMENT </Typography>
                        <Button variant='contained' color='primary' onClick={handleOpen}>ADD USER</Button>
                    </Grid>
                    {/* Search field */}
                    <Grid item xs={12}>
                        <TextField
                            label="SEARCH BY NAME"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            variant="outlined"
                            size='small'
                        />
                    </Grid>

                    <Grid item xs={12}>
                        <DataTable
                            progressPending={loading}
                            columns={columns}
                            data={users.filter(user => user.name.toLowerCase().includes(searchQuery.toLowerCase()))}
                        />
                    </Grid>
                </Grid>

                <Modal
                    open={open}
                    aria-labelledby="modal-modal-title"
                    aria-describedby="modal-modal-description"
                >
                    <Box sx={style}>
                        <div>

                            <FormProvider methods={methods} onSubmit={onSubmit}>
                                <Grid container spacing={2}>
                                    <Grid item xs={12}>
                                        <Typography variant='h4'> {edit ? 'UPDATE' : 'ADD'} USER</Typography>
                                    </Grid>
                                    <Grid item xs={12}>
                                        <RHFTextField name="name" label="NAME" />
                                    </Grid>

                                    <Grid item xs={12}>
                                        <RHFTextField name="email" disabled={edit} label="EMAIL ADDRESS" />
                                    </Grid>

                                    <Grid item xs={12}>
                                        <RHFTextField
                                            name="password"
                                            label="PASSWORD"
                                            type={password.value ? 'text' : 'password'}
                                            InputProps={{
                                                endAdornment: (
                                                    <InputAdornment position="end">
                                                        <IconButton onClick={password.onToggle} edge="end">
                                                            <Iconify icon={password.value ? 'solar:eye-bold' : 'solar:eye-closed-bold'} />
                                                        </IconButton>
                                                    </InputAdornment>
                                                ),
                                            }}
                                        />
                                    </Grid>

                                    <Grid item xs={12}>
                                        <RHFSelect name="role" label="ROLE">
                                            <MenuItem value="">None</MenuItem>
                                            <Divider sx={{ borderStyle: 'dashed' }} />
                                            {roles.map((option) => (
                                                <MenuItem key={option.value} value={option.value}>
                                                    {option.label}
                                                </MenuItem>
                                            ))}
                                        </RHFSelect>
                                    </Grid>


                                    <Grid item xs={12} display='flex' flexDirection='row' justifyContent='flex-end' gap='10px'>
                                        <LoadingButton
                                            color="primary"
                                            type="submit"
                                            variant="contained"
                                            disabled={!watch().email || !watch().name || !watch().password || !watch().role}
                                            loading={isSubmitting}
                                        >
                                            {edit ? 'UPDATE' : 'ADD'} USER
                                        </LoadingButton>
                                        <Button onClick={() => {
                                            setOpen(false);
                                            reset();
                                        }} variant='outlined'>CANCEL</Button>
                                    </Grid>
                                </Grid>
                            </FormProvider>
                        </div>

                    </Box>
                </Modal>

                <ConfirmDialog
                    open={confirm.value}
                    onClose={() => {
                        confirm.onFalse();
                        setValue('id', '');
                    }}
                    title="DELETE USER"
                    content={
                        <>
                            ARE YOU SURE WANT TO DELETE THIS USER?
                        </>
                    }
                    action={
                        <Button
                            variant="contained"
                            color="error"
                            onClick={() => {
                                handleConfirmDelete();
                                confirm.onFalse();
                            }}
                        >
                            DELETE
                        </Button>
                    }
                />
            </Container>
        </>
    );
}
