import { useState } from 'react';
import { AppBar, Box, Button, Toolbar, Typography } from '@mui/material';
import request from '../../lib/fetchModelData';

export default function TopBar({ user, viewedUser, onLogout, onUploaded, onError }) {
  const [uploading, setUploading] = useState(false);

  async function handleUpload(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setUploading(true);
    try {
      await request('/photos/new', { method: 'POST', body: new FormData(form) });
      form.reset();
      onUploaded();
    } catch (error) {
      onError(error);
    } finally {
      setUploading(false);
    }
  }

  return (
    <AppBar position="static">
      <Toolbar sx={{ gap: 2, flexWrap: 'wrap', py: 1 }}>
        <Typography variant="h5" sx={{ flexGrow: 1 }}>Quách Duy Tú</Typography>
      {user ? (
        <>
          <Typography>Hi {user.first_name}</Typography>
          <Box component="form" onSubmit={handleUpload} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <input name="photo" type="file" aria-label="Chọn ảnh" accept="image/jpeg,image/png,image/gif,image/webp" required style={{ maxWidth: 200 }} />
            <Button type="submit" color="inherit" disabled={uploading}>{uploading ? 'Đang tải…' : 'Add Photo'}</Button>
          </Box>
          <Button color="inherit" onClick={onLogout} disabled={uploading}>Logout</Button>
          <Typography>{viewedUser.first_name} {viewedUser.last_name}</Typography>
        </>
      ) : <Typography>Please Login</Typography>}
      </Toolbar>
    </AppBar>
  );
}
