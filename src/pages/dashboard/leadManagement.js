import { Helmet } from 'react-helmet-async';
// sections
import OneView from 'src/sections/lead/view';

// ----------------------------------------------------------------------

export default function Page() {
  return (
    <>
      <Helmet>
        <title>Lead Management</title>
      </Helmet>

      <OneView />
    </>
  );
}
