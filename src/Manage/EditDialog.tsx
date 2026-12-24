import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Divider from '@mui/material/Divider';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import type { RootState } from '../store';
import { Automation, Job } from '../constants/types';
import { getErrors, parseAutomationParameters, parseJobArguments } from '../constants/utils';
import { useJobSubmission } from '../hooks/apiHooks';
import { ArgumentFields } from '../components/ArgumentFields';
import { ScheduleFields } from '../components/ScheduleFields';

type EditDialogProps = {
    job: Job;
    automations: Automation[];
    onSaved: () => void;
    onClose: () => void;
};

export const EditDialog: React.FC<EditDialogProps> = ({ job, automations, onSaved, onClose }) => {
    const fullScreen = useMediaQuery(useTheme().breakpoints.down('sm'));
    const userId = useSelector((state: RootState) => state.user.id);
    const { submitJob, loading, error } = useJobSubmission();
    const [draft, setDraft] = useState<Job>({ ...job, arguments: parseJobArguments(job.arguments) });
    const [errors, setErrors] = useState<Record<string, string>>({});
    const automation = automations.find(({ id }) => id === draft.automation_id);

    const handleSave = async (event: React.FormEvent) => {
        event.preventDefault();
        const found = { ...getErrors(draft), ...getErrors(draft.arguments) };
        if (draft.start_date === job.start_date) delete found.start_date; // It may have started already
        setErrors(found);
        if (Object.keys(found).length === 0 && await submitJob('edit', draft, userId)) onSaved();
    };

    return (
        <Dialog open onClose={loading ? undefined : onClose} fullScreen={fullScreen} fullWidth maxWidth="sm" aria-labelledby="edit-title">
            <DialogTitle id="edit-title">Edit schedule</DialogTitle>
            <DialogContent dividers>
                <form id="edit-schedule" noValidate onSubmit={handleSave}>
                    <ScheduleFields job={draft} automations={automations} errors={errors} onChange={(changes) => setDraft((last) => ({ ...last, ...changes }))} />
                    <Divider sx={{ my: 3 }} />
                    <ArgumentFields
                        key={draft.automation_id}
                        parameters={parseAutomationParameters(automation?.parameters)}
                        values={draft.arguments}
                        errors={errors}
                        onChange={(values) => setDraft((last) => ({ ...last, arguments: values }))}
                    />
                </form>
                {!job.active && <Alert severity="info" sx={{ mt: 3 }}>This schedule has stopped. Saving starts it again.</Alert>}
                {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose} disabled={loading}>Cancel</Button>
                <Button type="submit" form="edit-schedule" variant="contained" loading={loading}>Save</Button>
            </DialogActions>
        </Dialog>
    );
};
