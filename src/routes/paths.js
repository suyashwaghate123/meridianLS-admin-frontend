// ----------------------------------------------------------------------

const ROOTS = {
  AUTH: '/auth',
  DASHBOARD: '/dashboard',
};

// ----------------------------------------------------------------------

export const paths = {
  minimalUI: 'https://mui.com/store/items/minimal-dashboard/',
  // AUTH
  auth: {
    jwt: {
      login: `${ROOTS.AUTH}/jwt/login`,
      register: `${ROOTS.AUTH}/jwt/register`,
    },
  },
  // DASHBOARD
  dashboard: {
    root: ROOTS.DASHBOARD,
    one: `${ROOTS.DASHBOARD}/lead_management`,
    two: `${ROOTS.DASHBOARD}/jobcard`,
    three: `${ROOTS.DASHBOARD}/three`,
    four: `${ROOTS.DASHBOARD}/four`,
    five: `${ROOTS.DASHBOARD}/five`,
    user: `${ROOTS.DASHBOARD}/user`,
    invoiceView: `${ROOTS.DASHBOARD}/invoice/view`,
    internationalGroup: {
      root: `${ROOTS.DASHBOARD}/internationalGroup`,
      lead: `${ROOTS.DASHBOARD}/internationalGroup/lead_management`,
      clientMaster: `${ROOTS.DASHBOARD}/internationalGroup/client_master`,
      jobcard: `${ROOTS.DASHBOARD}/internationalGroup/jobcard`,
      createJobcard: `${ROOTS.DASHBOARD}/internationalGroup/create_jobcard`,
      updateJobcard: `${ROOTS.DASHBOARD}/internationalGroup/update_jobcard`,
      shipment: `${ROOTS.DASHBOARD}/internationalGroup/shipment_tracking`,
    },
    payments: `${ROOTS.DASHBOARD}/payments`,
    domesticGroup: {
      root: `${ROOTS.DASHBOARD}/domesticGroup`,
      jobcardList: `${ROOTS.DASHBOARD}/domesticGroup/list_jobcards`,
      jobcard: `${ROOTS.DASHBOARD}/domesticGroup/jobcard`,
      shipment: `${ROOTS.DASHBOARD}/domesticGroup/shipment_tracking`,
    },
    salesInvoice: `${ROOTS.DASHBOARD}/sales/invoice/list`,
    customInvoicePage: `${ROOTS.DASHBOARD}/sales/custom-invoice/view`,
    salesInvoiceAdd: `${ROOTS.DASHBOARD}/sales/invoice/add`,
    salesInvoiceEdit: `${ROOTS.DASHBOARD}/sales/invoice/edit`,
    purchaseInvoice: `${ROOTS.DASHBOARD}/purchase/invoice/list`,
    purchaseAdd: `${ROOTS.DASHBOARD}/purchase/invoice/add`,
    purchaseEdit: `${ROOTS.DASHBOARD}/purchase/invoice/edit`,
    
    bank: `${ROOTS.DASHBOARD}/bank`,
    reports: {
      root: `${ROOTS.DASHBOARD}/reports`,
      sales: `${ROOTS.DASHBOARD}/reports/sales`,
      purchase: `${ROOTS.DASHBOARD}/reports/purchase`,
      expense: `${ROOTS.DASHBOARD}/reports/expense`,
      gst: `${ROOTS.DASHBOARD}/reports/gst`,
      tds: `${ROOTS.DASHBOARD}/reports/tds`,
      ledgers: `${ROOTS.DASHBOARD}/reports/ledgers`,
      ledgerDetails: `${ROOTS.DASHBOARD}/reports/ledgerDetails`,
    }
  },
};
