import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Outlet } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Container from '@mui/material/Container';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import { describeError, getSession, login, showGoogleButton } from '../auth';
import { setUserState } from '../features/login/userSlice';
import { Loading } from '../components/Loading';
import type { AppDispatch, RootState } from '../store';

// Shows the wrapped routes once someone is signed in, and Google's button until then
export const RequireLogin = ({ sessionError }: { sessionError: string }) => {
    const user = useSelector((state: RootState) => state.user);

    if (user.id > 0) return <Outlet />;
    if (!getSession()) return <SignIn />;
    if (sessionError) return <Container maxWidth="xs" sx={{ py: 6 }}><Alert severity="error">{sessionError}</Alert></Container>;
    return <Loading label="Signing in" />;
};

const SignIn = () => {
    const dispatch = useDispatch<AppDispatch>();
    const button = useRef<HTMLDivElement>(null);
    const [error, setError] = useState('');
    const [checking, setChecking] = useState(false);

    useEffect(() => {
        let current = true;
        const handleCredential = async (credential: string) => {
            setChecking(true);
            setError('');
            try {
                dispatch(setUserState(await login(credential)));
            } catch (err) {
                if (current) {
                    setError(describeError(err));
                    setChecking(false);
                }
            }
        };
        showGoogleButton(button.current!, handleCredential).catch((err) => {
            if (current) setError(err.isAxiosError ? describeError(err) : err.message);
        });
        return () => { current = false; };
    }, [dispatch]);

    return (
        <Container component="main" maxWidth="xs" sx={{ py: { xs: 4, md: 8 } }}>
            <Card data-unsaved={checking}>
                <CardContent sx={{ p: 4, textAlign: 'center' }}>
                    <Typography variant="h1" gutterBottom>Log in</Typography>
                    <Typography color="text.secondary" sx={{ mb: 3 }}>Use the Google account you were invited with.</Typography>
                    {error && <Alert severity="error" sx={{ mb: 3, textAlign: 'left' }}>{error}</Alert>}
                    <Box ref={button} sx={{ minHeight: 44, display: 'flex', justifyContent: 'center', colorScheme: 'light' }} />
                    {checking && <Typography role="status" sx={{ mt: 2 }}>Signing in...</Typography>}
                    <Link href={`${import.meta.env.BASE_URL}privacy.html`} variant="body2" sx={{ display: 'inline-block', mt: 3 }}>Privacy policy</Link>
                </CardContent>
            </Card>
        </Container>
    );
};
