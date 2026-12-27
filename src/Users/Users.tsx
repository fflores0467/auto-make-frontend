import React, { FormEvent, useState } from 'react';
import axios from 'axios';
import { useSelector } from 'react-redux';
import { describeError, startViewing } from '../auth';
import { Person } from '../constants/types';
import { useFetchData } from '../hooks/apiHooks';
import type { RootState } from '../store';

import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { Loading } from '../components/Loading';
import { Page } from '../components/Page';

const url = `${import.meta.env.REACT_APP_API_BASE_URL}/users`;

export const Users = () => {
    const user = useSelector((state: RootState) => state.user);
    if (!user.is_admin) {
        return <Page title="Users" back={BACK}><Alert severity="warning">Only the owner can manage users.</Alert></Page>;
    }
    return <UserList />;
};

const BACK = { to: '/settings', label: 'Settings' };

const statusOf = (person: Person) => person.is_admin ? 'Owner' : person.signed_in ? 'Active' : person.email ? 'Invited' : "Can't sign in";

// Lets the admin decide who can sign in
const UserList = () => {
    const { data: people, loading, error: loadError, refetch } = useFetchData<Person>(url);
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [changing, setChanging] = useState<Person | null>(null);
    const [removing, setRemoving] = useState<Person | null>(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');

    const run = async (action: () => Promise<unknown>) => {
        setBusy(true);
        setError('');
        try {
            await action();
            await refetch();
            return true;
        } catch (err) {
            setError(describeError(err));
            return false;
        } finally {
            setBusy(false);
        }
    };

    const handleAdd = async (event: FormEvent) => {
        event.preventDefault();
        if (await run(() => axios.post(url, { username, email }))) {
            setUsername('');
            setEmail('');
        }
    };

    const handleChange = async (next: string) => {
        if (await run(() => axios.put(url, { email: next }, { params: { id: changing!.id } }))) setChanging(null);
    };

    const handleRemove = async () => {
        if (await run(() => axios.delete(url, { params: { id: removing!.id } }))) setRemoving(null);
    };

    const schedules = (count: number) => `${count} ${count === 1 ? 'schedule' : 'schedules'}`;
    const lost = removing?.schedules ? ` This permanently deletes their ${schedules(removing.schedules)} and alerts.` : '';
    const dialogOpen = !!changing || !!removing;

    return (
        <Page title="Users" back={BACK} description="Only these people can sign in. They see only their own schedules. You can view the site as they do, but not change anything there.">
            {(loadError || (error && !dialogOpen)) && <Alert severity="error" sx={{ mb: 2 }}>{error || loadError}</Alert>}
            {loading && people.length === 0 ? <Loading /> : (
                <Card sx={{ mb: 3 }}>
                    <Stack divider={<Divider />}>
                        {people.map((person) => (
                            <Stack
                                key={person.id} direction={{ xs: 'column', sm: 'row' }} spacing={1}
                                sx={{ p: 2, justifyContent: 'space-between', alignItems: { sm: 'center' } }}
                            >
                                <Box sx={{ minWidth: 0 }}>
                                    <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                                        <Typography sx={{ fontWeight: 600 }} noWrap>{person.username}</Typography>
                                        <Chip size="small" label={statusOf(person)} color={person.is_admin || person.signed_in ? 'success' : 'default'} />
                                    </Stack>
                                    <Typography variant="body2" color="text.secondary" sx={{ overflowWrap: 'anywhere' }}>
                                        {person.email ?? 'No email yet'} {'\u00b7'} {schedules(person.schedules)}
                                    </Typography>
                                </Box>
                                {!person.is_admin && (
                                    <Stack direction="row" spacing={1} sx={{ flexShrink: 0 }}>
                                        <Button size="small" disabled={busy} aria-label={`View as ${person.username}`} onClick={() => startViewing(person.id)}>View as</Button>
                                        <Button size="small" disabled={busy} onClick={() => setChanging(person)}>{person.email ? 'Change email' : 'Add email'}</Button>
                                        <Button size="small" color="error" disabled={busy} onClick={() => setRemoving(person)}>Remove</Button>
                                    </Stack>
                                )}
                            </Stack>
                        ))}
                    </Stack>
                </Card>
            )}
            <Card>
                <CardContent component="form" onSubmit={handleAdd} data-unsaved={username !== '' || email !== ''}>
                    <Typography variant="h2" gutterBottom>Invite someone</Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        They won't get an email from this. Send them the site's address yourself.
                    </Typography>
                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                        <TextField label="Name" size="small" required value={username} onChange={(event) => setUsername(event.target.value)} slotProps={{ htmlInput: { maxLength: 50 } }} />
                        <TextField label="Google email" size="small" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
                        <Button type="submit" variant="contained" disabled={busy} sx={{ flexShrink: 0 }}>Add</Button>
                    </Stack>
                </CardContent>
            </Card>
            {changing && (
                <EmailDialog person={changing} busy={busy} error={error} onSave={handleChange} onClose={() => { setChanging(null); setError(''); }} />
            )}
            <ConfirmDialog
                open={!!removing}
                title={`Remove ${removing?.username ?? 'user'}?`}
                text={`They won't be able to sign in.${lost}`}
                confirmLabel="Remove"
                busy={busy}
                error={error}
                onConfirm={handleRemove}
                onClose={() => { setRemoving(null); setError(''); }}
            />
        </Page>
    );
};

type EmailDialogProps = {
    person: Person;
    busy: boolean;
    error: string;
    onSave: (email: string) => void;
    onClose: () => void;
};

const EmailDialog: React.FC<EmailDialogProps> = ({ person, busy, error, onSave, onClose }) => {
    const [email, setEmail] = useState(person.email ?? '');
    const next = email.trim();

    return (
        <Dialog open onClose={busy ? undefined : onClose} fullWidth maxWidth="xs" aria-labelledby="email-title">
            <form onSubmit={(event) => { event.preventDefault(); onSave(next); }}>
                <DialogTitle id="email-title">Google email for {person.username}</DialogTitle>
                <DialogContent>
                    {!!person.signed_in && <DialogContentText sx={{ mb: 2 }}>They will be signed out.</DialogContentText>}
                    <TextField autoFocus required type="email" label="Google email" margin="dense" value={email} onChange={(event) => setEmail(event.target.value)} />
                    {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
                </DialogContent>
                <DialogActions>
                    <Button onClick={onClose} disabled={busy}>Cancel</Button>
                    <Button type="submit" variant="contained" loading={busy} disabled={!next || next === person.email}>Save</Button>
                </DialogActions>
            </form>
        </Dialog>
    );
};
