import { FormEvent, useState } from 'react';
import axios from 'axios';
import { useDispatch, useSelector } from 'react-redux';
import { describeError } from '../auth';
import { setUserState } from '../features/login/userSlice';
import type { AppDispatch, RootState } from '../store';

import Button from 'react-bootstrap/Button';
import Card from 'react-bootstrap/Card';
import Container from 'react-bootstrap/Container';
import Form from 'react-bootstrap/Form';

const url = `${process.env.REACT_APP_API_BASE_URL}/me/pushover`;

// Where someone's price alerts are sent
export const Settings = () => {
    const dispatch = useDispatch<AppDispatch>();
    const user = useSelector((state: RootState) => state.user);
    const [key, setKey] = useState('');
    const [device, setDevice] = useState(user.device ?? '');
    const [devices, setDevices] = useState<string[]>(user.device ? [user.device] : []);
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const run = async (action: () => Promise<string>) => {
        setBusy(true);
        setMessage('');
        setError('');
        try {
            setMessage(await action());
        } catch (err) {
            setError(describeError(err));
        } finally {
            setBusy(false);
        }
    };

    const show = ({ user: saved, devices: found }: { user: typeof user; devices: string[] }) => {
        dispatch(setUserState(saved));
        setDevice(saved.device ?? '');
        setDevices(found);
        setKey('');
    };

    const handleSave = (event: FormEvent) => {
        event.preventDefault();
        run(async () => {
            // A new key can belong to another account, so its devices aren't known yet
            const { data } = await axios.put(url, key ? { key } : { device });
            show(data.data);
            return key ? 'Key saved. Pick a device, or keep all of them.' : 'Saved.';
        });
    };

    const handleTest = () => run(async () => {
        await axios.post(`${url}/test`);
        return 'Test sent. It should reach your phone in a few seconds.';
    });

    const handleRemove = () => {
        if (window.confirm('Remove your Pushover key? Your price alerts will stop.')) {
            run(async () => {
                show((await axios.delete(url)).data.data);
                return 'Pushover key removed.';
            });
        }
    };

    return (
        <Container fluid className="pt-3">
            <Card border="dark">
                <Card.Header as="h5">Settings</Card.Header>
                <Card.Body style={{ maxWidth: 560 }}>
                    <p className="text-muted">Signed in as {user.username} ({user.email})</p>
                    <h6>Price alerts on your phone</h6>
                    <p>
                        Alerts arrive through <a href="https://pushover.net" target="_blank" rel="noreferrer">Pushover</a>.
                        Install it, create an account, then copy your user key from its main screen.
                    </p>
                    {!user.pushover && user.is_admin && (
                        <p className="text-muted small">Until you save a key, your alerts use the Pushover account set up on the server.</p>
                    )}
                    <Form onSubmit={handleSave}>
                        <Form.Group className="mb-3" controlId="pushoverKey">
                            <Form.Label>Pushover user key</Form.Label>
                            <Form.Control
                                autoComplete="off"
                                spellCheck={false}
                                placeholder={user.pushover ? `Saved, ends in ${user.pushover.ending}` : '30 letters and numbers'}
                                value={key}
                                onChange={(event) => setKey(event.target.value.trim())}
                            />
                        </Form.Group>
                        {user.pushover && !key && (
                            <Form.Group className="mb-3" controlId="pushoverDevice">
                                <Form.Label>Send to</Form.Label>
                                <Form.Select value={device} onChange={(event) => setDevice(event.target.value)}>
                                    <option value="">All my devices</option>
                                    {devices.map((name) => <option key={name} value={name}>{name}</option>)}
                                </Form.Select>
                                <Form.Text>To find a new phone, enter your key again.</Form.Text>
                            </Form.Group>
                        )}
                        <Button type="submit" size="sm" disabled={busy || (!key && (!user.pushover || device === (user.device ?? '')))}>Save</Button>
                        {user.pushover && (
                            <>
                                <Button size="sm" variant="outline-secondary" className="ms-2" disabled={busy} onClick={handleTest}>Send a test</Button>
                                <Button size="sm" variant="outline-danger" className="ms-2" disabled={busy} onClick={handleRemove}>Remove</Button>
                            </>
                        )}
                    </Form>
                    {message && <p className="text-success small mt-3 mb-0" role="status">{message}</p>}
                    {error && <p className="text-danger small mt-3 mb-0" role="alert">{error}</p>}
                </Card.Body>
            </Card>
        </Container>
    );
};
