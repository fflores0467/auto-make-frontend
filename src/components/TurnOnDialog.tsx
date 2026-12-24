import React, { useState } from 'react';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import Stack from '@mui/material/Stack';
import { describePushError, PushHelp } from './PushHelp';
import { getPushStatus, turnOn } from '../push';

type TurnOnDialogProps = {
    open: boolean;
    done: string; // What they just did, which comes first in the text
    onDone: () => void;
    onClose: () => void;
};

// Offers to turn on notifications when there's an alert that none of someone's devices would get.
// It comes before the browser's own question, because saying no to that one is hard to undo
export const TurnOnDialog: React.FC<TurnOnDialogProps> = ({ open, done, onDone, onClose }) => {
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const status = getPushStatus();
    const canTurnOn = status === 'off' || status === 'on';

    const handleOn = async () => {
        setBusy(true);
        setError('');
        try {
            if (await turnOn()) onDone(); // If they said no, this now shows how to allow them
        } catch (err) {
            console.error(err);
            setError(describePushError(err));
        } finally {
            setBusy(false);
        }
    };

    return (
        <Dialog open={open} onClose={busy ? undefined : onClose} fullWidth maxWidth="xs" aria-labelledby="turn-on-title" aria-describedby="turn-on-text">
            <DialogTitle id="turn-on-title">{canTurnOn ? 'Turn on notifications?' : 'Notifications are off'}</DialogTitle>
            <DialogContent>
                <Stack spacing={2}>
                    <DialogContentText id="turn-on-text">
                        {done}, but none of your devices get notifications yet.
                        {canTurnOn && ' Turn them on to get alerts here, even when AutoMake is closed.'}
                    </DialogContentText>
                    <PushHelp status={status} />
                    {error && <Alert severity="error">{error}</Alert>}
                </Stack>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose} disabled={busy}>{canTurnOn ? 'Not now' : 'Close'}</Button>
                {canTurnOn && <Button onClick={handleOn} loading={busy} variant="contained">Turn on</Button>}
            </DialogActions>
        </Dialog>
    );
};
