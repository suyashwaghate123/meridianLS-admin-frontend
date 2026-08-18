import { Helmet } from 'react-helmet-async';
// sections
import ShipmentTrackingView from 'src/sections/shipmentTracking/view';

// ----------------------------------------------------------------------

export default function Page() {
  return (
    <>
      <Helmet>
        <title>Shipment Tracking</title>
      </Helmet>

      <ShipmentTrackingView />
    </>
  );
}
