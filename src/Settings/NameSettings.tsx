import { FormEvent, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { changeName, describeError, isViewing } from '../auth';
import { setUserState } from '../features/login/userSlice';
import type { AppDispatch, RootState } from '../store';

import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

// Lets people change the name they were invited with
export const NameSettings = () => {
    const user = useSelector((state: RootState) => state.user);
    const dispatch = useDispatch<AppDispatch>();
    const [name, setName] = useState(user.username);
    const [busy, setBusy] = useState(false);
    const [saved, setSaved] = useState(false);
    const [error, setError] = useState('');
    const next = name.trim();

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        setBusy(true);
        setSaved(false);
        setError('');
        try {
            const changed = await changeName(next);
            dispatch(setUserState(changed));
            setName(changed.username);
            setSaved(true);
        } catch (err) {
            setError(describeError(err));
        } finally {
            setBusy(false);
        }
    };

    return (
        <Card>
            <CardContent component="form" onSubmit={handleSubmit} data-unsaved={busy || name !== user.username} sx={{ p: { xs: 2, sm: 3 } }}>
                <Typography variant="h2" gutterBottom>Your name</Typography>
                <Typography color="text.secondary" sx={{ mb: 2 }}>
                    Shown at the top of the page and in the owner's list of users.
                </Typography>
                <Stack spacing={2}>
                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                        <TextField
                            label="Name" size="small" required autoComplete="nickname" value={name} disabled={busy || isViewing}
                            onChange={(event) => { setName(event.target.value); setSaved(false); setError(''); }}
                            slotProps={{ htmlInput: { maxLength: 50 } }}
                        />
                        <Button type="submit" variant="contained" loading={busy} disabled={!next || next === user.username} sx={{ flexShrink: 0 }}>Save</Button>
                    </Stack>
                    {saved && <Alert severity="success" role="status">Name changed.</Alert>}
                    {error && <Alert severity="error">{error}</Alert>}
                </Stack>
            </CardContent>
        </Card>
    );
};
