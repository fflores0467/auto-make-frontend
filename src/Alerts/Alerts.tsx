import { useRef, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useFetchAutomations, useFetchJobs } from '../hooks/apiHooks';
import { useScrollToLinked } from '../hooks/useLinked';
import { sortJobs } from '../constants/utils';
import { Loading } from '../components/Loading';
import { Notice } from '../components/Notice';
import { Page } from '../components/Page';
import { getPushStatus, reachesNobody } from '../push';
import { AlertForm } from './AlertForm';
import { TurnOnDialog } from './TurnOnDialog';

export const Alerts = () => {
    const { data: jobs, loading: jobsLoading, error: jobsError } = useFetchJobs();
    const { data: automations, loading: automationsLoading, error: automationsError } = useFetchAutomations();
    const loading = jobsLoading || automationsLoading;
    const error = jobsError || automationsError;

    const [asking, setAsking] = useState(false);
    const [notice, setNotice] = useState('');
    const asked = useRef(false); // Once per visit is enough, because the message at the top stays

    useScrollToLinked(!loading);

    const handleSaved = async () => {
        if (asked.current || !await reachesNobody().catch(() => false)) return; // The alert is saved, so this isn't worth an error
        asked.current = true;
        setAsking(true);
    };

    const handleDone = () => {
        setAsking(false);
        setNotice('Notifications are on for this device.');
    };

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
                    {sortJobs(jobs).map((job) => <AlertForm key={job.id} job={job} automation={automations.find(({ id }) => id === job.automation_id)} onSaved={handleSaved} />)}
                </Stack>
            )}
            <TurnOnDialog open={asking} onDone={handleDone} onClose={() => setAsking(false)} />
            <Notice message={notice} onClose={() => setNotice('')} />
        </Page>
    );
};
