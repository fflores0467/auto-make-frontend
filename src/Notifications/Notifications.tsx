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
import { describeError, isViewing } from '../auth';
import { groupByDay } from '../constants/utils';
import { Message } from '../constants/types';
import { setUnread } from '../features/messages/unreadSlice';
import { isInFront, useInFront } from '../hooks/useInFront';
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
    const inFront = useInFront();
    const [list, setList] = useState<{ messages: Message[]; more: boolean } | null>(null); // null until loaded
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [confirming, setConfirming] = useState(false);
    const loads = useRef(0);
    const fresh = useRef(new Set<number>()); // New since they last looked, even after they're marked as read
    const messages = list?.messages;
    const linked = useLinkedMessage();
    useScrollToLinked(!!messages?.some(({ id }) => id === linked));

    const attempt = useCallback(async (action: () => Promise<void>) => {
        setError('');
        try {
            await action();
        } catch (err) {
            setError(describeError(err));
        }
    }, []);

    // For the buttons, which can't be pressed again until it's done
    const run = useCallback(async (action: () => Promise<void>) => {
        setBusy(true);
        await attempt(action);
        setBusy(false);
    }, [attempt]);

    const load = useCallback(() => attempt(async () => {
        const turn = ++loads.current;
        const { data } = await axios.get(messagesUrl);
        if (turn !== loads.current) return; // A newer one has started
        const newest: Message[] = data.data.messages;
        newest.filter(({ read_at }) => !read_at).forEach(({ id }) => fresh.current.add(id));
        // If nothing changed, keep what's there, because it can include older ones they asked for
        setList((shown) => (shown && shown.messages[0]?.id === newest[0]?.id ? shown : { messages: newest, more: data.data.more }));

        // Once they've been seen here, mark them as read and take them off this device's list.
        // If nobody is looking, or only the admin is, leave them alone. This runs again when someone comes back
        let left: number = data.data.unread;
        if (isInFront() && !isViewing) {
            if (left > 0) {
                const read = await axios.post(`${messagesUrl}/read`, { up_to: newest[0].id });
                left = read.data.data.unread;
            }
            const worker = await navigator.serviceWorker?.getRegistration(import.meta.env.BASE_URL);
            (await worker?.getNotifications())?.forEach((notification) => notification.close());
        }
        dispatch(setUnread(left));
    }), [attempt, dispatch]);

    // Load when they open this page, and each time they come back to it
    useEffect(() => {
        if (!inFront) return;
        load();
        const seen = fresh.current;
        return () => seen.clear(); // They've looked away, so these aren't new any more
    }, [inFront, load]);

    // Also when something new arrives, or if this page opened behind something else
    useEffect(() => {
        if (unread > 0 || loads.current === 0) load();
    }, [unread, load]);

    const handleMore = useCallback(() => run(async () => {
        const last = messages!.at(-1)!.id;
        const { data } = await axios.get(messagesUrl, { params: { before: last } });
        setList((shown) => (shown?.messages.at(-1)?.id === last ? { messages: [...shown.messages, ...data.data.messages], more: data.data.more } : shown));
    }), [messages, run]);

    // An older notification can link further back than the first page
    const isFurtherBack = !!list?.more && linked !== null && list.messages.at(-1)!.id > linked;
    useEffect(() => {
        if (isFurtherBack && !error) handleMore();
    }, [isFurtherBack, error, handleMore]);

    const handleClear = () => run(async () => {
        await axios.delete(messagesUrl);
        setList({ messages: [], more: false });
        dispatch(setUnread(0));
        setConfirming(false);
    });

    return (
        <Page
            title="Notifications"
            description="Everything your schedules have told you. The newest 200 are kept."
            action={!!messages?.length && <Button color="error" disabled={busy || isViewing} onClick={() => setConfirming(true)}>Clear</Button>}
        >
            <Stack spacing={3}>
                {!isViewing && getPushStatus() !== 'on' && (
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
                {list?.more && <Button disabled={busy} onClick={handleMore}>Show older</Button>}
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
