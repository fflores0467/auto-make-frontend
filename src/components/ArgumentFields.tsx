import React from 'react';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormHelperText from '@mui/material/FormHelperText';
import Grid from '@mui/material/Grid';
import TextField from '@mui/material/TextField';
import { formatLabel } from '../constants/utils';
import { DateField } from './DateField';

type ArgumentFieldsProps = {
    parameters: Record<string, string>; // Type of each setting, by name
    values: Record<string, string>;
    errors: Record<string, string>;
    onChange: (values: Record<string, string>) => void;
};

// An automation's own settings, e.g. the dates and guests for a hotel search
export const ArgumentFields: React.FC<ArgumentFieldsProps> = ({ parameters, values, errors, onChange }) => {
    const set = (field: string, value: string) => onChange({ ...values, [field]: value });

    return (
        <Grid container spacing={2.5}>
            {Object.entries(parameters).map(([field, type]) => (
                <Grid key={field} size={type === 'checkbox' ? 12 : { xs: type === 'number' ? 6 : 12, sm: 6 }}>
                    {type === 'checkbox' ? (
                        <>
                            <FormControlLabel
                                label={formatLabel(field)}
                                control={
                                    <Checkbox
                                        name={field}
                                        checked={values[field] === 'yes'}
                                        onChange={(event) => set(field, event.target.checked ? 'yes' : 'no')}
                                    />
                                }
                            />
                            {field === 'annual pass rate' && (
                                <FormHelperText sx={{ mt: 0 }}>
                                    Only tick this if you have a Universal Annual Pass. Otherwise you may see prices you can't book.
                                </FormHelperText>
                            )}
                        </>
                    ) : type === 'date' ? (
                        <DateField label={formatLabel(field)} value={values[field] ?? ''} error={errors[field]} onChange={(value) => set(field, value)} />
                    ) : (
                        <TextField
                            label={formatLabel(field)} name={field} type={type} value={values[field] ?? ''}
                            onChange={(event) => set(field, event.target.value)}
                            slotProps={{ htmlInput: type === 'number' ? { min: 0 } : {} }}
                            error={!!errors[field]} helperText={errors[field]}
                        />
                    )}
                </Grid>
            ))}
        </Grid>
    );
};
