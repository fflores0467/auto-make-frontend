import '../assets/css/border.css';
import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Route, Routes, Navigate } from 'react-router-dom';
import { Header } from './Header';
import { RequireLogin } from './RequireLogin';
import { Home } from '../Home/Home';
import { Manage } from '../Manage/Manage';
import { Job } from '../SetUp/Job';
import { Automation } from '../SetUp/Automation';
import { Review } from '../SetUp/Review';
import { Confirmation } from '../SetUp/Confirmation';
import { BackRoom } from '../SetUp/BackRoom';
import { Alerts } from '../Alerts/Alerts';
import { Settings } from '../Settings/Settings';
import { Users } from '../Users/Users';
import { describeError, fetchMe, getSession, onLogout } from '../auth';
import { loggedOutUser, setUserState } from '../features/login/userSlice';
import type { AppDispatch } from '../store';

const App = () => {
  const dispatch = useDispatch<AppDispatch>();
  const [sessionError, setSessionError] = useState('');

  // Find out who is signed in after a reload, and forget them on logout
  useEffect(() => {
    if (getSession()) {
      fetchMe().then((user) => dispatch(setUserState(user))).catch((err) => setSessionError(describeError(err)));
    }
    return onLogout(() => dispatch(setUserState(loggedOutUser)));
  }, [dispatch]);

  return (
    <div className="app">
      <Header></Header>
      <Routes>
        <Route path='/' element={<Navigate to="/home" />}></Route>
        <Route path='/home' element={<Home />}></Route>
        <Route element={<RequireLogin sessionError={sessionError} />}>
          <Route path='/setup' element={<Navigate to="/setup/schedule" />}></Route>
          <Route path='/setup/schedule' element={<Job />}></Route>
          <Route path='/setup/backroom' element={<BackRoom />}></Route>
          <Route path='/setup/automation' element={<Automation />}></Route>
          <Route path='/setup/review' element={<Review />}></Route>
          <Route path='/setup/confirmation' element={<Confirmation />}></Route>
          <Route path='/manage' element={<Manage />}></Route>
          <Route path='/alerts' element={<Alerts />}></Route>
          <Route path='/settings' element={<Settings />}></Route>
          <Route path='/users' element={<Users />}></Route>
          <Route path='/notification' element={<Navigate to="/alerts" />}></Route>
        </Route>
      </Routes>
    </div>
  )
}

export default App;
