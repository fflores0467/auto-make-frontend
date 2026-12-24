import { useState } from 'react';
import dayjs, { Dayjs } from 'dayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { getLocalTodayDate } from '../constants/utils';
import { useToday } from '../hooks/useToday';

type DateFieldProps = {
    label: string;
    value: string; // YYYY-MM-DD, or empty
    error?: string;
    help?: string; // Shown when there's no error
    earliest?: string; // YYYY-MM-DD. Today if it's left out
    disabled?: boolean;
    onChange: (value: string) => void;
};

// Starts again each day, to show that day's suggestion and stop offering the day before
export const DateField = (props: DateFieldProps) => {
    const today = useToday();
    return <DateInput key={today} {...props} />;
};

const DateInput = ({ label, value, error, help, earliest: limit, disabled, onChange }: DateFieldProps) => {
    // Kept here because a half-typed date can't be saved yet
    const [date, setDate] = useState<Dayjs | null>(value ? dayjs(value) : null);
    // A schedule being edited may have started already
    const [earliest] = useState(() => dayjs(limit ?? (value && value < getLocalTodayDate() ? value : getLocalTodayDate())));

    return (
        <DatePicker
            label={label}
            value={date}
            minDate={earliest}
            disabled={disabled}
            onChange={(next) => {
                setDate(next);
                onChange(next?.isValid() ? next.format('YYYY-MM-DD') : '');
            }}
            slotProps={{ textField: { fullWidth: true, helperText: error ?? help, ...(error ? { error: true } : {}) } }}
        />
    );
};
