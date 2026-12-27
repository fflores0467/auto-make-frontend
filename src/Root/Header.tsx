import { useSelector } from 'react-redux';
import { Link, useLocation } from 'react-router-dom';
import type { RootState } from '../store';
import { isViewing, logout } from '../auth';
import { ViewingBar } from './ViewingBar';

import AppBar from '@mui/material/AppBar';
import Badge from '@mui/material/Badge';
import BottomNavigation from '@mui/material/BottomNavigation';
import BottomNavigationAction from '@mui/material/BottomNavigationAction';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import AddCircleOutline from '@mui/icons-material/AddCircleOutline';
import EventRepeat from '@mui/icons-material/EventRepeat';
import GroupOutlined from '@mui/icons-material/GroupOutlined';
import NotificationsNone from '@mui/icons-material/NotificationsNone';
import SettingsOutlined from '@mui/icons-material/SettingsOutlined';
import Tune from '@mui/icons-material/Tune';

const PAGES = [
  { path: '/manage', label: 'Schedules', icon: <EventRepeat /> },
  { path: '/alerts', label: 'Alerts', icon: <Tune /> },
  { path: '/setup', label: 'New', icon: <AddCircleOutline /> },
  { path: '/notifications', label: 'Notifications', icon: <NotificationsNone /> },
  { path: '/settings', label: 'Settings', icon: <SettingsOutlined /> },
];
const isOff = (path: string) => isViewing && path === '/setup'; // Creating a schedule is a change
const USERS_PAGE = { path: '/users', label: 'Users', icon: <GroupOutlined /> };

// A top bar, with the pages in it on computers and in a bottom menu on phones
export const Header = () => {
  const user = useSelector((state: RootState) => state.user);
  const unread = useSelector((state: RootState) => state.unread);
  const { pathname } = useLocation();
  const loggedIn = user.id > 0;
  const pages = !loggedIn ? [] : user.is_admin ? [...PAGES, USERS_PAGE] : PAGES;
  const current = pages.find(({ path }) => pathname.startsWith(path))?.path ?? false;
  const withCount = (path: string, icon: React.ReactNode) =>
    path === '/notifications' ? <Badge badgeContent={unread} color="error" aria-label={unread ? `${unread} unread` : undefined}>{icon}</Badge> : icon;

  return (
    <>
      <AppBar position="sticky" color="inherit" elevation={0} sx={{ borderBottom: 1, borderColor: 'divider' }}>
        {isViewing && <ViewingBar />}
        <Toolbar sx={{ gap: 1 }}>
          <Typography component={Link} to="/home" sx={{ fontWeight: 700, fontSize: '1.15rem', color: 'primary.main', textDecoration: 'none', mr: 2 }}>
            AutoMake
          </Typography>
          <Box component="nav" aria-label="Pages" sx={{ display: { xs: 'none', md: 'flex' }, gap: 0.5 }}>
            {pages.map(({ path, label, icon }) => (
              <Button
                key={path} component={Link} to={path} disabled={isOff(path)} startIcon={withCount(path, icon)}
                color={current === path ? 'primary' : 'inherit'}
                aria-current={current === path ? 'page' : undefined}
              >
                {label}
              </Button>
            ))}
          </Box>
          <Box sx={{ flexGrow: 1 }} />
          {loggedIn ? (
            <>
              <Typography variant="body2" color="text.secondary" noWrap>{user.username}</Typography>
              {!isViewing && <Button color="inherit" onClick={logout}>Log out</Button>}
            </>
          ) : (
            <Button component={Link} to="/manage" variant="outlined">Log in</Button>
          )}
        </Toolbar>
      </AppBar>
      {loggedIn && (
        <Paper
          component="nav" aria-label="Pages" square elevation={8}
          sx={{ display: { md: 'none' }, position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 'appBar', pb: 'env(safe-area-inset-bottom)' }}
        >
          {/* Six don't fit, so Settings has a link to Users */}
          <BottomNavigation showLabels value={current === USERS_PAGE.path ? '/settings' : current}>
            {PAGES.map(({ path, label, icon }) => (
              <BottomNavigationAction
                key={path} component={Link} to={path} value={path} label={label} icon={withCount(path, icon)}
                disabled={isOff(path)} sx={{ minWidth: 0, px: 0.5, '&.Mui-disabled': { color: 'action.disabled' } }}
              />
            ))}
          </BottomNavigation>
        </Paper>
      )}
    </>
  );
};
