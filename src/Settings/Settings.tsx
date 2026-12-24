import { FormEvent, useState } from 'react';
import axios from 'axios';
import { useDispatch, useSelector } from 'react-redux';
import { describeError } from '../auth';
import { setUserState } from '../features/login/userSlice';
import type { AppDispatch, RootState } from '../store';

import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Link from '@mui/material/Link';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { Page } from '../components/Page';

const url = `${import.meta.env.REACT_APP_API_BASE_URL}/me/pushover`;

// Where someone's price alerts are sent
export const Settings = () => {
    const dispatch = useDispatch<AppDispatch>();
    const user = useSelector((state: RootState) => state.user);
    const [key, setKey] = useState('');
    const [device, setDevice] = useState(user.device ?? '');
    const [devices, setDevices] = useState<string[]>(user.device ? [user.device] : []);
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [confirming, setConfirming] = useState(false);

    const run = async (action: () => Promise<string>) => {
        setBusy(true);
        setMessage('');
        setError('');
        try {
            setMessage(await action());
        } catch (err) {
            setError(describeError(err));
        } finally {
            setBusy(false);
        }
    };

    const show = ({ user: saved, devices: found }: { user: typeof user; devices: string[] }) => {
        dispatch(setUserState(saved));
        setDevice(saved.device ?? '');
        setDevices(found);
        setKey('');
    };

    const handleSave = (event: FormEvent) => {
        event.preventDefault();
        run(async () => {
            // A new key can belong to another account, so its devices aren't known yet
            const { data } = await axios.put(url, key ? { key } : { device });
            show(data.data);
            return key ? 'Key saved. Pick a device, or keep all of them.' : 'Saved.';
        });
    };

    const handleTest = () => run(async () => {
        await axios.post(`${url}/test`);
        return 'Test sent. It should reach your phone in a few seconds.';
    });

    const handleRemove = () => {
        setConfirming(false);
        run(async () => {
            show((await axios.delete(url)).data.data);
            return 'Pushover key removed.';
        });
    };

    return (
        <Page title="Settings" description={`Signed in as ${user.username} (${user.email})`}>
            <Card>
                <CardContent component="form" noValidate onSubmit={handleSave} sx={{ p: { xs: 2, sm: 3 } }}>
                    <Typography variant="h2" gutterBottom>Alerts on your phone</Typography>
                    <Typography color="text.secondary" sx={{ mb: 3 }}>
                        Alerts arrive through <Link href="https://pushover.net" target="_blank" rel="noreferrer">Pushover</Link>.
                        Install it, create an account, then copy your user key from its main screen.
                    </Typography>
                    <Stack spacing={2.5}>
                        {!user.pushover && user.is_admin && (
                            <Alert severity="info">Until you save a key, your alerts use the Pushover account set up on the server.</Alert>
                        )}
                        <TextField
                            label="Pushover user key"
                            placeholder={user.pushover ? `Saved, ends in ${user.pushover.ending}` : '30 letters and numbers'}
                            value={key}
                            onChange={(event) => setKey(event.target.value.trim())}
                            slotProps={{ inputLabel: { shrink: true }, htmlInput: { autoComplete: 'off', spellCheck: false } }}
                        />
                        {user.pushover && !key && (
                            <TextField
                                select label="Send to" value={device} onChange={(event) => setDevice(event.target.value)}
                                helperText="To find a new phone, enter your key again."
                                slotProps={{ inputLabel: { shrink: true }, select: { displayEmpty: true } }}
                            >
                                <MenuItem value="">All my devices</MenuItem>
                                {devices.map((name) => <MenuItem key={name} value={name}>{name}</MenuItem>)}
                            </TextField>
                        )}
                        <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
                            <Button type="submit" variant="contained" disabled={busy || (!key && (!user.pushover || device === (user.device ?? '')))}>Save</Button>
                            {user.pushover && (
                                <>
                                    <Button variant="outlined" disabled={busy} onClick={handleTest}>Send a test</Button>
                                    <Button color="error" disabled={busy} onClick={() => setConfirming(true)}>Remove</Button>
                                </>
                            )}
                        </Stack>
                        {message && <Alert severity="success" role="status">{message}</Alert>}
                        {error && <Alert severity="error">{error}</Alert>}
                    </Stack>
                </CardContent>
            </Card>
            <ConfirmDialog
                open={confirming}
                title="Remove your Pushover key?"
                text={user.is_admin ? 'Your alerts will use the Pushover account set up on the server.' : 'Your price alerts will stop.'}
                confirmLabel="Remove"
                onConfirm={handleRemove}
                onClose={() => setConfirming(false)}
            />
        </Page>
    );
};
