import { Container, Grid, Typography, Card, CardContent, CircularProgress } from '@mui/material';
import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useBoolean } from 'src/hooks/use-boolean';
import axios, { endpoints } from 'src/utils/axios';
import { useSnackbar } from 'src/components/snackbar';

// sections

// ----------------------------------------------------------------------

export default function SalePage() {

  const isLoading = useBoolean();
  const { enqueueSnackbar } = useSnackbar;

  const [data, setData] = useState({
    totalSaleGST: 0,
    totalPurchaseGST: 0,
    totalGST: 0
  });

  const fetchData = async () => {
    try {
      isLoading.onTrue();
      const response = await axios.post(endpoints.reports.gst);
      if (response) {
        setData(response.data.data);
        setTimeout(() =>
          isLoading.onFalse(), 1500);
      }
    } catch (err) {
      isLoading.onFalse();
      enqueueSnackbar(err.error || 'Something went wrong!', { variant: 'error' });
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Container>
      <Helmet>
        <title> REPORTS : GST</title>
      </Helmet>

      <Grid container spacing={2}>
        <Grid item xs={12}>
          <Typography variant='h4' gutterBottom>GST REPORTS</Typography>
        </Grid>
        {isLoading.value ? (
          <Grid item xs={12} display='flex' justifyContent='center' alignItems='center'>
            <CircularProgress />
          </Grid>
        ) : (
          <>
            <Grid item xs={12} sm={6} md={4}>
              <Card>
                <CardContent>
                  <Typography variant="h6" color="text.secondary" gutterBottom>
                    TOTAL SALE GST
                  </Typography>
                  <Typography variant="h4">Rs. {data.totalSaleGST}</Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} sm={6} md={4}>
              <Card>
                <CardContent>
                  <Typography variant="h6" color="text.secondary" gutterBottom>
                    TOTAL PURCHASE GST
                  </Typography>
                  <Typography variant="h4">Rs. {data.totalPurchaseGST}</Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} sm={6} md={4}>
              <Card>
                <CardContent>
                  <Typography variant="h6" color="text.secondary" gutterBottom>
                    TOTAL GST
                  </Typography>
                  <Typography variant="h4">Rs. {data.totalGST}</Typography>
                </CardContent>
              </Card>
            </Grid>
          </>

        )}
      </Grid>
    </Container>
  );
}
