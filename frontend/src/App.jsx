import { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { Alert, Grid, Paper, Typography, ThemeProvider, createTheme } from '@mui/material';
import request from './lib/fetchModelData';
import LoginRegister from './components/LoginRegister';
import TopBar from './components/TopBar';
import UserList from './components/UserList';
import UserDetail from './components/UserDetail';
import UserPhotos from './components/UserPhotos';
import './App.css';
import './index.css';

const theme = createTheme({ palette: { primary: { main: '#4f61df' } } });

function PhotoApp() {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [checkingSession, setCheckingSession] = useState(true);
  const [message, setMessage] = useState('');
  const [photoVersion, setPhotoVersion] = useState(0);

  const handleError = useCallback((error) => {
    setMessage(error.message);
    if (error.status === 401) {
      setUser(null);
      setUsers([]);
    }
  }, []);

  // Hỏi backend để khôi phục phiên đăng nhập khi tải lại trang.
  useEffect(() => {
    let active = true;
    request('/admin/session').then((data) => {
      if (active) setUser(data);
    }).catch((error) => {
      if (active && error.status !== 401) setMessage(error.message);
    }).finally(() => {
      if (active) setCheckingSession(false);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!user) return;
    let active = true;
    request('/user/list').then((data) => {
      if (active) setUsers(data);
    }).catch((error) => {
      if (active) handleError(error);
    });
    return () => { active = false; };
  }, [user, handleError]);

  function handleLogin(currentUser) {
    setUser(currentUser);
    setMessage('');
    navigate(`/users/${currentUser._id}`, { replace: true });
  }

  async function handleLogout() {
    try {
      await request('/admin/logout', { method: 'POST' });
      setUser(null);
      setUsers([]);
      setMessage('Đã đăng xuất.');
      navigate('/login', { replace: true });
    } catch (error) {
      handleError(error);
    }
  }

  function handleUploaded() {
    setPhotoVersion((current) => current + 1);
    setMessage('Đã thêm ảnh thành công.');
    navigate(`/photos/${user._id}`);
  }

  const viewedUser = users.find((item) => location.pathname.endsWith(`/${item._id}`)) || user;

  if (checkingSession) return <Typography>Đang kiểm tra phiên đăng nhập…</Typography>;

  return (
    <Grid container spacing={2}>
      <Grid item xs={12}>
        <TopBar user={user} viewedUser={viewedUser} onLogout={handleLogout} onUploaded={handleUploaded} onError={handleError} />
      </Grid>
      {user && (
        <Grid item xs={12} sm={3}>
          <Paper className="main-grid-item" sx={{ overflow: 'auto' }}>
            <UserList users={users} />
          </Paper>
        </Grid>
      )}
      <Grid item xs={12} sm={user ? 9 : 12}>
        <Paper component="main" className="main-grid-item" sx={{ overflow: 'auto' }}>
          {message && <Alert severity="info" sx={{ mb: 2 }}>{message}</Alert>}
          <Routes>
            <Route path="/login" element={user
              ? <Navigate to={`/users/${user._id}`} replace />
              : <LoginRegister onLogin={handleLogin} />} />
            <Route path="/users/:userId" element={user
              ? <UserDetail key={location.pathname} onError={handleError} />
              : <Navigate to="/login" replace />} />
            <Route path="/photos/:userId" element={user
              ? <UserPhotos key={`${location.pathname}:${photoVersion}`} onError={handleError} version={photoVersion} />
              : <Navigate to="/login" replace />} />
            <Route path="*" element={<Navigate to={user ? `/users/${user._id}` : '/login'} replace />} />
          </Routes>
        </Paper>
      </Grid>
    </Grid>
  );
}

export default function App() {
  return <ThemeProvider theme={theme}><BrowserRouter><PhotoApp /></BrowserRouter></ThemeProvider>;
}
