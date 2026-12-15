import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Alert, Button, Typography } from '@mui/material';
import request from '../../lib/fetchModelData';

export default function UserDetail({ onError }) {
  const { userId } = useParams();
  const [user, setUser] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    request(`/user/${userId}`).then((data) => {
      if (active) setUser(data);
    }).catch((error) => {
      if (active) {
        setError(error.message);
        onError(error);
      }
    });
    return () => { active = false; };
  }, [userId, onError]);

  if (error) return <Alert severity="error">{error}</Alert>;
  if (!user) return <Typography>Đang tải người dùng…</Typography>;

  return (
    <section>
      <Typography variant="h3" component="h1" gutterBottom>{user.first_name} {user.last_name}</Typography>
      <Typography paragraph><strong>Địa điểm:</strong> {user.location || 'Chưa cập nhật'}</Typography>
      <Typography paragraph><strong>Nghề nghiệp:</strong> {user.occupation || 'Chưa cập nhật'}</Typography>
      <Typography paragraph><strong>Giới thiệu:</strong> {user.description || 'Chưa cập nhật'}</Typography>
      <Button variant="contained" component={Link} to={`/photos/${user._id}`}>Xem ảnh</Button>
    </section>
  );
}
