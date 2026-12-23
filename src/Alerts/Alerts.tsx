import { Link } from 'react-router-dom';
import { useFetchAutomations, useFetchJobs } from '../hooks/apiHooks';
import { parseAlertOptions } from '../constants/utils';
import { Loading } from '../components/Loading';
import { AlertForm } from './AlertForm';

import Alert from 'react-bootstrap/Alert';
import Card from 'react-bootstrap/Card';
import Container from 'react-bootstrap/Container';

export const Alerts = () => {
    const { data: jobs, loading: jobsLoading, error: jobsError } = useFetchJobs();
    const { data: automations, loading: automationsLoading, error: automationsError } = useFetchAutomations();

    if (jobsLoading || automationsLoading) {
        return <Loading Header={<h5 className="mb-0">Price Alerts</h5>} />;
    }

    const error = jobsError || automationsError;
    const optionsFor = (automationId: number) =>
        parseAlertOptions(automations.find((automation) => automation.id === automationId)?.criteria);

    return (
        <Container fluid className="pt-3">
            <Card border="dark">
                <Card.Header as="h5">Price Alerts</Card.Header>
                <Card.Body>
                    {error ? (
                        <Alert variant="danger">{error}</Alert>
                    ) : jobs.length === 0 ? (
                        <p className="text-center text-muted mb-0">
                            You have no schedules yet. <Link to="/setup/schedule">Create one</Link> to set a price alert.
                        </p>
                    ) : (
                        <>
                            <p>Enter the most you'd pay per hotel. You'll get a message when a price is at or below it.</p>
                            {jobs.map((job) => (
                                <AlertForm key={job.id} job={job} options={optionsFor(job.automation_id)} />
                            ))}
                        </>
                    )}
                </Card.Body>
            </Card>
        </Container>
    );
};
