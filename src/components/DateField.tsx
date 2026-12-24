import { useState } from 'react';
import dayjs, { Dayjs } from 'dayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { getLocalTodayDate } from '../constants/utils';

type DateFieldProps = {
    label: string;
    value: string; // YYYY-MM-DD, or empty
    error?: string;
    onChange: (value: string) => void;
};

export const DateField = ({ label, value, error, onChange }: DateFieldProps) => {
    // Kept here because a half-typed date can't be saved yet
    const [date, setDate] = useState<Dayjs | null>(value ? dayjs(value) : null);
    // A schedule being edited may have started already
    const [earliest] = useState(() => dayjs(value && value < getLocalTodayDate() ? value : getLocalTodayDate()));

    return (
        <DatePicker
            label={label}
            value={date}
            minDate={earliest}
            onChange={(next) => {
                setDate(next);
                onChange(next?.isValid() ? next.format('YYYY-MM-DD') : '');
            }}
            slotProps={{ textField: { fullWidth: true, helperText: error, ...(error ? { error: true } : {}) } }}
        />
    );
};
