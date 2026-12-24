import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import CheckCircleOutline from '@mui/icons-material/CheckCircleOutline';
import ErrorOutline from '@mui/icons-material/ErrorOutline';
import EventRepeat from '@mui/icons-material/EventRepeat';
import NotificationsActiveOutlined from '@mui/icons-material/NotificationsActiveOutlined';
import OpenInNew from '@mui/icons-material/OpenInNew';
import Tune from '@mui/icons-material/Tune';
import { AlertEvent, Message } from '../constants/types';
import { parseBody } from '../constants/utils';
import { messageAnchor, scheduleAnchor, useIsLinked } from '../hooks/useLinked';

const ICONS: Record<AlertEvent, React.ReactNode> = {
    match: <NotificationsActiveOutlined color="primary" />,
    success: <CheckCircleOutline color="action" />,
    failure: <ErrorOutline color="error" />,
};

const SHORT = 4; // Longer lists start folded

const formatTime = (time: number) => new Date(time).toLocaleTimeString(undefined, { timeStyle: 'short' });

// One message, with links to where it came from
export const MessageItem: React.FC<{ message: Message; isNew: boolean }> = ({ message, isNew }) => {
    const linked = useIsLinked(messageAnchor(message.id));
    const [opened, setOpen] = useState<boolean | null>(null); // Null until they choose
    const open = opened ?? linked;
    const { found, note } = parseBody(message);
    const folds = found.length > SHORT + 1; // Hiding a single line would save nothing
    const shown = folds && !open ? found.slice(0, SHORT) : found;

    return (
        <Box component="article" id={messageAnchor(message.id)} sx={{ display: 'flex', gap: 1.5, p: 2, scrollMarginTop: 80, ...(linked && { boxShadow: 'inset 4px 0 var(--mui-palette-primary-main)' }) }}>
            <Box aria-hidden sx={{ flexShrink: 0 }}>{ICONS[message.event]}</Box>
            <Box sx={{ minWidth: 0, flexGrow: 1 }}>
                <Stack direction="row" spacing={1} sx={{ alignItems: 'baseline' }}>
                    <Typography component="h3" sx={{ fontWeight: 600, overflowWrap: 'anywhere', flexGrow: 1 }}>{message.title}</Typography>
                    <Typography component="time" dateTime={new Date(message.created_at).toISOString()} variant="body2" color="text.secondary" noWrap sx={{ flexShrink: 0 }}>
                        {formatTime(message.created_at)}
                    </Typography>
                    {isNew && <Box role="img" aria-label="New" sx={{ flexShrink: 0, alignSelf: 'center', width: 8, height: 8, borderRadius: '50%', bgcolor: 'primary.main' }} />}
                </Stack>
                <Box sx={{ mt: 1 }}>
                    {shown.map(([name, value], index) => (
                        <Stack key={index} direction="row" spacing={2} sx={{ justifyContent: 'space-between', py: 0.25 }}>
                            <Typography variant="body2" sx={{ overflowWrap: 'anywhere' }}>{name}</Typography>
                            {value !== null && <Typography variant="body2" sx={{ flexShrink: 0, maxWidth: '60%', fontWeight: 600, textAlign: 'right', overflowWrap: 'anywhere' }}>{value}</Typography>}
                        </Stack>
                    ))}
                </Box>
                {folds && (
                    <Button size="small" aria-expanded={open} onClick={() => setOpen(!open)} sx={{ ml: -0.5 }}>
                        {open ? 'Show less' : `Show ${found.length - SHORT} more`}
                    </Button>
                )}
                {note && <Typography variant="body2" color="text.secondary" sx={{ mt: 1, whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>{note}</Typography>}
                {(message.url || message.job_id) && (
                    <Stack direction="row" useFlexGap sx={{ flexWrap: 'wrap', columnGap: 1, mt: 1, ml: -0.5 }}>
                        {message.url && (
                            <Button href={message.url} target="_blank" rel="noreferrer" size="small" startIcon={<OpenInNew />}>
                                {message.url_title ?? 'Open link'}
                            </Button>
                        )}
                        {message.job_id && (
                            <>
                                <Button component={Link} to={`/manage#${scheduleAnchor(message.job_id)}`} size="small" startIcon={<EventRepeat />}>Schedule</Button>
                                <Button component={Link} to={`/alerts#${scheduleAnchor(message.job_id)}`} size="small" startIcon={<Tune />}>Alert</Button>
                            </>
                        )}
                    </Stack>
                )}
            </Box>
        </Box>
    );
};
