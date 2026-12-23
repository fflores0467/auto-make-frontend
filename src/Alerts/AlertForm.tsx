import React, { FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCriteria, Job } from '../constants/types';
import { useAlert } from '../hooks/apiHooks';
import { parseJobArguments } from '../constants/utils';

import Badge from 'react-bootstrap/Badge';
import Button from 'react-bootstrap/Button';
import Card from 'react-bootstrap/Card';
import Col from 'react-bootstrap/Col';
import Form from 'react-bootstrap/Form';
import InputGroup from 'react-bootstrap/InputGroup';
import Row from 'react-bootstrap/Row';

const isValid = (price: string) => /^[1-9]\d*$/.test(price);

export const AlertForm: React.FC<{ job: Job; options: string[] }> = ({ job, options }) => {
    const { criteria, saving, error, save } = useAlert(job.id);
    const [prices, setPrices] = useState<Record<string, string>>({}); // As typed, by hotel name
    const [message, setMessage] = useState('');

    // Show the saved alert once it loads, and again after each save
    useEffect(() => {
        if (criteria) {
            setPrices(Object.fromEntries(Object.entries(criteria).map(([name, price]) => [name, String(price)])));
        }
    }, [criteria]);

    const entered = Object.entries(prices).filter(([, price]) => price !== '');
    const invalid = entered.some(([, price]) => !isValid(price));
    const isOn = criteria !== null && Object.keys(criteria).length > 0;

    const handleSave = async (next: AlertCriteria) => {
        setMessage('');
        if (await save(next)) {
            setMessage(Object.keys(next).length > 0 ? 'Alert saved.' : 'Alert turned off.');
        }
    };

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();
        handleSave(Object.fromEntries(entered.map(([name, price]) => [name, Number(price)])));
    };

    const details = Object.entries(parseJobArguments(job.arguments)).map(([key, value]) => `${key}: ${value}`).join(', ');

    return (
        <Card className="mb-3" border="secondary">
            <Card.Header className="d-flex justify-content-between align-items-center">
                <h6 className="mb-0">{job.name}</h6>
                {criteria && options.length > 0 && <Badge bg={isOn && job.active ? 'success' : 'secondary'}>{!isOn ? 'No alert' : job.active ? 'Alert on' : 'Paused'}</Badge>}
            </Card.Header>
            <Card.Body>
                <p className="text-muted small">{details}</p>
                {!job.active && (
                    <p className="text-warning-emphasis small">
                        This schedule isn't running, so it won't send alerts. To restart it, edit and save it on the{' '}
                        <Link to="/manage">Manage page</Link>.
                    </p>
                )}
                {options.length === 0 ? (
                    <p className="text-muted mb-0">Alerts aren't available for this automation yet.</p>
                ) : criteria ? (
                    <Form onSubmit={handleSubmit} noValidate>
                        <Row className="g-3 mb-3">
                            {options.map((name, i) => {
                                const bad = !!prices[name] && !isValid(prices[name]);
                                return (
                                    <Col key={name} xs={12} md={6} lg={4}>
                                        <Form.Group controlId={`alert-${job.id}-${i}`}>
                                            <Form.Label className="small mb-1">{name}</Form.Label>
                                            <InputGroup hasValidation>
                                                <InputGroup.Text>$</InputGroup.Text>
                                                <Form.Control
                                                    inputMode="numeric"
                                                    placeholder="Not watched"
                                                    value={prices[name] ?? ''}
                                                    isInvalid={bad}
                                                    onChange={(event) => {
                                                        setMessage('');
                                                        setPrices({ ...prices, [name]: event.target.value.trim() });
                                                    }}
                                                />
                                                <Form.Control.Feedback type="invalid">Enter a whole number above 0.</Form.Control.Feedback>
                                            </InputGroup>
                                        </Form.Group>
                                    </Col>
                                );
                            })}
                        </Row>
                        <p className="text-muted small">
                            {job.continuous
                                ? `Messages you each time a price newly qualifies or gets cheaper, until ${job.end_date}.`
                                : 'Messages you once, then the schedule stops.'}
                        </p>
                        <Button type="submit" size="sm" disabled={saving || invalid || entered.length === 0}>
                            {saving ? 'Saving...' : 'Save alert'}
                        </Button>
                        {isOn && (
                            <Button size="sm" variant="outline-danger" className="ms-2" disabled={saving} onClick={() => handleSave({})}>
                                Turn off
                            </Button>
                        )}
                    </Form>
                ) : !error && <p className="text-muted mb-0">Loading alert...</p>}
                {message && <p className="text-success small mt-2 mb-0" role="status">{message}</p>}
                {error && <p className="text-danger small mt-2 mb-0" role="alert">{error}</p>}
            </Card.Body>
        </Card>
    );
};
