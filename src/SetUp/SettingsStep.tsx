import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Navigate, useNavigate } from 'react-router-dom';
import Typography from '@mui/material/Typography';
import type { AppDispatch, RootState } from '../store';
import { getErrors, hasErrors, parseAutomationParameters } from '../constants/utils';
import { setJob } from '../features/setup/jobSlice';
import { useNewJob } from '../hooks/useNewJob';
import { ArgumentFields } from '../components/ArgumentFields';
import { SetupLayout } from './SetupLayout';

export const SettingsStep = () => {
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();
    const job = useNewJob();
    const automation = useSelector((state: RootState) => state.automation);
    const [errors, setErrors] = useState<Record<string, string>>({});

    if (hasErrors(job)) return <Navigate to="/setup/schedule" replace />; // The first step isn't done, e.g. after a reload

    const handleNext = () => {
        const found = getErrors(job.arguments);
        setErrors(found);
        if (Object.keys(found).length === 0) navigate('/setup/review');
    };

    return (
        <SetupLayout step={1} back="/setup/schedule" onNext={handleNext}>
            <Typography variant="h2" sx={{ mb: 2.5 }}>{automation.name}</Typography>
            <ArgumentFields
                parameters={parseAutomationParameters(automation.parameters)}
                values={job.arguments}
                errors={errors}
                onChange={(values) => dispatch(setJob({ arguments: values }))}
            />
        </SetupLayout>
    );
};
