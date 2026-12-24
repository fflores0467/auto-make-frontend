import { useCallback, useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { useDispatch, useSelector } from 'react-redux';
import { Link as RouterLink } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Divider from '@mui/material/Divider';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { describeError } from '../auth';
import { groupByDay } from '../constants/utils';
import { Message } from '../constants/types';
import { setUnread } from '../features/messages/unreadSlice';
import { useLinkedMessage, useScrollToLinked } from '../hooks/useLinked';
import { messagesUrl } from '../hooks/useMessages';
import { getPushStatus } from '../push';
import type { AppDispatch, RootState } from '../store';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { Loading } from '../components/Loading';
import { Page } from '../components/Page';
import { MessageItem } from './MessageItem';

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
    const linked = useLinkedMessage();
    useScrollToLinked(!!messages?.some(({ id }) => id === linked));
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

    const handleMore = useCallback(() => run(async () => {
        const { data } = await axios.get(messagesUrl, { params: { before: messages!.at(-1)!.id } });
        setMessages([...messages!, ...data.data.messages]);
        setMore(data.data.more);
    }), [messages, run]);

    // An older notification can link further back than the first page
    const isFurtherBack = more && linked !== null && !!messages && messages.at(-1)!.id > linked;
    useEffect(() => {
        if (isFurtherBack && !error) handleMore();
    }, [isFurtherBack, error, handleMore]);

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
            <Stack spacing={3}>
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
                {groupByDay(messages ?? []).map(([day, items]) => (
                    <Box key={day} component="section" aria-label={day}>
                        <Typography component="h2" variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>{day}</Typography>
                        <Card sx={{ overflow: 'clip' }}> {/* Not hidden, which would ignore the space links leave for the top bar */}
                            <Stack divider={<Divider />}>
                                {items.map((message) => <MessageItem key={message.id} message={message} isNew={fresh.current.has(message.id)} />)}
                            </Stack>
                        </Card>
                    </Box>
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
