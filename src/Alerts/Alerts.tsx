import { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { isViewing } from '../auth';
import { useFetchAutomations, useFetchJobs } from '../hooks/apiHooks';
import { useScrollToLinked } from '../hooks/useLinked';
import { useTurnOnPrompt } from '../hooks/useTurnOnPrompt';
import { sortJobs } from '../constants/utils';
import { Loading } from '../components/Loading';
import { Notice } from '../components/Notice';
import { Page } from '../components/Page';
import { getPushStatus } from '../push';
import { AlertForm } from './AlertForm';

export const Alerts = () => {
    const { data: jobs, loading: jobsLoading, error: jobsError } = useFetchJobs();
    const { data: automations, loading: automationsLoading, error: automationsError } = useFetchAutomations();
    const loading = jobsLoading || automationsLoading;
    const error = jobsError || automationsError;

    const [notice, setNotice] = useState('');
    const { ask, prompt } = useTurnOnPrompt(setNotice);

    useScrollToLinked(!loading);

    return (
        <Page title="Alerts" description="Choose what each schedule should message you about.">
            {error ? (
                <Alert severity="error">{error}</Alert>
            ) : loading ? (
                <Loading />
            ) : jobs.length === 0 ? (
                <Typography color="text.secondary">
                    You have no schedules yet.{!isViewing && <> <Link component={RouterLink} to="/setup/schedule">Create one</Link> to set an alert.</>}
                </Typography>
            ) : (
                <Stack spacing={2}>
                    {!isViewing && getPushStatus() !== 'on' && (
                        <Alert severity="info" action={<Button component={RouterLink} to="/settings" color="inherit" size="small">Settings</Button>}>
                            To get these on this device, turn on notifications.
                        </Alert>
                    )}
                    {sortJobs(jobs).map((job) => <AlertForm key={job.id} job={job} automation={automations.find(({ id }) => id === job.automation_id)} onSaved={() => ask('Your alert is saved')} />)}
                </Stack>
            )}
            {prompt}
            <Notice message={notice} onClose={() => setNotice('')} />
        </Page>
    );
};
