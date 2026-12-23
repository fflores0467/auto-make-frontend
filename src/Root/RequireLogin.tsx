import { FormEvent, useEffect, useState } from 'react';
import axios from 'axios';
import { useDispatch } from 'react-redux';
import { Outlet } from 'react-router-dom';
import Alert from 'react-bootstrap/Alert';
import Button from 'react-bootstrap/Button';
import Container from 'react-bootstrap/Container';
import Form from 'react-bootstrap/Form';
import { getApiKey, login, onLogout } from '../auth';
import { loggedInUser, loggedOutUser, setUserState } from '../features/login/userSlice';
import type { AppDispatch } from '../store';

// Shows the wrapped routes once an API key has been accepted, and a login form until then
export const RequireLogin = () => {
    const dispatch = useDispatch<AppDispatch>();
    const [loggedIn, setLoggedIn] = useState(() => getApiKey() !== null);
    const [key, setKey] = useState('');
    const [error, setError] = useState('');
    const [checking, setChecking] = useState(false);

    useEffect(() => onLogout(() => {
        setLoggedIn(false);
        dispatch(setUserState(loggedOutUser));
    }), [dispatch]);

    if (loggedIn) return <Outlet />;

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        setChecking(true);
        setError('');
        try {
            await login(key.trim());
            setKey('');
            dispatch(setUserState(loggedInUser));
            setLoggedIn(true);
        } catch (err) {
            const rejected = axios.isAxiosError(err) && err.response?.status === 401;
            setError(rejected ? 'That API key was not accepted.' : 'Could not reach the API. Try again later.');
        } finally {
            setChecking(false);
        }
    };

    return (
        <Container className="mt-5" style={{ maxWidth: 420 }}>
            <h1 className="h3 mb-3">Log in</h1>
            {error && <Alert variant="danger">{error}</Alert>}
            <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3" controlId="apiKey">
                    <Form.Label>API key</Form.Label>
                    <Form.Control
                        type="password"
                        autoComplete="current-password"
                        value={key}
                        onChange={(event) => setKey(event.target.value)}
                        required
                    />
                </Form.Group>
                <Button type="submit" disabled={checking || !key.trim()}>
                    {checking ? 'Checking...' : 'Log in'}
                </Button>
            </Form>
        </Container>
    );
};
