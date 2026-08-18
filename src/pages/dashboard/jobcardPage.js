import { Helmet } from 'react-helmet-async';
// sections
import JobcardView from 'src/sections/jobcard/view';

// ----------------------------------------------------------------------

export default function Page() {
  return (
    <>
      <Helmet>
        <title> Job Card </title>
      </Helmet>

      <JobcardView />
    </>
  );
}
