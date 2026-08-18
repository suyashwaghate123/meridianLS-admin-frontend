import { lazy, Suspense, useMemo } from 'react';
import { Outlet } from 'react-router-dom';
// auth
import { AuthGuard } from 'src/auth/guard';
// layouts
import DashboardLayout from 'src/layouts/dashboard';
// components
import { LoadingScreen } from 'src/components/loading-screen';
import { useAuthContext } from 'src/auth/hooks';

// ----------------------------------------------------------------------

const OverviewAppView = lazy(() => import('src/sections/overview/app/view/overview-app-view'));
const DomesticShipmentTrackingPage = lazy(() => import('src/pages/domesticGroup/shipmentsList'));
const LeadManagement = lazy(() => import('src/pages/dashboard/leadManagement'));
const ClientMasterPage = lazy(() => import('../../pages/dashboard/clientMaster'));
const JobcardPage = lazy(() => import('src/pages/dashboard/jobcardPage'));
const ShipmentTracking = lazy(() => import('src/pages/dashboard/shipmentTracking'));
const JCCreatePage = lazy(() => import('src/pages/dashboard/jcPage'));
const JCUpdatePage = lazy(() => import('src/pages/dashboard/jcUpdatePage'));


// Domestic Shipment
const DomesticJobcardPage = lazy(() => import('src/pages/domesticGroup/jobcard'));
const ListDomesticJobcardPage = lazy(() => import('src/pages/domesticGroup/listJobcards'));

// USER MANAGEMENT
const UserManagement = lazy(() => import('src/pages/dashboard/userManagement'));
const BankPage = lazy(() => import('src/pages/dashboard/bankPage'));

// INVOICE VIEW
const InvoiceView = lazy(() => import('src/sections/invoice/view'));

// SALES INVOICE
const SalesInvoiceList = lazy(() => import('src/pages/sales/list'));
const AddSalesInvoice = lazy(() => import('src/pages/sales/add'));

// PURCHASE INVOICE 
const PurchaseInvoiceList = lazy(() => import('src/pages/purchase/list'));
const AddPurchaseInvoice = lazy(() => import('src/pages/purchase/add'));
// ----------------------------------------------------------------------

const CustomInvoiceView = lazy(() => import('src/pages/sales/viewCustomInvoice'));

const PaymentsPage = lazy(() => import('src/pages/dashboard/payments'));


// IMport all reports page
const SaleReport = lazy(() => import('src/pages/reports/sale'));
const PurchaseReport = lazy(() => import('src/pages/reports/purchase'));
const ExpenseReport = lazy(() => import('src/pages/reports/expense'));
const GstReport = lazy(() => import('src/pages/reports/gst'));
const LedgersReport = lazy(() => import('src/pages/reports/ledgers'));
const LedgersDetails = lazy(() => import('src/pages/reports/ledgerDetails'));
const TDSReport = lazy(() => import('src/pages/reports/tdsReport'));


export function useDashboardRoutes() {
  const { user } = useAuthContext();
  const roleType = user?.roleId?.name;

  const routes = useMemo(() => {
    const filteredRoutes = [
      {
        path: 'dashboard',
        element: (
          <AuthGuard>
            <DashboardLayout>
              <Suspense fallback={<LoadingScreen />}>
                <Outlet />
              </Suspense>
            </DashboardLayout>
          </AuthGuard>
        ),
        children: [
          { element: <OverviewAppView />, index: true },
          {
            path: 'internationalGroup',
            children: [
              { element: <LeadManagement />, index: true },
              { path: 'lead_management', element: <LeadManagement /> },
              { path: 'client_master', element: <ClientMasterPage /> },
              { path: 'jobcard', element: <JobcardPage /> },
              { path: 'create_jobcard', element: <JCCreatePage /> },
              { path: 'update_jobcard', element: <JCUpdatePage /> },
              { path: 'shipment_tracking', element: <ShipmentTracking /> },
            ],
          },
          {
            path: 'domesticGroup',
            children: [
              { element: <ListDomesticJobcardPage />, index: true },
              { path: 'jobcard', element: <DomesticJobcardPage /> },
              { path: 'list_jobcards', element: <ListDomesticJobcardPage /> },
              { path: 'shipment_tracking', element: <DomesticShipmentTrackingPage /> },
            ],
          },
          { path: 'user', element: <UserManagement /> },
          { path: 'bank', element: <BankPage /> },
          { path: 'payments', element: <PaymentsPage /> },
          { path: 'invoice/view', element: <InvoiceView /> },
          { path: 'sales/custom-invoice/view', element: <CustomInvoiceView /> },
          { path: 'sales/invoice/list', element: <SalesInvoiceList /> },
          { path: 'sales/invoice/add', element: <AddSalesInvoice /> },
          { path: 'sales/invoice/edit', element: <AddSalesInvoice /> },
          { path: 'purchase/invoice/list', element: <PurchaseInvoiceList /> },
          { path: 'purchase/invoice/add', element: <AddPurchaseInvoice /> },
          { path: 'purchase/invoice/edit', element: <AddPurchaseInvoice /> },
          {
            path: 'reports',
            children: [
              { element: <SaleReport />, index: true },
              { path: 'sales', element: <SaleReport /> },
              { path: 'purchase', element: <PurchaseReport /> },
              { path: 'expense', element: <ExpenseReport /> },
              { path: 'gst', element: <GstReport /> },
              { path: 'ledgers', element: <LedgersReport /> },
              { path: 'tds', element: <TDSReport /> },
              { path: 'ledgerDetails', element: <LedgersDetails /> },
            ],
          },
        ],
      }
    ];

    console.log("🚀 ~ routes ~ roleType:", roleType)
    if (roleType === 'MARKETING') {
      filteredRoutes[0].children = filteredRoutes[0].children.filter(route =>
        route.path === 'internationalGroup' || route.index
      );
      filteredRoutes[0].children[1].children = filteredRoutes[0].children[1].children.filter(route =>
        route?.path === 'lead_management' || route?.path === 'client_master' || route.index
      );
      console.log(filteredRoutes[0])
    } else if (roleType === 'INTERNATIONAL') {
      filteredRoutes[0].children = filteredRoutes[0].children.filter(route =>
        route.path === 'internationalGroup' || route.index
      );
    } else if (roleType === 'DOMESTIC') {
      filteredRoutes[0].children = filteredRoutes[0].children.filter(route =>
        route.path === 'domesticGroup' || route.index
      );
    } else if (roleType === 'ACCOUNT') {
      filteredRoutes[0].children = filteredRoutes[0].children.filter(route =>
        route.path === 'invoice/view' ||
        route.path === 'sales/custom-invoice/view' ||
        route.path === 'bank' ||
        route.path === 'sales/invoice/list' ||
        route.path === 'sales/invoice/add' ||
        route.path === 'sales/invoice/edit' ||
        route.path === 'purchase/invoice/list' ||
        route.path === 'purchase/invoice/add' ||
        route.path === 'purchase/invoice/edit' ||
        route.path === 'reports' ||
        route.path === 'payments' ||
        route.index
      );
    }

    return filteredRoutes;
  }, [roleType]);

  return routes;
}