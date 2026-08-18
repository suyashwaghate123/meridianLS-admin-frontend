import { Helmet } from 'react-helmet-async';
// sections
import ListJobcardView from 'src/sections/domesticGroup/listJobcards';

// ----------------------------------------------------------------------

export default function ListJobcardPage() {
    return (
        <>
            <Helmet>
                <title> Domestic: Jobcard List</title>
            </Helmet>

            <ListJobcardView />
        </>
    );
}
