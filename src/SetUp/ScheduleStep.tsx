import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import type { AppDispatch, RootState } from '../store';
import { Job } from '../constants/types';
import { getErrors } from '../constants/utils';
import { setAutomation } from '../features/setup/automationSlice';
import { setJob } from '../features/setup/jobSlice';
import { useFetchAutomations } from '../hooks/apiHooks';
import { Loading } from '../components/Loading';
import { ScheduleFields } from '../components/ScheduleFields';
import { SetupLayout } from './SetupLayout';

export const ScheduleStep = () => {
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();
    const job = useSelector((state: RootState) => state.job);
    const { data: automations, loading, error } = useFetchAutomations();
    const [errors, setErrors] = useState<Record<string, string>>({});

    const handleChange = (changes: Partial<Job>) => {
        dispatch(setJob(changes));
        const automation = automations.find(({ id }) => id === changes.automation_id);
        if (automation) dispatch(setAutomation(automation));
    };

    const handleNext = () => {
        const found = getErrors(job);
        setErrors(found);
        if (Object.keys(found).length === 0) navigate('/setup/automation');
    };

    if (loading) return <SetupLayout step={0}><Loading /></SetupLayout>;
    if (error) return <SetupLayout step={0}><Alert severity="error">{error}</Alert></SetupLayout>;
    return (
        <SetupLayout step={0} onNext={handleNext}>
            <ScheduleFields job={job} automations={automations} errors={errors} onChange={handleChange} />
        </SetupLayout>
    );
};
