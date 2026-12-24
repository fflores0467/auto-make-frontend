import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import type { RootState } from '../store';

import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Page } from '../components/Page';
import { DeviceSettings } from './DeviceSettings';
import { NameSettings } from './NameSettings';

export const Settings = () => {
    const user = useSelector((state: RootState) => state.user);

    return (
        <Page title="Settings" description={`Signed in as ${user.username} (${user.email})`}>
            <Stack spacing={2}>
                <NameSettings />
                <DeviceSettings />
                {user.is_admin && (
                    <Card sx={{ display: { md: 'none' } }}> {/* Computers have it in the top bar */}
                        <CardContent sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Typography variant="h2">Users</Typography>
                            <Button component={Link} to="/users">Manage users</Button>
                        </CardContent>
                    </Card>
                )}
            </Stack>
        </Page>
    );
};
