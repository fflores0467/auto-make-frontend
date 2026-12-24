import { useEffect } from 'react';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useFetchAutomations, useFetchJobs } from '../hooks/apiHooks';
import { parseAlertOptions, sortJobs } from '../constants/utils';
import { Loading } from '../components/Loading';
import { Page } from '../components/Page';
import { AlertForm } from './AlertForm';

export const Alerts = () => {
    const { data: jobs, loading: jobsLoading, error: jobsError } = useFetchJobs();
    const { data: automations, loading: automationsLoading, error: automationsError } = useFetchAutomations();
    const { hash } = useLocation();
    const loading = jobsLoading || automationsLoading;
    const error = jobsError || automationsError;

    // Links from a schedule go straight to its alert
    useEffect(() => {
        if (!loading && hash) document.getElementById(hash.slice(1))?.scrollIntoView();
    }, [loading, hash]);

    const optionsFor = (automationId: number) =>
        parseAlertOptions(automations.find((automation) => automation.id === automationId)?.criteria);

    return (
        <Page title="Price alerts" description="Enter the most you'd pay for each hotel. You'll get a message when a price is at or below it.">
            {error ? (
                <Alert severity="error">{error}</Alert>
            ) : loading ? (
                <Loading />
            ) : jobs.length === 0 ? (
                <Typography color="text.secondary">
                    You have no schedules yet. <Link component={RouterLink} to="/setup/schedule">Create one</Link> to set a price alert.
                </Typography>
            ) : (
                <Stack spacing={2}>
                    {sortJobs(jobs).map((job) => <AlertForm key={job.id} job={job} options={optionsFor(job.automation_id)} />)}
                </Stack>
            )}
        </Page>
    );
};
