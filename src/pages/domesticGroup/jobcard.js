import { Helmet } from 'react-helmet-async';
// sections
import JobcardView from 'src/sections/domesticGroup/jobcard';

// ----------------------------------------------------------------------

export default function JobcardPage() {
    return (
        <>
            <Helmet>
                <title> Domestic: Jobcard</title>
            </Helmet>

            <JobcardView />
        </>
    );
}
