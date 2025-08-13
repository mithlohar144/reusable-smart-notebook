import React from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Avatar,
  IconButton,
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Divider,
  Button,
  CircularProgress,
  LinearProgress,
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  Note as NoteIcon,
  Favorite as FavoriteIcon,
  CameraAlt as OCRIcon,
  Storage as StorageIcon,
  Schedule as ScheduleIcon,
  ArrowForward as ArrowForwardIcon,
  MoreVert as MoreVertIcon,
} from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import { mockApiService as apiService } from '../../services/mockApi';
import toast from 'react-hot-toast';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();

  // Using demo user ID for now - in real app this would come from auth context
  const demoUserId = 'demo-user-1';

  const {
    data: dashboardData,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['dashboard', demoUserId],
    queryFn: () => apiService.getUserDashboard(demoUserId),
  });

  // Handle error using useEffect
  React.useEffect(() => {
    if (error) {
      toast.error('Failed to load dashboard data');
      console.error('Dashboard error:', error);
    }
  }, [error]);

  const {
    data: healthData,
  } = useQuery({
    queryKey: ['health'],
    queryFn: () => apiService.getHealth(),
  });

  const stats = [
    {
      title: 'Total Notes',
      value: dashboardData?.data.userStats.notes.totalNotes || 0,
      icon: <NoteIcon />,
      color: '#1976d2',
      trend: '+12%',
      subtitle: 'This month',
    },
    {
      title: 'OCR Processed',
      value: dashboardData?.data.userStats.user.ocrProcessed || 0,
      icon: <OCRIcon />,
      color: '#ed6c02',
      trend: '+8%',
      subtitle: 'This month',
    },
    {
      title: 'Favorites',
      value: dashboardData?.data.userStats.notes.favoriteNotes || 0,
      icon: <FavoriteIcon />,
      color: '#d32f2f',
      trend: '+5%',
      subtitle: 'Marked as favorite',
    },
    {
      title: 'Storage Used',
      value: `${Math.round((dashboardData?.data.userStats.user.storageUsed || 0) / 1024 / 1024 * 100) / 100} MB`,
      icon: <StorageIcon />,
      color: '#9c27b0',
      trend: '64%',
      subtitle: 'Of 100MB limit',
    },
  ];

  const getCategoryColor = (category: string) => {
    const colors: { [key: string]: string } = {
      work: '#1976d2',
      personal: '#2e7d32',
      education: '#ed6c02',
      research: '#9c27b0',
      idea: '#d32f2f',
    };
    return colors[category] || '#616161';
  };

  const getPriorityColor = (priority: string) => {
    const colors: { [key: string]: string } = {
      urgent: '#d32f2f',
      high: '#ed6c02',
      medium: '#1976d2',
      low: '#2e7d32',
    };
    return colors[priority] || '#616161';
  };

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress size={48} />
      </Box>
    );
  }

  if (error) {
    return (
      <Box textAlign="center" py={8}>
        <Typography variant="h6" color="error" gutterBottom>
          Failed to load dashboard
        </Typography>
        <Typography variant="body2" color="text.secondary" mb={2}>
          Please check your connection and try again
        </Typography>
        <Button variant="contained" onClick={() => window.location.reload()}>
          Retry
        </Button>
      </Box>
    );
  }

  return (
    <Box>
      {/* Welcome Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Box mb={4}>
          <Typography variant="h4" fontWeight={700} gutterBottom>
            Welcome back! 👋
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Here's what's happening with your smart notebook today.
          </Typography>
        </Box>
      </motion.div>

      {/* Stats Cards */}
      <Grid container spacing={3} mb={4}>
        {stats.map((stat, index) => (
          <Grid item xs={12} sm={6} md={3} key={stat.title}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <Card
                sx={{
                  height: '100%',
                  background: `linear-gradient(135deg, ${stat.color}15 0%, ${stat.color}05 100%)`,
                  border: `1px solid ${stat.color}25`,
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: `0 8px 25px ${stat.color}25`,
                  },
                  transition: 'all 0.3s ease',
                }}
              >
                <CardContent>
                  <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
                    <Avatar sx={{ bgcolor: stat.color, width: 48, height: 48 }}>
                      {stat.icon}
                    </Avatar>
                    <Chip
                      label={stat.trend}
                      size="small"
                      sx={{
                        bgcolor: `${stat.color}15`,
                        color: stat.color,
                        fontWeight: 600,
                      }}
                      icon={<TrendingUpIcon sx={{ fontSize: '16px !important' }} />}
                    />
                  </Box>
                  <Typography variant="h4" fontWeight={700} color={stat.color} gutterBottom>
                    {stat.value}
                  </Typography>
                  <Typography variant="h6" fontWeight={600} gutterBottom>
                    {stat.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {stat.subtitle}
                  </Typography>
                </CardContent>
              </Card>
            </motion.div>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={3}>
        {/* Recent Notes */}
        <Grid item xs={12} md={8}>
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between" mb={3}>
                  <Typography variant="h6" fontWeight={600}>
                    Recent Notes
                  </Typography>
                  <Button
                    endIcon={<ArrowForwardIcon />}
                    onClick={() => navigate('/notes')}
                    color="primary"
                  >
                    View All
                  </Button>
                </Box>

                {dashboardData?.data.recentNotes.length === 0 ? (
                  <Box textAlign="center" py={4}>
                    <NoteIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                    <Typography variant="body1" color="text.secondary" gutterBottom>
                      No notes yet
                    </Typography>
                    <Typography variant="body2" color="text.secondary" mb={2}>
                      Create your first note to get started
                    </Typography>
                    <Button
                      variant="contained"
                      onClick={() => navigate('/notes/create')}
                    >
                      Create Note
                    </Button>
                  </Box>
                ) : (
                  <List>
                    {dashboardData?.data.recentNotes.slice(0, 5).map((note, index) => (
                      <React.Fragment key={note._id}>
                        <ListItem
                          alignItems="flex-start"
                          sx={{
                            cursor: 'pointer',
                            borderRadius: 2,
                            '&:hover': {
                              bgcolor: 'action.hover',
                            },
                          }}
                          onClick={() => navigate(`/notes/${note._id}`)}
                        >
                          <ListItemAvatar>
                            <Avatar
                              sx={{
                                bgcolor: getCategoryColor(note.category),
                                width: 40,
                                height: 40,
                              }}
                            >
                              <NoteIcon />
                            </Avatar>
                          </ListItemAvatar>
                          <ListItemText
                            primary={
                              <Box display="flex" alignItems="center" gap={1}>
                                <Typography variant="subtitle1" fontWeight={600}>
                                  {note.title}
                                </Typography>
                                <Chip
                                  label={note.category}
                                  size="small"
                                  sx={{
                                    bgcolor: `${getCategoryColor(note.category)}15`,
                                    color: getCategoryColor(note.category),
                                    fontSize: '0.7rem',
                                  }}
                                />
                                <Chip
                                  label={note.priority}
                                  size="small"
                                  sx={{
                                    bgcolor: `${getPriorityColor(note.priority)}15`,
                                    color: getPriorityColor(note.priority),
                                    fontSize: '0.7rem',
                                  }}
                                />
                              </Box>
                            }
                            secondary={
                              <Box>
                                <Typography
                                  variant="body2"
                                  color="text.secondary"
                                  sx={{
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    display: '-webkit-box',
                                    WebkitLineClamp: 2,
                                    WebkitBoxOrient: 'vertical',
                                    mb: 1,
                                  }}
                                >
                                  {note.extractedText}
                                </Typography>
                                <Box display="flex" alignItems="center" gap={1}>
                                  <ScheduleIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                                  <Typography variant="caption" color="text.secondary">
                                    {format(new Date(note.createdAt), 'MMM dd, yyyy')}
                                  </Typography>
                                  {note.favorites.isFavorite && (
                                    <FavoriteIcon sx={{ fontSize: 14, color: 'error.main' }} />
                                  )}
                                </Box>
                              </Box>
                            }
                          />
                          <IconButton size="small">
                            <MoreVertIcon />
                          </IconButton>
                        </ListItem>
                        {index < (dashboardData?.data.recentNotes.length || 0) - 1 && <Divider />}
                      </React.Fragment>
                    ))}
                  </List>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </Grid>

        {/* System Status & Quick Stats */}
        <Grid item xs={12} md={4}>
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <Grid container spacing={3}>
              {/* System Status */}
              <Grid item xs={12}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" fontWeight={600} gutterBottom>
                      System Status
                    </Typography>
                    
                    <Box mb={2}>
                      <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                        <Typography variant="body2">Database</Typography>
                        <Chip
                          label={healthData?.mongodb.connected ? 'Connected' : 'Disconnected'}
                          size="small"
                          color={healthData?.mongodb.connected ? 'success' : 'error'}
                        />
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={healthData?.mongodb.connected ? 100 : 0}
                        color={healthData?.mongodb.connected ? 'success' : 'error'}
                        sx={{ height: 6, borderRadius: 3 }}
                      />
                    </Box>

                    <Box mb={2}>
                      <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                        <Typography variant="body2">OCR Engine</Typography>
                        <Chip label="Active" size="small" color="success" />
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={100}
                        color="success"
                        sx={{ height: 6, borderRadius: 3 }}
                      />
                    </Box>

                    <Box>
                      <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                        <Typography variant="body2">Storage</Typography>
                        <Typography variant="caption" color="text.secondary">
                          64% used
                        </Typography>
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={64}
                        color="warning"
                        sx={{ height: 6, borderRadius: 3 }}
                      />
                    </Box>
                  </CardContent>
                </Card>
              </Grid>

              {/* Quick Actions */}
              <Grid item xs={12}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" fontWeight={600} gutterBottom>
                      Quick Actions
                    </Typography>
                    
                    <Box display="flex" flexDirection="column" gap={1}>
                      <Button
                        variant="outlined"
                        startIcon={<NoteIcon />}
                        fullWidth
                        onClick={() => navigate('/notes/create')}
                        sx={{ justifyContent: 'flex-start' }}
                      >
                        Create New Note
                      </Button>
                      
                      <Button
                        variant="outlined"
                        startIcon={<OCRIcon />}
                        fullWidth
                        onClick={() => navigate('/ocr')}
                        sx={{ justifyContent: 'flex-start' }}
                      >
                        Scan Document
                      </Button>
                      
                      <Button
                        variant="outlined"
                        startIcon={<FavoriteIcon />}
                        fullWidth
                        onClick={() => navigate('/notes?favorites=true')}
                        sx={{ justifyContent: 'flex-start' }}
                      >
                        View Favorites
                      </Button>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </motion.div>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;
