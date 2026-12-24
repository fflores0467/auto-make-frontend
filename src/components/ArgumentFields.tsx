import React from 'react';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormHelperText from '@mui/material/FormHelperText';
import Grid from '@mui/material/Grid';
import TextField from '@mui/material/TextField';
import { formatLabel, formatNights, getCheckout, getNights } from '../constants/utils';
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
    // Nights after a check-in are picked as a check-out date. Moving the check-in moves the check-out too
    const isCheckout = (field: string) => field === 'nights' && parameters.checkin === 'date';
    const { checkin = '', nights = '' } = values;

    return (
        <Grid container spacing={2.5}>
            {Object.entries(parameters).map(([field, type]) => (
                <Grid key={field} size={type === 'checkbox' ? 12 : { xs: type === 'number' && !isCheckout(field) ? 6 : 12, sm: 6 }}>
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
                    ) : isCheckout(field) ? (
                        <DateField
                            key={checkin} // Shows the new date when the check-in changes
                            label="Check-out"
                            value={getCheckout(checkin, nights)}
                            earliest={checkin ? getCheckout(checkin, '1') : undefined}
                            disabled={!checkin}
                            error={checkin && errors[field] ? 'Choose a date after the check-in.' : undefined}
                            help={!checkin ? 'Choose a check-in first' : nights ? formatNights(nights) : undefined}
                            onChange={(checkout) => set(field, getNights(checkin, checkout))}
                        />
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
