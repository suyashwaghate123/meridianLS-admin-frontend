import { Helmet } from 'react-helmet-async';
import ClientMasterView from '../../sections/client-master/view';

// ----------------------------------------------------------------------

export default function Page() {
  return (
    <>
      <Helmet>
        <title>Client Master</title>
      </Helmet>

      <ClientMasterView />
    </>
  );
}
