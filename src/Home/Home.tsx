import { Link } from 'react-router-dom';
import { isViewing } from '../auth';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import EventRepeat from '@mui/icons-material/EventRepeat';
import NotificationsNone from '@mui/icons-material/NotificationsNone';
import SmartToyOutlined from '@mui/icons-material/SmartToyOutlined';

const STEPS = [
    { icon: <SmartToyOutlined color="primary" />, title: 'Pick an automation', text: 'Choose a job from the list, like finding a hotel deal.' },
    { icon: <EventRepeat color="primary" />, title: 'Set a schedule', text: 'Say when it should run and how often.' },
    { icon: <NotificationsNone color="primary" />, title: 'Get a message', text: "Your phone buzzes when it finds what you're after." },
];

export const Home = () => (
    <Container component="main" maxWidth="md" sx={{ py: { xs: 5, md: 10 } }}>
        <Stack spacing={2} sx={{ alignItems: 'center', textAlign: 'center', mb: { xs: 5, md: 8 } }}>
            <Typography variant="h1" sx={{ fontSize: { xs: '2rem', md: '3rem' } }}>Put the boring stuff on autopilot</Typography>
            <Typography color="text.secondary" sx={{ maxWidth: 480 }}>
                AutoMake runs your automations on a schedule and messages your phone when something matters.
            </Typography>
            <Stack direction="row" spacing={1.5} sx={{ pt: 1 }}>
                <Button component={Link} to="/setup/schedule" variant="contained" size="large" disabled={isViewing}>New schedule</Button>
                <Button component={Link} to="/manage" variant="outlined" size="large">My schedules</Button>
            </Stack>
        </Stack>
        <Grid container spacing={2}>
            {STEPS.map(({ icon, title, text }) => (
                <Grid key={title} size={{ xs: 12, sm: 4 }}>
                    <Card sx={{ height: '100%' }}>
                        <CardContent>
                            {icon}
                            <Typography variant="h2" sx={{ mt: 1, mb: 0.5 }}>{title}</Typography>
                            <Typography variant="body2" color="text.secondary">{text}</Typography>
                        </CardContent>
                    </Card>
                </Grid>
            ))}
        </Grid>
    </Container>
);
