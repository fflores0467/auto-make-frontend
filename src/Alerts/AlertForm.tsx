import React, { FormEvent, useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { AlertCriteria, Job } from '../constants/types';
import { useAlert } from '../hooks/apiHooks';
import { formatDate, formatLabel, formatValue, parseJobArguments } from '../constants/utils';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import InputAdornment from '@mui/material/InputAdornment';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { Loading } from '../components/Loading';

const isValid = (price: string) => /^[1-9]\d*$/.test(price);

export const AlertForm: React.FC<{ job: Job; options: string[] }> = ({ job, options }) => {
    const { criteria, saving, error, save } = useAlert(job.id);
    const [prices, setPrices] = useState<Record<string, string>>({}); // As typed, by hotel name
    const [message, setMessage] = useState('');

    // Show the saved alert once it loads, and again after each save
    useEffect(() => {
        if (criteria) {
            setPrices(Object.fromEntries(Object.entries(criteria).map(([name, price]) => [name, String(price)])));
        }
    }, [criteria]);

    const entered = Object.entries(prices).filter(([, price]) => price !== '');
    const invalid = entered.some(([, price]) => !isValid(price));
    const isOn = criteria !== null && Object.keys(criteria).length > 0;

    const handleSave = async (next: AlertCriteria) => {
        setMessage('');
        if (await save(next)) {
            setMessage(Object.keys(next).length > 0 ? 'Alert saved.' : 'Alert turned off.');
        }
    };

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();
        handleSave(Object.fromEntries(entered.map(([name, price]) => [name, Number(price)])));
    };

    const details = Object.entries(parseJobArguments(job.arguments)).map(([key, value]) => `${formatLabel(key)}: ${formatValue(value)}`).join(' \u00b7 ');

    return (
        <Card id={`schedule-${job.id}`} sx={{ scrollMarginTop: 80 }}>
            <CardContent component="form" noValidate onSubmit={handleSubmit}>
                <Stack direction="row" spacing={1} sx={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <Typography variant="h2" sx={{ overflowWrap: 'anywhere' }}>{job.name}</Typography>
                    {criteria && options.length > 0 && (
                        <Chip size="small" color={isOn && job.active ? 'success' : 'default'} label={!isOn ? 'No alert' : job.active ? 'Alert on' : 'Paused'} />
                    )}
                </Stack>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>{details}</Typography>
                {!job.active && (
                    <Alert severity="warning" sx={{ mb: 2 }}>
                        This schedule has stopped, so it won't send alerts. To restart it, edit and save it in{' '}
                        <Link component={RouterLink} to="/manage" color="inherit">My schedules</Link>.
                    </Alert>
                )}
                {options.length === 0 ? (
                    <Typography color="text.secondary">Alerts aren't available for this automation yet.</Typography>
                ) : criteria ? (
                    <>
                        <Typography variant="body2" sx={{ mb: 2 }}>
                            Enter the most you'd pay. You'll get a message when a price is at or below it.
                        </Typography>
                        <Grid container spacing={2}>
                            {options.map((name) => {
                                const bad = !!prices[name] && !isValid(prices[name]);
                                return (
                                    <Grid key={name} size={{ xs: 12, sm: 6 }}>
                                        <TextField
                                            size="small"
                                            label={name}
                                            placeholder="Not watched"
                                            value={prices[name] ?? ''}
                                            error={bad}
                                            helperText={bad && 'Enter a whole number above 0.'}
                                            onChange={(event) => {
                                                setMessage('');
                                                setPrices({ ...prices, [name]: event.target.value.trim() });
                                            }}
                                            slotProps={{
                                                inputLabel: { shrink: true },
                                                htmlInput: { inputMode: 'numeric' },
                                                input: { startAdornment: <InputAdornment position="start">$</InputAdornment> },
                                            }}
                                        />
                                    </Grid>
                                );
                            })}
                        </Grid>
                        <Typography variant="body2" color="text.secondary" sx={{ my: 2 }}>
                            {job.continuous
                                ? `Messages you each time a price newly qualifies or gets cheaper, until ${formatDate(job.end_date)}.`
                                : 'Messages you once, then the schedule stops.'}
                        </Typography>
                        <Stack direction="row" spacing={1}>
                            <Button type="submit" variant="contained" loading={saving} disabled={invalid || entered.length === 0}>Save alert</Button>
                            {isOn && <Button color="error" disabled={saving} onClick={() => handleSave({})}>Turn off</Button>}
                        </Stack>
                    </>
                ) : !error && <Loading />}
                {message && <Alert severity="success" role="status" sx={{ mt: 2 }}>{message}</Alert>}
                {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
            </CardContent>
        </Card>
    );
};
