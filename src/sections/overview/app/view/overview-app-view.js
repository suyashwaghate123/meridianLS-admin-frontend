// @mui
import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Unstable_Grid2';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import axios, { endpoints } from 'src/utils/axios';

// hooks
import { useAuthContext } from 'src/auth/hooks';
// components
import { useSettingsContext } from 'src/components/settings';
import Iconify from 'src/components/iconify';
//
import { Helmet } from 'react-helmet-async';
import AppWidgetSummary from '../app-widget-summary';


// ----------------------------------------------------------------------

// A handful of gentle up/down sparkline shapes - purely decorative trend
// context alongside the real totals until real historical series are wired
// up from the backend.
const TREND_UP = [12, 18, 15, 24, 20, 28, 25, 32, 30, 38];
const TREND_DOWN = [38, 32, 34, 28, 30, 22, 25, 18, 20, 12];
const TREND_FLAT = [20, 22, 19, 23, 21, 24, 20, 22, 21, 23];

function SectionTitle({ icon, label }) {
  return (
    <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2, mt: 1 }}>
      <Iconify icon={icon} width={20} sx={{ color: 'primary.main' }} />
      <Typography variant="h6">{label}</Typography>
    </Stack>
  );
}

SectionTitle.propTypes = {
  icon: PropTypes.string,
  label: PropTypes.string,
};

export default function OverviewAppView() {
  const { user } = useAuthContext();

  const [stats, setStats] = useState({
    totalLeads: null,
    totalIntlShipments: null,
    totalDomesticShipments: null,
    confimedShipments: null,
    onGoingIntlShipments: null,
    onGoingDomesticShipments: null,
    pendingLead: null,
    totalIntlShipmentsDelivered: null,
    totalDomesticShipmentsDelivered: null,
  });

  // Fetch Transactions
  const fetchStats = async () => {
    try {
      const response = await axios.get(endpoints.getStats, {});

      if (response.data) {
        setStats(response?.data?.data);
      }
    } catch (error) {
      console.error(error);
    }
  };


  useEffect(() => {
    fetchStats();
  }, [])


  const settings = useSettingsContext();

  return (

    <>
      <Helmet>
        <title> Dashboard </title>
      </Helmet>
      <Container maxWidth={settings.themeStretch ? false : 'xl'}>
        <Typography variant="h4" sx={{ mb: 0.5 }}>
          Welcome back{user?.name ? `, ${user.name}` : ''} 👋
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary', mb: 4 }}>
          Here&apos;s what&apos;s happening across your leads, shipments, and accounts today.
        </Typography>

        <SectionTitle icon="solar:letter-unread-bold-duotone" label="Leads & Shipments" />
        <Grid container spacing={2.5}>
          <Grid xs={12} sm={6} md={3}>
            <AppWidgetSummary
              title="Total Leads"
              icon="solar:users-group-rounded-bold-duotone"
              color="primary"
              total={stats.totalLeads}
              chart={{ series: TREND_UP }}
            />
          </Grid>
          <Grid xs={12} sm={6} md={3}>
            <AppWidgetSummary
              title="Pending Leads"
              icon="solar:hourglass-bold-duotone"
              color="warning"
              total={stats.pendingLead}
              chart={{ series: TREND_FLAT }}
            />
          </Grid>
          <Grid xs={12} sm={6} md={3}>
            <AppWidgetSummary
              title="Intl. Shipments"
              icon="solar:plane-bold-duotone"
              color="info"
              total={stats.totalIntlShipments}
              chart={{ series: TREND_UP }}
            />
          </Grid>
          <Grid xs={12} sm={6} md={3}>
            <AppWidgetSummary
              title="Domestic Shipments"
              icon="solar:delivery-bold-duotone"
              color="info"
              total={stats.totalDomesticShipments}
              chart={{ series: TREND_UP }}
            />
          </Grid>
          <Grid xs={12} sm={6} md={3}>
            <AppWidgetSummary
              title="Confirmed Shipments"
              icon="solar:check-circle-bold-duotone"
              color="success"
              total={stats.confimedShipments}
              chart={{ series: TREND_UP }}
            />
          </Grid>
          <Grid xs={12} sm={6} md={3}>
            <AppWidgetSummary
              title="Ongoing Intl. Shipments"
              icon="solar:clock-circle-bold-duotone"
              color="warning"
              total={stats.onGoingIntlShipments}
              chart={{ series: TREND_FLAT }}
            />
          </Grid>
          <Grid xs={12} sm={6} md={3}>
            <AppWidgetSummary
              title="Ongoing Domestic Shipments"
              icon="solar:clock-circle-bold-duotone"
              color="warning"
              total={stats.onGoingDomesticShipments}
              chart={{ series: TREND_FLAT }}
            />
          </Grid>
          <Grid xs={12} sm={6} md={3}>
            <AppWidgetSummary
              title="Intl. Shipments Delivered"
              icon="solar:box-bold-duotone"
              color="success"
              total={stats.totalIntlShipmentsDelivered}
              chart={{ series: TREND_UP }}
            />
          </Grid>
          <Grid xs={12} sm={6} md={3}>
            <AppWidgetSummary
              title="Domestic Shipments Delivered"
              icon="solar:box-bold-duotone"
              color="success"
              total={stats.totalDomesticShipmentsDelivered}
              chart={{ series: TREND_UP }}
            />
          </Grid>
        </Grid>

        <SectionTitle icon="solar:cart-3-bold-duotone" label="Sales & Purchases" />
        <Grid container spacing={2.5}>
          <Grid xs={12} sm={6} md={3}>
            <AppWidgetSummary
              title="Total Sale"
              icon="solar:graph-up-bold-duotone"
              color="primary"
              total={stats.totalSale}
              chart={{ series: TREND_UP }}
            />
          </Grid>
          <Grid xs={12} sm={6} md={3}>
            <AppWidgetSummary
              title="Received Amount"
              icon="solar:card-recive-bold-duotone"
              color="success"
              total={stats.receivedSaleAmount}
              chart={{ series: TREND_UP }}
            />
          </Grid>
          <Grid xs={12} sm={6} md={3}>
            <AppWidgetSummary
              title="Pending Sale Amount"
              icon="solar:hourglass-bold-duotone"
              color="warning"
              total={stats.pendingSalePayment}
              chart={{ series: TREND_FLAT }}
            />
          </Grid>
          <Grid xs={12} sm={6} md={3}>
            <AppWidgetSummary
              title="Sale Payment Received"
              icon="solar:banknote-2-bold-duotone"
              color="success"
              total={stats.salePaymentAmount}
              chart={{ series: TREND_UP }}
            />
          </Grid>
          <Grid xs={12} sm={6} md={3}>
            <AppWidgetSummary
              title="Total Purchase"
              icon="solar:bag-4-bold-duotone"
              color="secondary"
              total={stats.totalPurchase}
              chart={{ series: TREND_DOWN }}
            />
          </Grid>
          <Grid xs={12} sm={6} md={3}>
            <AppWidgetSummary
              title="Paid Amount"
              icon="solar:card-send-bold-duotone"
              color="error"
              total={stats.paidAmount}
              chart={{ series: TREND_DOWN }}
            />
          </Grid>
          <Grid xs={12} sm={6} md={3}>
            <AppWidgetSummary
              title="Pending Purchase Amount"
              icon="solar:hourglass-bold-duotone"
              color="warning"
              total={stats.pendingPayment}
              chart={{ series: TREND_FLAT }}
            />
          </Grid>
          <Grid xs={12} sm={6} md={3}>
            <AppWidgetSummary
              title="Purchase / Expense Payments"
              icon="solar:bill-list-bold-duotone"
              color="error"
              total={stats.purchaseExpenseInvPayments}
              chart={{ series: TREND_DOWN }}
            />
          </Grid>
        </Grid>

        <SectionTitle icon="solar:safe-2-bold-duotone" label="Banking" />
        <Grid container spacing={2.5} sx={{ mb: 3 }}>
          <Grid xs={12} sm={6} md={4}>
            <AppWidgetSummary
              title="Opening Balance"
              icon="solar:wallet-bold-duotone"
              color="info"
              total={stats.openingBalance}
              chart={{ series: TREND_FLAT }}
            />
          </Grid>
          <Grid xs={12} sm={6} md={4}>
            <AppWidgetSummary
              title="Bank Balance"
              icon="solar:wallet-money-bold-duotone"
              color="primary"
              total={stats.bankBalance}
              chart={{ series: TREND_UP }}
            />
          </Grid>
          <Grid xs={12} sm={6} md={4}>
            <AppWidgetSummary
              title="Closing Balance"
              icon="solar:safe-square-bold-duotone"
              color="success"
              total={stats.closingBalance}
              chart={{ series: TREND_UP }}
            />
          </Grid>
        </Grid>
      </Container>
    </>

  );
}
