import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Alert, Box, Button, Divider, List, ListItem, TextField, Typography } from '@mui/material';
import request from '../../lib/fetchModelData';

function PhotoCard({ photo, onComment, onError }) {
  const [text, setText] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleComment(event) {
    event.preventDefault();
    setSaving(true);
    try {
      const updated = await request(`/commentsOfPhoto/${photo._id}`, {
        method: 'POST', body: JSON.stringify({ comment: text })
      });
      onComment(updated);
      setText('');
    } catch (error) {
      onError(error);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Box component="article" className="photo-card" sx={{ mt: 3 }}>
      <Box component="img" className="shared-photo" src={`/images/${encodeURIComponent(photo.file_name)}`}
        alt="Ảnh được chia sẻ" sx={{ display: 'block', maxWidth: '100%', maxHeight: 560 }} />
      <Typography variant="caption">Đăng lúc {new Date(photo.date_time).toLocaleString('vi-VN')}</Typography>
      <Typography variant="h6" component="h3">Bình luận</Typography>
      {photo.comments.length === 0 && <Typography>Chưa có bình luận.</Typography>}
      <List className="comments">
        {photo.comments.map((comment) => (
          <ListItem key={comment._id} disableGutters sx={{ display: 'block' }}>
            {comment.user ? (
              <Link to={`/users/${comment.user._id}`}>
                {comment.user.first_name} {comment.user.last_name}
              </Link>
            ) : <span>Người dùng đã xóa</span>}
            <Typography component="time" variant="caption"> · {new Date(comment.date_time).toLocaleString('vi-VN')}</Typography>
            <Typography sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{comment.comment}</Typography>
          </ListItem>
        ))}
      </List>
      <form onSubmit={handleComment}>
        <TextField name="comment" label="Bình luận về ảnh này" required multiline rows={2} fullWidth
          margin="normal" value={text} onChange={(event) => setText(event.target.value)} />
        <Button type="submit" variant="contained" disabled={saving || !text.trim()}>{saving ? 'Đang gửi…' : 'Gửi bình luận'}</Button>
      </form>
      <Divider sx={{ mt: 3 }} />
    </Box>
  );
}

export default function UserPhotos({ onError, version }) {
  const { userId } = useParams();
  const [photos, setPhotos] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    request(`/photosOfUser/${userId}`).then((data) => {
      if (active) setPhotos(data);
    }).catch((error) => {
      if (active) {
        setError(error.message);
        onError(error);
      }
    });
    return () => { active = false; };
  }, [userId, version, onError]);

  function updatePhoto(updated) {
    setPhotos((current) => current.map((photo) => photo._id === updated._id ? updated : photo));
  }

  if (error) return <Alert severity="error">{error}</Alert>;
  if (!photos) return <Typography>Đang tải ảnh…</Typography>;

  return (
    <section>
      <Typography variant="h4" component="h1" gutterBottom>Ảnh đã chia sẻ</Typography>
      <Link to={`/users/${userId}`}>Xem thông tin người dùng</Link>
      {photos.length === 0 && <Typography>Người dùng này chưa đăng ảnh.</Typography>}
      {photos.map((photo) => <PhotoCard key={photo._id} photo={photo} onComment={updatePhoto} onError={onError} />)}
    </section>
  );
}
