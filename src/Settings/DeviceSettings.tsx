import { useEffect, useState } from 'react';
import { describeError } from '../auth';
import { useInstall } from '../install';
import { Device, fetchDevices, getDeviceId, getPushStatus, PushStatus, refreshDevice, removeDevice, sendTest, turnOff, turnOn } from '../push';

import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

// Why this device can't turn them on, and what to do about it
const HELP: Partial<Record<PushStatus, React.ReactNode>> = {
    'install-first': (
        <>
            On an iPhone or iPad, add AutoMake to your Home Screen first. You need iOS 16.4 or newer.
            <Box component="ol" sx={{ pl: 2.5, my: 1 }}>
                <li>Open this page in Safari.</li>
                <li>Tap <strong>Share</strong>, then <strong>Add to Home Screen</strong>.</li>
                <li>Open AutoMake from its new icon and sign in.</li>
                <li>Come back to Settings and turn on notifications.</li>
            </Box>
        </>
    ),
    blocked: "Your browser is blocking notifications from AutoMake. Allow them in the browser's settings for this site, then reload the page.",
    unsupported: "This browser can't show notifications. Try Chrome, Edge or Firefox.",
};

// Which phones and computers get this person's notifications
export const DeviceSettings = () => {
    const install = useInstall();
    const [status, setStatus] = useState(getPushStatus);
    const [devices, setDevices] = useState<Device[] | null>(null); // null until loaded
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        let current = true;
        fetchDevices().then((found) => current && setDevices(found.devices)).catch((err) => current && setError(describeError(err)));
        return () => { current = false; };
    }, []);

    const run = async (action: () => Promise<string>) => {
        setBusy(true);
        setMessage('');
        setError('');
        try {
            setMessage(await action());
        } catch (err) {
            console.error(err);
            setError(err instanceof DOMException ? "Your browser couldn't turn on notifications. Check that they're allowed, then try again."
                : err instanceof Error && !('isAxiosError' in err) ? err.message : describeError(err));
        } finally {
            setStatus(getPushStatus());
            setBusy(false);
        }
    };

    const handleOn = () => run(async () => {
        const saved = await turnOn();
        if (!saved) return ''; // They said no, or closed the question
        setDevices(saved.devices);
        return 'Notifications are on. Send a test to check.';
    });

    const handleRemove = (id: number) => run(async () => {
        const here = id === getDeviceId();
        setDevices((here ? await turnOff() : await removeDevice(id)).devices);
        return here ? 'Notifications are off on this device.' : 'Device removed.';
    });

    const handleTest = () => run(async () => {
        const sent = await sendTest().catch(async (err) => {
            // The API may have just removed a device that stopped working, maybe this one
            await refreshDevice().then(fetchDevices).then((found) => setDevices(found.devices)).catch(() => { });
            throw err;
        });
        return `Test sent to ${sent} ${sent === 1 ? 'device' : 'devices'}. It should arrive in a few seconds.`;
    });

    return (
        <Card data-unsaved={busy}>
            <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
                <Typography variant="h2" gutterBottom>Notifications</Typography>
                <Typography color="text.secondary" sx={{ mb: 2 }}>
                    Turn them on for each phone and computer that should get your alerts. They arrive even when AutoMake is closed.
                </Typography>
                <Stack spacing={2}>
                    {HELP[status] && <Alert severity={status === 'blocked' ? 'warning' : 'info'}>{HELP[status]}</Alert>}
                    {!!devices?.length && (
                        <Stack component="ul" divider={<Divider component="li" aria-hidden />} sx={{ listStyle: 'none', p: 0, m: 0 }}>
                            {devices.map(({ id, name, created_at }) => {
                                const here = id === getDeviceId();
                                return (
                                    <Stack key={id} component="li" direction="row" spacing={1} sx={{ py: 1, justifyContent: 'space-between', alignItems: 'center' }}>
                                        <Box sx={{ minWidth: 0 }}>
                                            <Typography sx={{ overflowWrap: 'anywhere' }}>{name}</Typography>
                                            <Typography variant="body2" color="text.secondary">
                                                {here ? 'This device' : `Added ${new Date(created_at).toLocaleDateString()}`}
                                            </Typography>
                                        </Box>
                                        <Button size="small" color="error" disabled={busy} aria-label={here ? undefined : `Remove ${name}`} onClick={() => handleRemove(id)}>
                                            {here ? 'Turn off' : 'Remove'}
                                        </Button>
                                    </Stack>
                                );
                            })}
                        </Stack>
                    )}
                    <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
                        {status === 'off' && <Button variant="contained" disabled={busy} onClick={handleOn}>Turn on notifications</Button>}
                        {!!devices?.length && <Button variant="outlined" disabled={busy} onClick={handleTest}>Send a test</Button>}
                        {install && <Button disabled={busy} onClick={install}>Install the app</Button>}
                    </Stack>
                    {message && <Alert severity="success" role="status">{message}</Alert>}
                    {error && <Alert severity="error">{error}</Alert>}
                </Stack>
            </CardContent>
        </Card>
    );
};
