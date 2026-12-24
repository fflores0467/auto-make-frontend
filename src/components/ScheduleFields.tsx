import React from 'react';
import { useSelector } from 'react-redux';
import Grid from '@mui/material/Grid';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import { Automation, Job, time_units } from '../constants/types';
import { getDefaultArguments, parseAutomationParameters } from '../constants/utils';
import type { RootState } from '../store';
import { DateField } from './DateField';

type ScheduleFieldsProps = {
    job: Job;
    automations: Automation[];
    errors: Record<string, string>;
    onChange: (changes: Partial<Job>) => void;
};

// What runs, when, and for how long. Used to create and edit schedules
export const ScheduleFields: React.FC<ScheduleFieldsProps> = ({ job, automations, errors, onChange }) => {
    const isAdmin = useSelector((state: RootState) => state.user.is_admin);
    const unit = time_units.find(({ unit }) => unit === job.time_unit) ?? time_units[0];
    const showError = (field: string, help?: string) => ({ error: !!errors[field], helperText: errors[field] ?? help });

    const handleAutomation = (id: number) => {
        const automation = automations.find((item) => item.id === id);
        onChange({ automation_id: id, arguments: getDefaultArguments(parseAutomationParameters(automation?.parameters)) });
    };

    return (
        <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                    label="Name" name="name" placeholder="Spring break" value={job.name}
                    onChange={(event) => onChange({ name: event.target.value })}
                    slotProps={{ htmlInput: { maxLength: 100 } }}
                    {...showError('name')}
                />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                    select label="What to check" name="automation_id"
                    value={automations.some(({ id }) => id === job.automation_id) ? job.automation_id : ''}
                    onChange={(event) => handleAutomation(Number(event.target.value))}
                    {...showError('automation_id')}
                >
                    {/* Only automations that can send alerts have been built */}
                    {automations.map(({ id, name, criteria }) => (
                        <MenuItem key={id} value={id} disabled={!criteria}>{name}{!criteria && ' (coming soon)'}</MenuItem>
                    ))}
                </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
                <DateField label="Start checking" value={job.start_date} error={errors.start_date} onChange={(start_date) => onChange({ start_date })} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
                <DateField label="Stop checking" value={job.end_date} error={errors.end_date} onChange={(end_date) => onChange({ end_date })} />
            </Grid>
            <Grid size={{ xs: 6, sm: 4 }}>
                <TextField
                    label="Check every" name="interval" type="number"
                    value={Number.isNaN(job.interval) ? '' : job.interval}
                    onChange={(event) => onChange({ interval: parseInt(event.target.value, 10) })}
                    slotProps={{ htmlInput: { min: 1 } }}
                    {...showError('interval', !isAdmin && job.time_unit === 'minutes' ? '30 or more' : undefined)}
                />
            </Grid>
            <Grid size={{ xs: 6, sm: 4 }}>
                <TextField
                    select label="Unit" name="time_unit" value={unit.unit}
                    onChange={(event) => {
                        const next = time_units.find(({ unit }) => unit === event.target.value)!;
                        onChange({ time_unit: next.unit, specific_time: next.defaultTime });
                    }}
                    {...showError('time_unit')}
                >
                    {time_units.map(({ unit }) => <MenuItem key={unit} value={unit}>{unit}</MenuItem>)}
                </TextField>
            </Grid>
            {/* The exact second doesn't matter to anyone */}
            {unit.timeLabel && <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                    label={unit.timeLabel} name="specific_time" value={job.specific_time ?? ''}
                    type={unit.unit === 'days' ? 'time' : 'text'}
                    onChange={(event) => onChange({ specific_time: event.target.value })}
                    slotProps={{ inputLabel: { shrink: true } }}
                    {...showError('specific_time', unit.timeHelp)}
                />
            </Grid>}
            <Grid size={12}>
                <TextField
                    select label="After an alert" name="continuous" value={job.continuous ? 1 : 0}
                    onChange={(event) => onChange({ continuous: Number(event.target.value) })}
                    {...showError('continuous')}
                >
                    <MenuItem value={0}>Stop the schedule</MenuItem>
                    <MenuItem value={1}>Keep checking until the stop date</MenuItem>
                </TextField>
            </Grid>
        </Grid>
    );
};
