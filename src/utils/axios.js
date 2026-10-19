import axios from 'axios';
// config
import { HOST_API } from 'src/config-global';

// ----------------------------------------------------------------------

const axiosInstance = axios.create({ baseURL: HOST_API });

axiosInstance.interceptors.response.use(
  (res) => res,
  (error) => Promise.reject((error.response && error.response.data) || 'Something went wrong')
);

export default axiosInstance;

// ----------------------------------------------------------------------

export const fetcher = async (args) => {
  const [url, config] = Array.isArray(args) ? args : [args];

  const res = await axiosInstance.get(url, { ...config });

  return res.data;
};

// ----------------------------------------------------------------------

export const endpoints = {
  chat: '/api/chat',
  kanban: '/api/kanban',
  calendar: '/api/calendar',
  getStats: '/dashboard/getStats',
  getSalesInvoiceNumber: '/sale-invoice/get-invoicenumber',
  getPurchaseInvoiceNumber: '/purchase-invoice/get-invoicenumber',
  invoice: {
    sales: {
      list: '/sale-invoice/list',
      add: '/sale-invoice/add',
      update: '/sale-invoice/edit',
    },
    purchase: {
      list: '/purchase-invoice/list',
      add: '/purchase-invoice/add',
      update: '/purchase-invoice/update',
    }
  },
  payment: {
    add: '/payment/add',
    list: '/payment/list',
  },
  lead: {
    list: '/lead/list',
    add: '/lead/add',
    update: '/lead/update',
    delete: '/lead/delete',
    nextQuotationNumber: '/lead/next-quotation-number',
    nextInquiryNumber: '/lead/next-inquiry-number',
  },
  client: {
    list: '/client/list',
    add: '/client/add',
    update: '/client/update',
    delete: '/client/delete',
  },
  bank: {
    add: '/bank/add',
    update: '/bank/update',
    transfer: '/bank/transfer',
    list: '/bank/list',
    delete: '/bank/delete',
    setAsDefault: '/bank/setasdefault',
  },
  jobcard: {
    list: '/jobcard/list',
    details: '/jobcard/details',
    add: '/jobcard/add',
    update: '/jobcard/update',
    delete: '/jobcard/delete'
  },
  terms: {
    add: '/terms/add',
    list: '/terms/list',
  },
  shipment: {
    list: '/shipment/list',
    update: '/shipment/update',
    updateCurrentStatus: '/shipment/update-current-status',
    uploadPOD: '/shipment/upload-pod'
  },
  user: {
    list: '/user/list',
    add: '/user/add',
    update: '/user/update',
    delete: '/user/remove',
    block: '/user/block'
  },
  auth: {
    me: '/user/me',
    login: '/user/login',
    register: '/api/auth/register',
  },
  mail: {
    list: '/api/mail/list',
    details: '/api/mail/details',
    labels: '/api/mail/labels',
  },
  post: {
    list: '/api/post/list',
    details: '/api/post/details',
    latest: '/api/post/latest',
    search: '/api/post/search',
  },
  product: {
    list: '/api/product/list',
    details: '/api/product/details',
    search: '/api/product/search',
  },
  domesticGroup: {
    jobcard: {
      list: '/domestic/jobcard/list',
      add: '/domestic/jobcard/add',
      update: '/domestic/jobcard/update',
      delete: '/domestic/jobcard/delete'
    },
    shipment: {
      list: '/domestic/shipment/list',
      updateStatus: '/domestic/shipment/update',
      updateCurrentStatus: '/domestic/shipment/update-current-status'
    }
  },
  reports: {
    sale: '/reports/sale',
    purchase: '/reports/purchase',
    expense: '/reports/expense',
    gst: '/reports/gst',
    ledgers: '/reports/ledgers',
    ledgerDetails: '/reports/ledger-details',
    tdsReport: '/reports/tds-report',
  }
};
