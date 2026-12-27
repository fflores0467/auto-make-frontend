import React, { FormEvent, useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { AlertEvent, AlertSettings, Automation, Job } from '../constants/types';
import { isViewing } from '../auth';
import { useAlert } from '../hooks/apiHooks';
import { formatDate, formatLabel, formatValue, NO_ALERT, parseAlertFields, parseJobArguments } from '../constants/utils';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CardContent from '@mui/material/CardContent';
import Checkbox from '@mui/material/Checkbox';
import Chip from '@mui/material/Chip';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormGroup from '@mui/material/FormGroup';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import { Loading } from '../components/Loading';
import { ScheduleBox } from '../components/ScheduleBox';
import { scheduleAnchor } from '../hooks/useLinked';
import { DraftRule, isComplete, LimitFields, newRule, RuleFields, toDraft, toRule } from './RuleFields';

type Draft = {
    on: AlertEvent[];
    match: 'any' | 'all';
    simple: boolean; // One box per field instead of custom conditions
    limits: Record<string, string>;
    rules: DraftRule[];
};

const makeDraft = (alert: AlertSettings, limits: boolean): Draft => {
    const names = alert.rules.map(({ field }) => field);
    // Boxes can only show one "at most" per field, where any of them counts
    const fits = alert.match === 'any' && alert.rules.every(({ op }) => op === '<=') && new Set(names).size === names.length;
    return {
        on: alert.on,
        match: alert.match,
        simple: limits && fits,
        limits: fits ? Object.fromEntries(alert.rules.map(({ field, value }) => [field, String(value)])) : {},
        rules: alert.rules.map(toDraft),
    };
};

export const AlertForm: React.FC<{ job: Job; automation?: Automation; onSaved: () => void }> = ({ job, automation, onSaved }) => {
    const { alert, saving, error, save } = useAlert(job.id);
    const [draft, setDraft] = useState<Draft | null>(null);
    const [changed, setChanged] = useState(false); // Since it was last saved
    const [message, setMessage] = useState('');
    const available = parseAlertFields(automation?.criteria);
    const fields = available?.fields ?? [];
    const hasLimits = !!available?.limits;

    // Show the saved alert once it loads, and again after each save
    useEffect(() => {
        if (!alert) return;
        setDraft(makeDraft(alert, hasLimits));
        setChanged(false);
    }, [alert, hasLimits]);

    const change = (changes: Partial<Draft>) => {
        setMessage('');
        setChanged(true);
        setDraft((last) => last && { ...last, ...changes });
    };

    const isOn = !!alert && alert.on.length > 0;
    const wants = (event: AlertEvent) => !!draft?.on.includes(event);
    const limitRules = (limits: Record<string, string>): DraftRule[] =>
        Object.entries(limits).filter(([, value]) => value !== '').map(([field, value]) => ({ field, op: '<=', value }));

    // Conditions only count while "It finds a match" is ticked
    const rules = !draft || !wants('match') ? [] : draft.simple ? limitRules(draft.limits) : draft.rules;
    const ready = !!draft && draft.on.length > 0 && (!wants('match') || rules.length > 0) && rules.every((rule) => isComplete(rule, fields));

    const handleSave = async (next: AlertSettings) => {
        setMessage('');
        if (await save(next)) {
            setMessage(next.on.length > 0 ? 'Alert saved.' : 'Alert turned off.');
            if (next.on.length > 0) onSaved();
        }
    };

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();
        if (draft && ready) {
            handleSave({ on: draft.on, match: draft.simple ? 'any' : draft.match, rules: rules.map((rule) => toRule(rule, fields)) });
        }
    };

    const handleSimple = (simple: boolean) => {
        if (!draft) return;
        // Carry the limits over, so switching isn't starting again
        const carried = limitRules(draft.limits);
        change(simple || draft.rules.length > 0 ? { simple } : { simple, rules: carried.length > 0 ? carried : [newRule(fields[0])] });
    };

    const renderEvent = (event: AlertEvent, label: string, help: string) => (
        <FormControlLabel
            sx={{ alignItems: 'flex-start', mb: 1 }}
            control={
                <Checkbox
                    disabled={isViewing}
                    checked={wants(event)} sx={{ pt: 0 }}
                    onChange={({ target }) => {
                        const on = target.checked ? [...draft!.on, event] : draft!.on.filter((item) => item !== event);
                        const startRules = event === 'match' && target.checked && !draft!.simple && draft!.rules.length === 0;
                        change({ on, ...(startRules && { rules: [newRule(fields[0])] }) });
                    }}
                />
            }
            label={<>{label}<Typography variant="body2" color="text.secondary">{help}</Typography></>}
        />
    );

    const renderForm = () => {
        if (!available) return <Typography color="text.secondary">Alerts aren't available for this automation yet.</Typography>;
        if (!draft) return !error && <Loading />;
        return (
            <>
                <Typography sx={{ fontWeight: 600, mb: 1 }}>Message me when</Typography>
                <FormGroup>
                    {fields.length > 0 && renderEvent('match', 'It finds a match', 'Your conditions are met')}
                    {wants('match') && (
                        <Box sx={{ pl: { sm: 4 }, pt: 1, pb: 3 }}>
                            {hasLimits && (
                                <ToggleButtonGroup
                                    exclusive disabled={isViewing} size="small" color="primary" aria-label="Kind of conditions" sx={{ mb: 2 }}
                                    value={draft.simple} onChange={(_, simple: boolean | null) => simple !== null && handleSimple(simple)}
                                >
                                    <ToggleButton value={true}>Price limits</ToggleButton>
                                    <ToggleButton value={false}>Custom</ToggleButton>
                                </ToggleButtonGroup>
                            )}
                            {draft.simple ? (
                                <>
                                    <Typography variant="body2" sx={{ mb: 2 }}>Enter the most you'd pay. A price at or below it is a match.</Typography>
                                    <LimitFields fields={fields} limits={draft.limits} onChange={(limits) => change({ limits })} />
                                </>
                            ) : (
                                <RuleFields fields={fields} rules={draft.rules} match={draft.match} onRules={(rules) => change({ rules })} onMatch={(match) => change({ match })} />
                            )}
                        </Box>
                    )}
                    {renderEvent('success', 'It finishes', 'Every time it runs without problems, whatever the result')}
                    {renderEvent('failure', "It isn't working", job.time_unit === 'days' ? 'Once, when a run fails' : 'Once, after 3 failed runs in a row')}
                </FormGroup>
                {(wants('match') || wants('success')) && (
                    <Typography variant="body2" color="text.secondary" sx={{ my: 2 }}>
                        {job.continuous
                            ? `Keeps running until ${formatDate(job.end_date)}.${wants('match') ? " You won't hear about the same match twice." : ''}`
                            : `The schedule stops after ${!wants('success') ? 'the first match' : wants('match') ? 'the first match or finish' : 'it first finishes'}.`}
                    </Typography>
                )}
                <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                    <Button type="submit" variant="contained" loading={saving} disabled={!ready || isViewing}>Save alert</Button>
                    {isOn && <Button color="error" disabled={saving || isViewing} onClick={() => handleSave(NO_ALERT)}>Turn off</Button>}
                </Stack>
            </>
        );
    };

    const details = Object.entries(parseJobArguments(job.arguments)).map(([key, value]) => `${formatLabel(key)}: ${formatValue(value)}`).join(' \u00b7 ');

    return (
        <ScheduleBox id={job.id}>
            <CardContent component="form" noValidate onSubmit={handleSubmit} data-unsaved={changed || saving}>
                <Stack direction="row" spacing={1} sx={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <Typography variant="h2" sx={{ overflowWrap: 'anywhere' }}>{job.name}</Typography>
                    {alert && available && (
                        <Chip size="small" color={isOn && job.active ? 'success' : 'default'} label={!isOn ? 'No alert' : job.active ? 'Alert on' : 'Paused'} />
                    )}
                </Stack>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>{details}</Typography>
                {!job.active && (
                    <Alert severity="warning" sx={{ mb: 2 }}>
                        This schedule has stopped, so it won't send alerts. To restart it, edit and save it in{' '}
                        <Link component={RouterLink} to={`/manage#${scheduleAnchor(job.id)}`} color="inherit">My schedules</Link>.
                    </Alert>
                )}
                {renderForm()}
                {message && <Alert severity="success" role="status" sx={{ mt: 2 }}>{message}</Alert>}
                {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
            </CardContent>
        </ScheduleBox>
    );
};
