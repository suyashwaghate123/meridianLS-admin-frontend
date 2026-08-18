import { Helmet } from 'react-helmet-async';
// sections
import ShipmentListView from 'src/sections/domesticGroup/shipmentsList';

// ----------------------------------------------------------------------

export default function ShipmentList() {
    return (
        <>
            <Helmet>
                <title> Domestic: Shipment List</title>
            </Helmet>

            <ShipmentListView />
        </>
    );
}
