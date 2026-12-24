import React from 'react';
import Card from '@mui/material/Card';
import { scheduleAnchor, useIsLinked } from '../hooks/useLinked';

// The card around a schedule or its alert. A link can open the page at it, which outlines it
export const ScheduleBox: React.FC<{ id: number; children: React.ReactNode }> = ({ id, children }) => {
    const linked = useIsLinked(scheduleAnchor(id));
    return (
        <Card id={scheduleAnchor(id)} sx={{ scrollMarginTop: 80, ...(linked && { borderColor: 'primary.main' }) }}>
            {children}
        </Card>
    );
};
