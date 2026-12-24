import React from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import { describeError } from '../auth';
import type { PushStatus } from '../push';

// Why this device can't turn on notifications, and what to do about it
const HELP: Partial<Record<PushStatus, React.ReactNode>> = {
    'install-first': (
        <>
            On an iPhone or iPad, add AutoMake to your Home Screen first. You need iOS 16.4 or newer.
            <Box component="ol" sx={{ pl: 2.5, my: 1 }}>
                <li>Open this page in Safari.</li>
                <li>Tap <strong>Share</strong>, then <strong>Add to Home Screen</strong>.</li>
                <li>Open AutoMake from its new icon and sign in.</li>
                <li>Go to Settings and turn on notifications.</li>
            </Box>
        </>
    ),
    blocked: "Your browser is blocking notifications from AutoMake. Allow them in the browser's settings for this site, then reload the page.",
    unsupported: "This browser can't show notifications. Try Chrome, Edge or Firefox.",
};

export const PushHelp = ({ status }: { status: PushStatus }) =>
    HELP[status] ? <Alert severity={status === 'blocked' ? 'warning' : 'info'}>{HELP[status]}</Alert> : null;

export const describePushError = (err: unknown) =>
    err instanceof DOMException ? "Your browser couldn't turn on notifications. Check that they're allowed, then try again."
        : err instanceof Error && !('isAxiosError' in err) ? err.message : describeError(err);
