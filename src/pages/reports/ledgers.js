import { Button, Container, Typography } from '@mui/material';
import { Helmet } from 'react-helmet-async';
import { useSettingsContext } from 'src/components/settings';
import { color } from 'src/utils/common';
import { useState, useEffect } from 'react';
import axios, { endpoints } from 'src/utils/axios';
import { useSnackbar } from 'src/components/snackbar';
import DataTable from 'react-data-table-component';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { useNavigate } from 'react-router';
import { paths } from 'src/routes/paths';

// ----------------------------------------------------------------------

export default function Ledger() {
  const settings = useSettingsContext();
  const [isLoading, setIsLoading] = useState(false)
  const [list, setList] = useState([]);
  const [tempData, setTempData] = useState([]);
  const { enqueueSnackbar } = useSnackbar();

  const navigate = useNavigate();

  const fetchLedgers = async () => {
    try {
      const response = await axios.post(endpoints.reports.ledgers);
      if (response) {
        setIsLoading(false);
        setList(response.data.data);
        setTempData(response.data.data);
      }
    } catch (err) {
      enqueueSnackbar(err.error || 'Something went wrong!', { variant: 'error' });
      setIsLoading(false);
    }
  };

  useEffect(() => {
    setIsLoading(true);
    fetchLedgers();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);


  const columns = [
    {
      name: 'ACCOUNT',
      selector: row => row.account,
      sortable: true,
    },
    {
      name: 'DEBIT',
      selector: row => (row.debit)?.toFixed(2),
      sortable: 'true'
    },
    {
      name: 'CREDIT',
      selector: row => (row.credit)?.toFixed(2),
      sortable: 'true',
    },
    {
      name: 'BALANCE',
      selector: row => (row.balance)?.toFixed(2),
      sortable: 'true',
    },
    {
      name: 'ACTION',
      cell: row => (
        <Button
          variant='outlined'
          onClick={() => {
            // Navigate to ledger Details page
            navigate(paths.dashboard.reports.ledgerDetails, { state: row });
          }}
          style={{ color: color.actionButton }}
          startIcon={<VisibilityIcon />}
        >
          VIEW
        </Button>
      ),
      sortable: 'true'
    },
  ];


  return (
    <Container maxWidth={settings.themeStretch ? false : 'xl'}>
      <Helmet>
        <title> Reports: Ledger</title>
      </Helmet>

      <Typography variant="h4"> LEDGER </Typography>

      <div style={{ marginTop: "20px" }}>
        <DataTable
          columns={columns}
          data={list}
          pagination
          progressPending={isLoading}
        />
      </div>
    </Container>
  );
}
