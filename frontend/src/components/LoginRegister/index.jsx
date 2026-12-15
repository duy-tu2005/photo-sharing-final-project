import { useState } from 'react';
import { Alert, Button, Grid, TextField, Typography } from '@mui/material';
import request from '../../lib/fetchModelData';

const emptyRegistration = {
  login_name: '', password: '', confirm_password: '', first_name: '', last_name: '',
  location: '', description: '', occupation: ''
};
const registrationFields = [
  ['first_name', 'Tên', true], ['last_name', 'Họ', true],
  ['login_name', 'Tên đăng nhập', true], ['password', 'Mật khẩu', true],
  ['confirm_password', 'Nhập lại mật khẩu', true], ['location', 'Nơi ở', false],
  ['occupation', 'Nghề nghiệp', false], ['description', 'Giới thiệu', false]
];

export default function LoginRegister({ onLogin }) {
  const [login, setLogin] = useState({ login_name: '', password: '' });
  const [registration, setRegistration] = useState(emptyRegistration);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleLogin(event) {
    event.preventDefault();
    setError('');
    setMessage('');
    setBusy(true);
    try {
      const user = await request('/admin/login', {
        method: 'POST', body: JSON.stringify(login)
      });
      onLogin(user);
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleRegister(event) {
    event.preventDefault();
    setError('');
    setMessage('');
    if (registration.password !== registration.confirm_password) {
      setError('Hai mật khẩu phải giống nhau.');
      return;
    }
    setBusy(true);
    try {
      const data = { ...registration };
      delete data.confirm_password;
      await request('/user', { method: 'POST', body: JSON.stringify(data) });
      setRegistration(emptyRegistration);
      setLogin({ login_name: registration.login_name, password: '' });
      setMessage('Đăng ký thành công. Bạn có thể đăng nhập.');
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {message && <Alert severity="success" role="status" sx={{ mb: 2 }}>{message}</Alert>}
      <Grid container spacing={4}>
        <Grid item xs={12} sm={6}>
          <Typography variant="h5" component="h2">Đăng nhập</Typography>
          <form onSubmit={handleLogin}>
            <TextField name="login_name" label="Tên đăng nhập" required autoComplete="username"
              margin="normal" fullWidth value={login.login_name}
              onChange={(event) => setLogin({ ...login, login_name: event.target.value })} />
            <TextField name="password" label="Mật khẩu" type="password" required autoComplete="current-password"
              margin="normal" fullWidth value={login.password}
              onChange={(event) => setLogin({ ...login, password: event.target.value })} />
            <Button type="submit" variant="contained" disabled={busy}>Login</Button>
          </form>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Typography variant="h5" component="h2">Đăng ký</Typography>
          <form onSubmit={handleRegister}>
            {registrationFields.map(([name, label, required]) => (
              <TextField key={name} name={name} label={label} required={required}
                margin="normal" fullWidth
                type={name.includes('password') ? 'password' : 'text'}
                autoComplete={name.includes('password') ? 'new-password' : undefined}
                value={registration[name]}
                onChange={(event) => setRegistration({ ...registration, [name]: event.target.value })} />
            ))}
            <Button type="submit" variant="contained" disabled={busy}>Register Me</Button>
          </form>
        </Grid>
      </Grid>
    </div>
  );
}
