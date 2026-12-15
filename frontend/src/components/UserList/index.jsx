import { NavLink } from 'react-router-dom';
import { Fragment } from 'react';
import { Divider, List, ListItem, ListItemButton, ListItemText, Typography } from '@mui/material';

export default function UserList({ users }) {
  return (
    <aside>
      <Typography variant="h6">Người dùng</Typography>
      <List component="nav" aria-label="Người dùng">
        {users.map((user) => (
          <Fragment key={user._id}>
            <ListItem disablePadding>
              <ListItemButton component={NavLink} to={`/users/${user._id}`}>
                <ListItemText primary={`${user.first_name} ${user.last_name || ''}`} />
              </ListItemButton>
            </ListItem>
            <Divider />
          </Fragment>
        ))}
      </List>
    </aside>
  );
}
