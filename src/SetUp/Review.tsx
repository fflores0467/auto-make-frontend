import { useSelector } from 'react-redux';
import { Navigate, useNavigate } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import type { RootState } from '../store';
import { describeEnd, describeFrequency, formatDate, formatLabel, formatValue, hasErrors } from '../constants/utils';
import { useJobSubmission } from '../hooks/apiHooks';
import { useNewJob } from '../hooks/useNewJob';
import { Details } from '../components/Details';
import { SetupLayout } from './SetupLayout';

export const Review = () => {
    const navigate = useNavigate();
    const job = useNewJob();
    const automation = useSelector((state: RootState) => state.automation);
    const userId = useSelector((state: RootState) => state.user.id);
    const { submitJob, loading, error } = useJobSubmission();

    if (hasErrors(job)) return <Navigate to="/setup/schedule" replace />;
    if (hasErrors(job.arguments)) return <Navigate to="/setup/automation" replace />;

    const handleCreate = async () => {
        if (await submitJob('create', job, userId)) navigate('/setup/confirmation');
    };

    return (
        <SetupLayout step={2} back="/setup/automation" nextLabel="Create schedule" busy={loading} onNext={handleCreate}>
            <Typography variant="h2">{job.name}</Typography>
            <Typography color="text.secondary" sx={{ mb: 2.5 }}>{automation.name}</Typography>
            <Details items={[['Checks', describeFrequency(job)], ['Starts', formatDate(job.start_date)], ['Ends', describeEnd(job)]]} />
            <Divider sx={{ my: 2.5 }} />
            <Details items={Object.entries(job.arguments).map(([key, value]) => [formatLabel(key), formatValue(value)])} />
            {error && <Alert severity="error" sx={{ mt: 2.5 }}>{error}</Alert>}
        </SetupLayout>
    );
};
