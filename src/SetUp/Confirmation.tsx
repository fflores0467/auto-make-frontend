import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import CheckCircleOutline from '@mui/icons-material/CheckCircleOutline';
import type { AppDispatch } from '../store';
import { clearJob } from '../features/setup/jobSlice';
import { clearAutomation } from '../features/setup/automationSlice';
import { SetupLayout } from './SetupLayout';

export const Confirmation = () => {
    const dispatch = useDispatch<AppDispatch>();

    useEffect(() => {
        dispatch(clearJob());
        dispatch(clearAutomation());
    }, [dispatch]);

    return (
        <SetupLayout step={3}>
            <Stack spacing={1.5} sx={{ alignItems: 'center', textAlign: 'center', py: 3 }}>
                <CheckCircleOutline color="primary" sx={{ fontSize: 56 }} />
                <Typography variant="h2">Schedule created</Typography>
                <Typography color="text.secondary">You'll get a message if it stops working. One thing left: choose what else to hear about.</Typography>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ pt: 1 }}>
                    <Button component={Link} to="/alerts" variant="contained">Set an alert</Button>
                    <Button component={Link} to="/manage">See my schedules</Button>
                </Stack>
            </Stack>
        </SetupLayout>
    );
};
