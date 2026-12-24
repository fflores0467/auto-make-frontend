import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import type { RootState } from '../store';

import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Divider from '@mui/material/Divider';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import ChevronRight from '@mui/icons-material/ChevronRight';
import GroupOutlined from '@mui/icons-material/GroupOutlined';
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
                        <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
                            <Typography variant="h2" gutterBottom>Admin</Typography>
                            <Typography color="text.secondary">Only you can see this section.</Typography>
                        </CardContent>
                        <Divider />
                        <List disablePadding>
                            <ListItem disablePadding>
                                <ListItemButton component={Link} to="/users" sx={{ px: { xs: 2, sm: 3 }, py: 1.5 }}>
                                    <ListItemIcon sx={{ minWidth: 40 }}><GroupOutlined /></ListItemIcon>
                                    <ListItemText primary="Users" secondary="Invite people and choose who can sign in" />
                                    <ChevronRight color="action" />
                                </ListItemButton>
                            </ListItem>
                        </List>
                    </Card>
                )}
            </Stack>
        </Page>
    );
};
