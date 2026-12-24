import { useState } from 'react';
import axios from 'axios';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { describeError } from '../auth';
import { setUserState } from '../features/login/userSlice';
import type { AppDispatch, RootState } from '../store';

import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { Page } from '../components/Page';
import { DeviceSettings } from './DeviceSettings';

export const Settings = () => {
    const user = useSelector((state: RootState) => state.user);

    return (
        <Page title="Settings" description={`Signed in as ${user.username} (${user.email})`}>
            <Stack spacing={2}>
                <DeviceSettings />
                {(user.pushover || user.is_admin) && <Pushover />}
                {user.is_admin && (
                    <Card sx={{ display: { md: 'none' } }}> {/* Computers have it in the top bar */}
                        <CardContent sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Typography variant="h2">Users</Typography>
                            <Button component={Link} to="/users">Manage users</Button>
                        </CardContent>
                    </Card>
                )}
            </Stack>
        </Page>
    );
};

// How messages were sent before. It goes away once everyone has turned on notifications
const Pushover = () => {
    const dispatch = useDispatch<AppDispatch>();
    const user = useSelector((state: RootState) => state.user);
    const [confirming, setConfirming] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');

    const handleRemove = async () => {
        setBusy(true);
        setError('');
        try {
            dispatch(setUserState((await axios.delete(`${import.meta.env.REACT_APP_API_BASE_URL}/me/pushover`)).data.data.user));
            setConfirming(false);
        } catch (err) {
            setError(describeError(err));
        } finally {
            setBusy(false);
        }
    };

    return (
        <Card>
            <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
                <Typography variant="h2" gutterBottom>Pushover is going away</Typography>
                <Typography color="text.secondary">
                    Your alerts only use {user.pushover ? 'your Pushover account' : "the server's Pushover account"} while no device is turned on above.
                    Turn on your phone before your computer, so you don't miss one.
                </Typography>
                {user.pushover && <Button color="error" sx={{ mt: 1, ml: -1 }} onClick={() => setConfirming(true)}>Remove my key</Button>}
            </CardContent>
            <ConfirmDialog
                open={confirming}
                title="Remove your Pushover key?"
                text="Your alerts will only go to the devices you've turned on, and to the Notifications page."
                confirmLabel="Remove"
                busy={busy}
                error={error}
                onConfirm={handleRemove}
                onClose={() => { setConfirming(false); setError(''); }}
            />
        </Card>
    );
};
