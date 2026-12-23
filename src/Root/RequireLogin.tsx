import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Outlet } from 'react-router-dom';
import Alert from 'react-bootstrap/Alert';
import Container from 'react-bootstrap/Container';
import { describeError, getSession, login, showGoogleButton } from '../auth';
import { setUserState } from '../features/login/userSlice';
import { Loading } from '../components/Loading';
import type { AppDispatch, RootState } from '../store';

// Shows the wrapped routes once someone is signed in, and Google's button until then
export const RequireLogin = ({ sessionError }: { sessionError: string }) => {
    const user = useSelector((state: RootState) => state.user);

    if (user.id > 0) return <Outlet />;
    if (!getSession()) return <SignIn />;
    if (sessionError) return <Container className="mt-5" style={{ maxWidth: 420 }}><Alert variant="danger">{sessionError}</Alert></Container>;
    return <Loading Header={<h5 className="mb-0">Signing in</h5>} />;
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
        <Container className="mt-5" style={{ maxWidth: 420 }}>
            <h1 className="h3 mb-3">Log in</h1>
            {error && <Alert variant="danger">{error}</Alert>}
            <p className="text-muted">Use the Google account you were invited with.</p>
            <div ref={button} style={{ minHeight: 44, colorScheme: 'light' }} />
            {checking && <p className="mt-3" role="status">Signing in...</p>}
            <p className="mt-4 small"><a href={`${process.env.PUBLIC_URL}/privacy.html`}>Privacy policy</a></p>
        </Container>
    );
};
