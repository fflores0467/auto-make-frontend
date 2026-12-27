import React from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import Step from '@mui/material/Step';
import StepLabel from '@mui/material/StepLabel';
import Stepper from '@mui/material/Stepper';
import { isViewing } from '../auth';
import { Page } from '../components/Page';
import { emptyJob } from '../features/setup/jobSlice';
import type { RootState } from '../store';

const STEPS = ['Schedule', 'Details', 'Review'];

type SetupLayoutProps = {
    step: number; // From 0. Past the last one when everything is done
    back?: string;
    nextLabel?: string;
    busy?: boolean;
    onNext?: () => void;
    children: React.ReactNode;
};

// The steps and buttons around each part of creating a schedule
export const SetupLayout: React.FC<SetupLayoutProps> = ({ step, back, nextLabel = 'Continue', busy, onNext, children }) => {
    const started = useSelector((state: RootState) => state.job !== emptyJob);

    if (isViewing) {
        return <Page title="New schedule"><Alert severity="info">You can't create a schedule while you're viewing as someone else.</Alert></Page>;
    }
    return (
        <Page title="New schedule">
            <Stepper activeStep={step} alternativeLabel sx={{ mb: 3 }}>
                {STEPS.map((label) => <Step key={label}><StepLabel>{label}</StepLabel></Step>)}
            </Stepper>
            <Card>
                <CardContent
                    component="form" noValidate data-unsaved={started} sx={{ p: { xs: 2, sm: 3 } }}
                    onSubmit={(event: React.FormEvent) => { event.preventDefault(); onNext?.(); }}
                >
                    {children}
                    {onNext && (
                        <Stack direction="row" spacing={1.5} sx={{ justifyContent: 'flex-end', mt: 3 }}>
                            {back && <Button component={Link} to={back} disabled={busy}>Back</Button>}
                            <Button type="submit" variant="contained" loading={busy}>{nextLabel}</Button>
                        </Stack>
                    )}
                </CardContent>
            </Card>
        </Page>
    );
};
