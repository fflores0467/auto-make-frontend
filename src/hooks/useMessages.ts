import { useEffect } from 'react';
import axios from 'axios';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { isViewing, stopViewing } from '../auth';
import { setUnread } from '../features/messages/unreadSlice';
import { forgetOpenedLink, getOpenedLink } from '../openedLink';
import { refreshDevice } from '../push';
import type { AppDispatch, RootState } from '../store';

export const messagesUrl = `${import.meta.env.REACT_APP_API_BASE_URL}/me/messages`;

// Keeps the unread count, the app's icon and this device's subscription up to date while someone is signed in
export const useMessages = () => {
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();
    const userId = useSelector((state: RootState) => state.user.id);
    const unread = useSelector((state: RootState) => state.unread);

    useEffect(() => {
        if (userId < 0) {
            dispatch(setUnread(0));
            return;
        }
        const count = () => {
            if (document.visibilityState !== 'visible') return;
            axios.get(`${messagesUrl}/unread`).then(({ data }) => dispatch(setUnread(data.data.unread))).catch(() => { }); // Not worth an error
        };
        count();
        // While viewing as someone else, this device still belongs to the admin
        if (!isViewing) refreshDevice().catch((err) => console.error('Could not check notifications:', err));
        document.addEventListener('visibilitychange', count);
        return () => document.removeEventListener('visibilitychange', count);
    }, [userId, dispatch]);

    // A notification was tapped while the app wasn't running
    useEffect(() => {
        getOpenedLink().then((path) => {
            if (!path) return;
            if (isViewing) {
                stopViewing(path); // It's the admin's own notification. The reload opens it
                return;
            }
            navigate(path, { replace: true });
            return forgetOpenedLink(); // Not before, or reloading for a new version could lose it
        }).catch(() => { });
    }, [navigate]);

    // Sent by public/sw.js
    useEffect(() => {
        const handleMessage = ({ data }: MessageEvent) => {
            if (data?.type === 'unread' && !isViewing) dispatch(setUnread(data.unread));
            if (data?.type === 'open') {
                if (isViewing) return stopViewing(data.path);
                navigate(data.path);
                forgetOpenedLink().catch(() => { });
            }
        };
        navigator.serviceWorker?.addEventListener('message', handleMessage);
        return () => navigator.serviceWorker?.removeEventListener('message', handleMessage);
    }, [dispatch, navigate]);

    useEffect(() => {
        if (isViewing) return;
        (unread > 0 ? navigator.setAppBadge?.(unread) : navigator.clearAppBadge?.())?.catch(() => { });
    }, [unread]);
};
