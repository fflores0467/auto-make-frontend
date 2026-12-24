import { useCallback, useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { useDispatch, useSelector } from 'react-redux';
import { Link as RouterLink } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import CheckCircleOutline from '@mui/icons-material/CheckCircleOutline';
import ErrorOutline from '@mui/icons-material/ErrorOutline';
import NotificationsActiveOutlined from '@mui/icons-material/NotificationsActiveOutlined';
import { describeError } from '../auth';
import { AlertEvent, Message } from '../constants/types';
import { setUnread } from '../features/messages/unreadSlice';
import { messagesUrl } from '../hooks/useMessages';
import { getPushStatus } from '../push';
import type { AppDispatch, RootState } from '../store';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { Loading } from '../components/Loading';
import { Page } from '../components/Page';

const ICONS: Record<AlertEvent, React.ReactNode> = {
    match: <NotificationsActiveOutlined color="primary" />,
    success: <CheckCircleOutline color="action" />,
    failure: <ErrorOutline color="error" />,
};

const formatTime = (time: number) => new Date(time).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });

// Every message the person was sent, newest first
export const Notifications = () => {
    const dispatch = useDispatch<AppDispatch>();
    const unread = useSelector((state: RootState) => state.unread);
    const [messages, setMessages] = useState<Message[] | null>(null); // null until loaded
    const [more, setMore] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [confirming, setConfirming] = useState(false);
    const loaded = useRef(false);
    const fresh = useRef(new Set<number>()); // New on this visit, even after they're marked as read

    const run = useCallback(async (action: () => Promise<void>) => {
        setBusy(true);
        setError('');
        try {
            await action();
        } catch (err) {
            setError(describeError(err));
        } finally {
            setBusy(false);
        }
    }, []);

    // Load once, and again when something new arrives while this page is open
    useEffect(() => {
        if (loaded.current && unread === 0) return;
        loaded.current = true;
        run(async () => {
            const { data } = await axios.get(messagesUrl);
            const found: Message[] = data.data.messages;
            found.filter(({ read_at }) => !read_at).forEach(({ id }) => fresh.current.add(id));
            setMessages(found);
            setMore(data.data.more);
            if (data.data.unread > 0) {
                const read = await axios.post(`${messagesUrl}/read`, { up_to: found[0].id });
                dispatch(setUnread(read.data.data.unread));
            }
            // They've been seen here, so take them off the phone's list
            const worker = await navigator.serviceWorker?.getRegistration(import.meta.env.BASE_URL);
            (await worker?.getNotifications())?.forEach((notification) => notification.close());
        });
    }, [unread, run, dispatch]);

    const handleMore = () => run(async () => {
        const { data } = await axios.get(messagesUrl, { params: { before: messages!.at(-1)!.id } });
        setMessages([...messages!, ...data.data.messages]);
        setMore(data.data.more);
    });

    const handleClear = () => run(async () => {
        await axios.delete(messagesUrl);
        setMessages([]);
        setMore(false);
        dispatch(setUnread(0));
        setConfirming(false);
    });

    return (
        <Page
            title="Notifications"
            description="Everything your schedules have told you. The newest 200 are kept."
            action={!!messages?.length && <Button color="error" disabled={busy} onClick={() => setConfirming(true)}>Clear</Button>}
        >
            <Stack spacing={2}>
                {getPushStatus() !== 'on' && (
                    <Alert severity="info" action={<Button component={RouterLink} to="/settings" color="inherit" size="small">Settings</Button>}>
                        Notifications are off on this device.
                    </Alert>
                )}
                {error && !confirming && <Alert severity="error">{error}</Alert>}
                {!messages && !error && <Loading />}
                {messages?.length === 0 && (
                    <Typography color="text.secondary">
                        Nothing yet. <Link component={RouterLink} to="/alerts">Choose what to hear about</Link>.
                    </Typography>
                )}
                {messages?.map((message) => (
                    <Card key={message.id} component="article">
                        <CardContent sx={{ display: 'flex', gap: 1.5 }}>
                            <Box aria-hidden sx={{ flexShrink: 0 }}>{ICONS[message.event]}</Box>
                            <Box sx={{ minWidth: 0, flexGrow: 1 }}>
                                <Stack direction="row" spacing={1} sx={{ alignItems: 'flex-start', justifyContent: 'space-between' }}>
                                    <Typography component="h2" sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}>{message.title}</Typography>
                                    {fresh.current.has(message.id) && <Chip size="small" color="primary" label="New" />}
                                </Stack>
                                <Typography component="time" dateTime={new Date(message.created_at).toISOString()} variant="body2" color="text.secondary">
                                    {formatTime(message.created_at)}
                                </Typography>
                                <Typography variant="body2" sx={{ mt: 1, whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>{message.body}</Typography>
                                {message.url && (
                                    <Button href={message.url} target="_blank" rel="noreferrer" size="small" sx={{ mt: 1, ml: -0.5 }}>
                                        {message.url_title ?? 'Open link'}
                                    </Button>
                                )}
                            </Box>
                        </CardContent>
                    </Card>
                ))}
                {more && <Button disabled={busy} onClick={handleMore}>Show older</Button>}
            </Stack>
            <ConfirmDialog
                open={confirming}
                title="Clear your notifications?"
                text="This permanently deletes the history. Your schedules and alerts stay as they are."
                confirmLabel="Clear"
                busy={busy}
                error={error}
                onConfirm={handleClear}
                onClose={() => { setConfirming(false); setError(''); }}
            />
        </Page>
    );
};
