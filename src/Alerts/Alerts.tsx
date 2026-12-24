import { useEffect } from 'react';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useFetchAutomations, useFetchJobs } from '../hooks/apiHooks';
import { sortJobs } from '../constants/utils';
import { Loading } from '../components/Loading';
import { Page } from '../components/Page';
import { getPushStatus } from '../push';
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

    return (
        <Page title="Alerts" description="Choose what each schedule should message you about.">
            {error ? (
                <Alert severity="error">{error}</Alert>
            ) : loading ? (
                <Loading />
            ) : jobs.length === 0 ? (
                <Typography color="text.secondary">
                    You have no schedules yet. <Link component={RouterLink} to="/setup/schedule">Create one</Link> to set an alert.
                </Typography>
            ) : (
                <Stack spacing={2}>
                    {getPushStatus() !== 'on' && (
                        <Alert severity="info" action={<Button component={RouterLink} to="/settings" color="inherit" size="small">Settings</Button>}>
                            To get these on this device, turn on notifications.
                        </Alert>
                    )}
                    {sortJobs(jobs).map((job) => <AlertForm key={job.id} job={job} automation={automations.find(({ id }) => id === job.automation_id)} />)}
                </Stack>
            )}
        </Page>
    );
};
