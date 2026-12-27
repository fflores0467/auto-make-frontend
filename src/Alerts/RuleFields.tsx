import React from 'react';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Add from '@mui/icons-material/Add';
import Close from '@mui/icons-material/Close';
import { isViewing } from '../auth';
import { AlertField, AlertRule } from '../constants/types';

// A condition while it's being typed
export type DraftRule = { field: string; op: AlertRule['op']; value: string };

const OPS: Record<AlertField['type'], [AlertRule['op'], string][]> = {
    number: [['<=', 'is at most'], ['>=', 'is at least'], ['=', 'is exactly']],
    text: [['=', 'is'], ['!=', 'is not'], ['contains', 'contains']],
    boolean: [['=', 'is']],
};

export const newRule = (field: AlertField): DraftRule => ({ field: field.name, op: OPS[field.type][0][0], value: field.type === 'boolean' ? 'yes' : '' });

export const toDraft = ({ field, op, value }: AlertRule): DraftRule =>
    ({ field, op, value: typeof value === 'boolean' ? (value ? 'yes' : 'no') : String(value) });

export const isComplete = ({ field, value }: DraftRule, fields: AlertField[]) => {
    const type = fields.find(({ name }) => name === field)?.type;
    return type === 'number' ? /^-?\d+(\.\d+)?$/.test(value.trim()) : !!type && value.trim() !== '';
};

export const toRule = ({ field, op, value }: DraftRule, fields: AlertField[]): AlertRule => {
    const type = fields.find(({ name }) => name === field)?.type;
    return { field, op, value: type === 'number' ? Number(value) : type === 'boolean' ? value === 'yes' : value.trim() };
};

// Shows a unit where people expect it: $ before the number, others after
const unitProps = (unit?: string) => {
    const adornment = unit && <InputAdornment position={unit === '$' ? 'start' : 'end'}>{unit}</InputAdornment>;
    return unit === '$' ? { startAdornment: adornment } : { endAdornment: adornment };
};

type LimitFieldsProps = {
    fields: AlertField[];
    limits: Record<string, string>; // As typed, by field name
    onChange: (limits: Record<string, string>) => void;
};

// One box per field, for automations that compare prices
export const LimitFields: React.FC<LimitFieldsProps> = ({ fields, limits, onChange }) => (
    <Grid container spacing={2}>
        {fields.map((field) => {
            const { name, unit } = field;
            const value = limits[name] ?? '';
            const bad = value !== '' && !isComplete({ field: name, op: '<=', value }, fields);
            return (
                <Grid key={name} size={{ xs: 12, sm: 6 }}>
                    <TextField
                        size="small" disabled={isViewing} label={name} placeholder="Not watched" value={value}
                        error={bad} helperText={bad && 'Enter a number.'}
                        onChange={(event) => onChange({ ...limits, [name]: event.target.value.trim() })}
                        slotProps={{ inputLabel: { shrink: true }, htmlInput: { inputMode: 'decimal' }, input: unitProps(unit) }}
                    />
                </Grid>
            );
        })}
    </Grid>
);

type RuleFieldsProps = {
    fields: AlertField[];
    rules: DraftRule[];
    match: 'any' | 'all';
    onRules: (rules: DraftRule[]) => void;
    onMatch: (match: 'any' | 'all') => void;
};

// Conditions made of a field, a comparison and a value
export const RuleFields: React.FC<RuleFieldsProps> = ({ fields, rules, match, onRules, onMatch }) => {
    const change = (index: number, changes: Partial<DraftRule>) => onRules(rules.map((rule, i) => (i === index ? { ...rule, ...changes } : rule)));

    return (
        <Stack spacing={2} sx={{ alignItems: 'flex-start' }}>
            {rules.length > 1 && (
                <TextField select size="small" disabled={isViewing} label="Message me if" value={match} onChange={(event) => onMatch(event.target.value as 'any' | 'all')} sx={{ maxWidth: 260 }}>
                    <MenuItem value="any">any of these is true</MenuItem>
                    <MenuItem value="all">all of these are true</MenuItem>
                </TextField>
            )}
            {rules.map((rule, index) => {
                const field = fields.find(({ name }) => name === rule.field);
                const type = field?.type ?? 'text';
                const bad = type === 'number' && rule.value !== '' && !isComplete(rule, fields);
                return (
                    <Stack key={index} direction="row" spacing={1} sx={{ width: '100%', alignItems: 'flex-start' }}>
                        <Grid container spacing={1} sx={{ flexGrow: 1 }}>
                            <Grid size={{ xs: 12, sm: 5 }}>
                                <TextField
                                    select size="small" disabled={isViewing} label="Value" value={field ? rule.field : ''} error={!field} helperText={!field && 'No longer available.'}
                                    onChange={(event) => {
                                        const next = fields.find(({ name }) => name === event.target.value)!;
                                        // Keep what was typed when it still makes sense
                                        change(index, next.type === type ? { field: next.name } : newRule(next));
                                    }}
                                >
                                    {fields.map(({ name }) => <MenuItem key={name} value={name}>{name}</MenuItem>)}
                                </TextField>
                            </Grid>
                            <Grid size={{ xs: 6, sm: 3 }}>
                                <TextField select size="small" disabled={isViewing} label="Compare" value={rule.op} onChange={(event) => change(index, { op: event.target.value as DraftRule['op'] })}>
                                    {OPS[type].map(([op, label]) => <MenuItem key={op} value={op}>{label}</MenuItem>)}
                                </TextField>
                            </Grid>
                            <Grid size={{ xs: 6, sm: 4 }}>
                                {type === 'boolean' ? (
                                    <TextField select size="small" disabled={isViewing} label="Answer" value={rule.value} onChange={(event) => change(index, { value: event.target.value })}>
                                        <MenuItem value="yes">Yes</MenuItem>
                                        <MenuItem value="no">No</MenuItem>
                                    </TextField>
                                ) : (
                                    <TextField
                                        size="small" disabled={isViewing} label={type === 'number' ? 'Number' : 'Text'} value={rule.value}
                                        error={bad} helperText={bad && 'Enter a number.'}
                                        onChange={(event) => change(index, { value: event.target.value })}
                                        slotProps={{ htmlInput: { inputMode: type === 'number' ? 'decimal' : 'text', maxLength: 200 }, input: unitProps(field?.unit) }}
                                    />
                                )}
                            </Grid>
                        </Grid>
                        <IconButton disabled={isViewing} aria-label={`Remove condition ${index + 1}`} onClick={() => onRules(rules.filter((_, i) => i !== index))}><Close /></IconButton>
                    </Stack>
                );
            })}
            <Button startIcon={<Add />} disabled={isViewing || rules.length >= 50} onClick={() => onRules([...rules, newRule(fields[0])])}>Add a condition</Button>
        </Stack>
    );
};
