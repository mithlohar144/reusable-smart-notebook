import React from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Switch,
  TextField,
  Button,
  Avatar,
  Alert,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemSecondaryAction
} from '@mui/material';
import {
  Person as PersonIcon,
  Security as SecurityIcon,
  Notifications as NotificationsIcon,
  Palette as PaletteIcon,
  Language as LanguageIcon,
  Storage as StorageIcon
} from '@mui/icons-material';

const Settings: React.FC = () => {
  return (
    <Box>
      <Typography variant="h4" fontWeight={700} mb={3}>
        Settings
      </Typography>

      <Grid container spacing={3}>
        {/* Profile Settings */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" mb={3}>
                <PersonIcon sx={{ mr: 1 }} />
                <Typography variant="h6">Profile Settings</Typography>
              </Box>
              
              <Box display="flex" alignItems="center" mb={3}>
                <Avatar sx={{ width: 80, height: 80, mr: 2, bgcolor: 'primary.main' }}>
                  JD
                </Avatar>
                <Box>
                  <Typography variant="h6">John Doe</Typography>
                  <Typography variant="body2" color="text.secondary">
                    john.doe@example.com
                  </Typography>
                  <Button size="small" sx={{ mt: 1 }}>
                    Change Avatar
                  </Button>
                </Box>
              </Box>

              <Box mb={2}>
                <TextField
                  label="Full Name"
                  defaultValue="John Doe"
                  fullWidth
                  margin="normal"
                />
                <TextField
                  label="Email"
                  defaultValue="john.doe@example.com"
                  fullWidth
                  margin="normal"
                />
                <TextField
                  label="Phone"
                  defaultValue="+1 (555) 123-4567"
                  fullWidth
                  margin="normal"
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Notification Settings */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" mb={3}>
                <NotificationsIcon sx={{ mr: 1 }} />
                <Typography variant="h6">Notifications</Typography>
              </Box>
              
              <List>
                <ListItem>
                  <ListItemText
                    primary="Email Notifications"
                    secondary="Receive email updates about your notes"
                  />
                  <ListItemSecondaryAction>
                    <Switch defaultChecked />
                  </ListItemSecondaryAction>
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="Push Notifications"
                    secondary="Receive push notifications in browser"
                  />
                  <ListItemSecondaryAction>
                    <Switch />
                  </ListItemSecondaryAction>
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="OCR Processing Updates"
                    secondary="Get notified when OCR jobs complete"
                  />
                  <ListItemSecondaryAction>
                    <Switch defaultChecked />
                  </ListItemSecondaryAction>
                </ListItem>
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* Security Settings */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" mb={3}>
                <SecurityIcon sx={{ mr: 1 }} />
                <Typography variant="h6">Security</Typography>
              </Box>
              
              <Box mb={2}>
                <Button variant="outlined" fullWidth sx={{ mb: 2 }}>
                  Change Password
                </Button>
                <Button variant="outlined" fullWidth sx={{ mb: 2 }}>
                  Two-Factor Authentication
                </Button>
                <Button variant="outlined" fullWidth color="error">
                  Delete Account
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* App Settings */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" mb={3}>
                <PaletteIcon sx={{ mr: 1 }} />
                <Typography variant="h6">App Preferences</Typography>
              </Box>
              
              <List>
                <ListItem>
                  <ListItemIcon>
                    <PaletteIcon />
                  </ListItemIcon>
                  <ListItemText
                    primary="Dark Mode"
                    secondary="Use dark theme"
                  />
                  <ListItemSecondaryAction>
                    <Switch />
                  </ListItemSecondaryAction>
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <LanguageIcon />
                  </ListItemIcon>
                  <ListItemText
                    primary="Language"
                    secondary="English (US)"
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <StorageIcon />
                  </ListItemIcon>
                  <ListItemText
                    primary="Auto-save"
                    secondary="Automatically save changes"
                  />
                  <ListItemSecondaryAction>
                    <Switch defaultChecked />
                  </ListItemSecondaryAction>
                </ListItem>
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* Save Changes */}
        <Grid item xs={12}>
          <Alert severity="info" sx={{ mb: 2 }}>
            This is a placeholder settings page. Full settings functionality with 
            user preferences, theme switching, and account management will be implemented 
            in the next iteration.
          </Alert>
          
          <Box display="flex" justifyContent="flex-end" gap={2}>
            <Button variant="outlined">
              Cancel
            </Button>
            <Button variant="contained">
              Save Changes
            </Button>
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Settings;
