import { useMemo } from 'react';
// routes
import { paths } from 'src/routes/paths';
// components
import SvgColor from 'src/components/svg-color';
import { useAuthContext } from 'src/auth/hooks';

// ----------------------------------------------------------------------

const icon = (name) => (
  <SvgColor src={`/assets/icons/navbar/${name}.svg`} sx={{ width: 1, height: 1 }} />
  // OR
  // <Iconify icon="fluent:mail-24-filled" />
  // https://icon-sets.iconify.design/solar/
  // https://www.streamlinehq.com/icons
);

const ICONS = {
  job: icon('ic_job'),
  blog: icon('ic_blog'),
  chat: icon('ic_chat'),
  mail: icon('ic_mail'),
  user: icon('ic_user'),
  file: icon('ic_file'),
  lock: icon('ic_lock'),
  tour: icon('ic_tour'),
  order: icon('ic_order'),
  label: icon('ic_label'),
  blank: icon('ic_blank'),
  kanban: icon('ic_kanban'),
  folder: icon('ic_folder'),
  banking: icon('ic_banking'),
  booking: icon('ic_booking'),
  invoice: icon('ic_invoice'),
  product: icon('ic_product'),
  calendar: icon('ic_calendar'),
  disabled: icon('ic_disabled'),
  external: icon('ic_external'),
  menuItem: icon('ic_menu_item'),
  ecommerce: icon('ic_ecommerce'),
  analytics: icon('ic_analytics'),
  dashboard: icon('ic_dashboard'),
};

// ----------------------------------------------------------------------


export function useNavData() {
  const { user } = useAuthContext();

  const data = useMemo(
    () => {
      const menuItems = [
        {
          subheader: 'Management',
          items: [
            { title: 'DASHBOARD', name: 'dashboard', path: paths.dashboard.root, icon: ICONS.dashboard },
            {
              title: 'INTL. SHIPMENT',
              name: 'intlShipment',
              path: paths.dashboard.internationalGroup.root,
              icon: ICONS.menuItem,
              children: [
                { title: 'LEAD MANAGEMENT', name: 'lead', path: paths.dashboard.internationalGroup.lead },
                { title: 'CLIENT MASTER', name: 'clientMaster', path: paths.dashboard.internationalGroup.clientMaster },
                { title: 'JOBCARD LIST', name: 'internationalJobcard', path: paths.dashboard.internationalGroup.jobcard },
                { title: 'SHIPMENT TRACKING', name: 'internationalShipment', path: paths.dashboard.internationalGroup.shipment },
              ],
            },
            {
              title: 'DOMESTIC SHIPMENT',
              name: 'domesticShipment',
              path: paths.dashboard.domesticGroup.root,
              icon: ICONS.menuItem,
              children: [
                { title: 'DOCKET LIST', name: 'domesticJobcard', path: paths.dashboard.domesticGroup.jobcardList },
                { title: 'SHIPMENT TRACKING', name: 'domesticShipment', path: paths.dashboard.domesticGroup.shipment },
              ],
            },
            { title: 'USER MANAGEMENT', path: paths.dashboard.user, icon: ICONS.user },
            { title: 'SALE INVOICES', path: paths.dashboard.salesInvoice, icon: ICONS.invoice },
            { title: 'PURCHASE INVOICES', path: paths.dashboard.purchaseInvoice, icon: ICONS.invoice },
            { title: 'PAYMENTS', path: paths.dashboard.payments, icon: ICONS.blog },
            { title: 'BANKS', path: paths.dashboard.bank, icon: ICONS.banking },
            {
              title: 'REPORTS', path: paths.dashboard.reports.root, icon: ICONS.lock,
              children: [
                { title: 'SALES REPORTS', path: paths.dashboard.reports.sales },
                { title: 'PURCHASE REPORTS', path: paths.dashboard.reports.purchase },
                { title: 'EXPENSE REPORTS', path: paths.dashboard.reports.expense },
                { title: 'TDS REPORT', path: paths.dashboard.reports.tds },
                { title: 'GST AMOUNT REPORTS', path: paths.dashboard.reports.gst },
                { title: 'LEDGERS', path: paths.dashboard.reports.ledgers },
              ],
            },
          ],
        },

      ]
      const roleType = user?.roleId?.name;
      let filteredMenuItems;
      if (roleType === 'ADMIN') {
        filteredMenuItems = menuItems;
      } else if (roleType === 'MARKETING') {
        filteredMenuItems = [
          {
            subheader: 'Management',
            items: [
              { title: 'DASHBOARD', name: 'dashboard', path: paths.dashboard.root, icon: ICONS.dashboard },
              {
                title: 'INTL. SHIPMENT',
                name: 'intlShipment',
                path: paths.dashboard.internationalGroup.root,
                icon: ICONS.ecommerce,
                children: [
                  { title: 'LEAD MANAGEMENT', name: 'lead', path: paths.dashboard.internationalGroup.lead },
                  { title: 'CLIENT MASTER', name: 'clientMaster', path: paths.dashboard.internationalGroup.clientMaster },
                ],
              },

            ],
          },

        ]

      } else if (roleType === 'INTERNATIONAL') {
        filteredMenuItems = [
          {
            subheader: 'Management',
            items: [
              { title: 'DASHBOARD', name: 'dashboard', path: paths.dashboard.root, icon: ICONS.dashboard },
              {
                title: 'INTL. SHIPMENT',
                name: 'intlShipment',
                path: paths.dashboard.internationalGroup.root,
                icon: ICONS.ecommerce,
                children: [
                  { title: 'LEAD MANAGEMENT', name: 'lead', path: paths.dashboard.internationalGroup.lead },
                  { title: 'CLIENT MASTER', name: 'clientMaster', path: paths.dashboard.internationalGroup.clientMaster },
                  { title: 'JOBCARD LIST', name: 'internationalJobcard', path: paths.dashboard.internationalGroup.jobcard },
                  { title: 'SHIPMENT TRACKING', name: 'internationalShipment', path: paths.dashboard.internationalGroup.shipment },
                ],
              },
            ],
          },

        ]
      } else if (roleType === 'DOMESTIC') {
        filteredMenuItems = [
          {
            subheader: 'Management',
            items: [
              { title: 'DASHBOARD', name: 'dashboard', path: paths.dashboard.root, icon: ICONS.dashboard },
              {
                title: 'DOMESTIC SHIPMENT',
                name: 'domesticShipment',
                path: paths.dashboard.domesticGroup.root,
                icon: ICONS.ecommerce,
                children: [
                  { title: 'DOCKET LIST', name: 'domesticJobcard', path: paths.dashboard.domesticGroup.jobcardList },
                  { title: 'SHIPMENT TRACKING', name: 'domesticShipment', path: paths.dashboard.domesticGroup.shipment },
                ],
              },
            ],
          },

        ]
      } else if (roleType === 'ACCOUNT') {
        filteredMenuItems = [
          {
            subheader: 'Management',
            items: [
              { title: 'DASHBOARD', name: 'dashboard', path: paths.dashboard.root, icon: ICONS.dashboard },
              { title: 'SALE INVOICES', path: paths.dashboard.salesInvoice, icon: ICONS.invoice },
              { title: 'PURCHASE INVOICES', path: paths.dashboard.purchaseInvoice, icon: ICONS.invoice },
              { title: 'PAYMENTS', path: paths.dashboard.payments, icon: ICONS.blog },
              { title: 'BANKS', path: paths.dashboard.bank, icon: ICONS.banking },
              {
                title: 'REPORTS', path: paths.dashboard.reports.root, icon: ICONS.lock,
                children: [
                  { title: 'SALES REPORTS', path: paths.dashboard.reports.sales },
                  { title: 'PURCHASE REPORTS', path: paths.dashboard.reports.purchase },
                  { title: 'EXPENSE REPORTS', path: paths.dashboard.reports.expense },
                  { title: 'GST AMOUNT REPORTS', path: paths.dashboard.reports.gst },
                  { title: 'LEDGERS', path: paths.dashboard.reports.ledgers },
                ],
              },
            ],
          },

        ]
      } else {
        filteredMenuItems = menuItems;
      }
      return filteredMenuItems;

    },
    [user]
  );

  return data;
}
