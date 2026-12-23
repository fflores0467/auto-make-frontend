import { FormEvent, useState } from 'react';
import axios from 'axios';
import { useSelector } from 'react-redux';
import { describeError } from '../auth';
import { Person } from '../constants/types';
import { useFetchData } from '../hooks/apiHooks';
import type { RootState } from '../store';

import Alert from 'react-bootstrap/Alert';
import Button from 'react-bootstrap/Button';
import Card from 'react-bootstrap/Card';
import Container from 'react-bootstrap/Container';
import Form from 'react-bootstrap/Form';
import Table from 'react-bootstrap/Table';

const url = `${process.env.REACT_APP_API_BASE_URL}/users`;

export const Users = () => {
    const user = useSelector((state: RootState) => state.user);
    if (!user.is_admin) {
        return <Container className="pt-3"><Alert variant="warning">Only the owner can manage users.</Alert></Container>;
    }
    return <UserList />;
};

// Lets the admin decide who can sign in
const UserList = () => {
    const { data: people, error: loadError, refetch } = useFetchData<Person>(url);
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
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

    const handleChange = (person: Person) => {
        const next = window.prompt(`Google email for ${person.username}. They will be signed out.`, person.email ?? '');
        if (next && next.trim() !== person.email) {
            run(() => axios.put(url, { email: next }, { params: { id: person.id } }));
        }
    };

    const handleRemove = (person: Person) => {
        const lost = person.schedules > 0 ? ` This permanently deletes their ${person.schedules} schedule(s) and alerts.` : '';
        if (window.confirm(`Remove ${person.username}?${lost}`)) {
            run(() => axios.delete(url, { params: { id: person.id } }));
        }
    };

    return (
        <Container fluid className="pt-3">
            <Card border="dark">
                <Card.Header as="h5">Users</Card.Header>
                <Card.Body>
                    <p>Only these people can sign in. Everyone sees only their own schedules.</p>
                    {(error || loadError) && <Alert variant="danger">{error || loadError}</Alert>}
                    <Table responsive className="align-middle">
                        <thead><tr><th>Name</th><th>Google email</th><th>Status</th><th>Schedules</th><th><span className="visually-hidden">Actions</span></th></tr></thead>
                        <tbody>
                            {people.map((person) => (
                                <tr key={person.id}>
                                    <td>{person.username}</td>
                                    <td>{person.email ?? 'None yet'}</td>
                                    <td>{person.is_admin ? 'Owner' : person.signed_in ? 'Active' : person.email ? 'Invited' : "Can't sign in"}</td>
                                    <td>{person.schedules}</td>
                                    <td className="text-end text-nowrap">
                                        {!person.is_admin && (
                                            <>
                                                <Button size="sm" variant="outline-secondary" disabled={busy} onClick={() => handleChange(person)}>{person.email ? 'Change email' : 'Add email'}</Button>
                                                <Button size="sm" variant="outline-danger" className="ms-2" disabled={busy} onClick={() => handleRemove(person)}>Remove</Button>
                                            </>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </Table>
                    <h6>Invite someone</h6>
                    <Form onSubmit={handleAdd} className="d-flex flex-wrap gap-2 align-items-end">
                        <Form.Group controlId="newName">
                            <Form.Label className="small mb-1">Name</Form.Label>
                            <Form.Control value={username} maxLength={50} onChange={(event) => setUsername(event.target.value)} required />
                        </Form.Group>
                        <Form.Group controlId="newEmail">
                            <Form.Label className="small mb-1">Google email</Form.Label>
                            <Form.Control type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
                        </Form.Group>
                        <Button type="submit" disabled={busy}>Add</Button>
                    </Form>
                    <p className="text-muted small mt-2 mb-0">They won't get an email from this. Send them the site's address yourself.</p>
                </Card.Body>
            </Card>
        </Container>
    );
};
