import { useState } from 'react';
import { Link } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Add from '@mui/icons-material/Add';
import { isViewing } from '../auth';
import { Job } from '../constants/types';
import { hasAlert, useDeleteJob, useFetchAutomations, useFetchJobs } from '../hooks/apiHooks';
import { useScrollToLinked } from '../hooks/useLinked';
import { useTurnOnPrompt } from '../hooks/useTurnOnPrompt';
import { sortJobs } from '../constants/utils';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { Loading } from '../components/Loading';
import { Notice } from '../components/Notice';
import { Page } from '../components/Page';
import { EditDialog } from './EditDialog';
import { ScheduleCard } from './ScheduleCard';

const NewButton = () => <Button component={Link} to="/setup/schedule" variant="contained" disabled={isViewing} startIcon={<Add />}>New</Button>;

export const Manage = () => {
    const { data: jobs, loading: jobsLoading, error: jobsError, refetch } = useFetchJobs();
    const { data: automations, loading: automationsLoading, error: automationsError } = useFetchAutomations();
    const { deleteJob, loading: deleting, error: deleteError } = useDeleteJob();
    const [editing, setEditing] = useState<Job | null>(null);
    const [removing, setRemoving] = useState<Job | null>(null);
    const [notice, setNotice] = useState('');
    const { ask, prompt } = useTurnOnPrompt(setNotice);

    const error = jobsError || automationsError;
    const isFirstLoad = (jobsLoading && jobs.length === 0) || automationsLoading;
    useScrollToLinked(!isFirstLoad);

    const handleSaved = async (job: Job) => {
        setNotice('Schedule saved');
        setEditing(null);
        refetch();
        // Saving starts a stopped schedule again, so its alert matters again too
        if (!job.active && await hasAlert(job.id).catch(() => false)) ask('Your schedule is on again');
    };

    const handleDelete = async () => {
        if (removing && await deleteJob(removing.id)) {
            setNotice(`"${removing.name}" deleted`);
            setRemoving(null);
            refetch();
        }
    };

    const content = () => {
        if (error) return <Alert severity="error">{error}</Alert>;
        if (isFirstLoad) return <Loading />;
        if (jobs.length === 0) {
            return (
                <Card>
                    <CardContent sx={{ textAlign: 'center', py: 6 }}>
                        <Typography variant="h2" gutterBottom>No schedules yet</Typography>
                        <Typography color="text.secondary" sx={{ mb: 3 }}>Create one to start running an automation.</Typography>
                        <Button component={Link} to="/setup/schedule" variant="contained" disabled={isViewing}>New schedule</Button>
                    </CardContent>
                </Card>
            );
        }
        return (
            <Stack spacing={2}>
                {sortJobs(jobs).map((job) => (
                    <ScheduleCard
                        key={job.id}
                        job={job}
                        automationName={automations.find(({ id }) => id === job.automation_id)?.name ?? 'Unknown automation'}
                        onEdit={() => setEditing(job)}
                        onDelete={() => setRemoving(job)}
                    />
                ))}
            </Stack>
        );
    };

    return (
        <Page title="My schedules" action={jobs.length > 0 && <NewButton />}>
            {content()}
            {editing && (
                <EditDialog
                    job={editing}
                    automations={automations}
                    onClose={() => setEditing(null)}
                    onSaved={() => handleSaved(editing)}
                />
            )}
            <ConfirmDialog
                open={!!removing}
                title={`Delete ${removing ? `"${removing.name}"` : 'schedule'}?`}
                text="Its alert is deleted too. This can't be undone."
                confirmLabel="Delete"
                busy={deleting}
                error={deleteError}
                onConfirm={handleDelete}
                onClose={() => setRemoving(null)}
            />
            {prompt}
            <Notice message={notice} onClose={() => setNotice('')} />
        </Page>
    );
};
