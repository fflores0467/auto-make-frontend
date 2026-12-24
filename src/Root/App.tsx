import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import Box from '@mui/material/Box';
import { Route, Routes, Navigate } from 'react-router-dom';
import { Header } from './Header';
import { RequireLogin } from './RequireLogin';
import { Home } from '../Home/Home';
import { Manage } from '../Manage/Manage';
import { ScheduleStep } from '../SetUp/ScheduleStep';
import { SettingsStep } from '../SetUp/SettingsStep';
import { Review } from '../SetUp/Review';
import { Confirmation } from '../SetUp/Confirmation';
import { BackRoom } from '../SetUp/BackRoom';
import { Alerts } from '../Alerts/Alerts';
import { Notifications } from '../Notifications/Notifications';
import { Settings } from '../Settings/Settings';
import { Users } from '../Users/Users';
import { describeError, fetchMe, getSession, onLogout } from '../auth';
import { loggedOutUser, setUserState } from '../features/login/userSlice';
import { useMessages } from '../hooks/useMessages';
import { useUpdates } from '../hooks/useUpdates';
import type { AppDispatch } from '../store';

const App = () => {
  const dispatch = useDispatch<AppDispatch>();
  const [sessionError, setSessionError] = useState('');
  useMessages();
  useUpdates();

  // Find out who is signed in after a reload, and forget them on logout
  useEffect(() => {
    if (getSession()) {
      fetchMe().then((user) => dispatch(setUserState(user))).catch((err) => setSessionError(describeError(err)));
    }
    return onLogout(() => dispatch(setUserState(loggedOutUser)));
  }, [dispatch]);

  return (
    <Box sx={{ pb: { xs: 9, md: 0 } }}> {/* Room for the phone menu */}
      <Header />
      <Routes>
        <Route path='/' element={<Navigate to="/home" />}></Route>
        <Route path='/home' element={<Home />}></Route>
        <Route element={<RequireLogin sessionError={sessionError} />}>
          <Route path='/setup' element={<Navigate to="/setup/schedule" />}></Route>
          <Route path='/setup/schedule' element={<ScheduleStep />}></Route>
          <Route path='/setup/backroom' element={<BackRoom />}></Route>
          <Route path='/setup/automation' element={<SettingsStep />}></Route>
          <Route path='/setup/review' element={<Review />}></Route>
          <Route path='/setup/confirmation' element={<Confirmation />}></Route>
          <Route path='/manage' element={<Manage />}></Route>
          <Route path='/alerts' element={<Alerts />}></Route>
          <Route path='/notifications' element={<Notifications />}></Route>
          <Route path='/settings' element={<Settings />}></Route>
          <Route path='/users' element={<Users />}></Route>
          <Route path='/notification' element={<Navigate to="/alerts" />}></Route>
        </Route>
      </Routes>
    </Box>
  )
}

export default App;
