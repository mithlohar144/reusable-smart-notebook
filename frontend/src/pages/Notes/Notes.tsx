import React, { useState, useMemo } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  TextField,
  InputAdornment,
  Chip,
  Avatar,
  IconButton,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Pagination,
  CircularProgress,
  Menu,
  MenuList,
  ListItemIcon,
  ListItemText,
  MenuItem as MenuItemComponent,
} from '@mui/material';
import {
  Search as SearchIcon,
  Add as AddIcon,
  Favorite as FavoriteIcon,
  FavoriteBorder as FavoriteBorderIcon,
  MoreVert as MoreVertIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  Schedule as ScheduleIcon,
  Note as NoteIcon,
} from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Note } from '../../services/api';
import { mockApiService as apiService } from '../../services/mockApi';
import toast from 'react-hot-toast';

const Notes: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  
  // State
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');
  const [selectedPriority, setSelectedPriority] = useState(searchParams.get('priority') || '');
  const [showFavorites, setShowFavorites] = useState(searchParams.get('favorites') === 'true');
  const [page, setPage] = useState(parseInt(searchParams.get('page') || '1'));
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);

  // Demo user ID - in real app this would come from auth context
  const demoUserId = 'demo-user-1';

  // Build query parameters
  const queryParams = useMemo(() => {
    const params: any = {
      page,
      limit: 12,
    };
    
    if (searchQuery) params.search = searchQuery;
    if (selectedCategory) params.category = selectedCategory;
    if (selectedPriority) params.priority = selectedPriority;
    if (showFavorites) params.favorites = true;
    
    return params;
  }, [searchQuery, selectedCategory, selectedPriority, showFavorites, page]);

  // Fetch notes
  const {
    data: notesData,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['userNotes', demoUserId, queryParams],
    queryFn: () => apiService.getUserNotes(demoUserId, queryParams),
    placeholderData: (previousData) => previousData, // Replaces keepPreviousData
  });

  // Handle error using useEffect
  React.useEffect(() => {
    if (error) {
      toast.error('Failed to load notes');
      console.error('Notes error:', error);
    }
  }, [error]);

  // Update URL when filters change
  React.useEffect(() => {
    const params = new URLSearchParams();
    if (searchQuery) params.set('search', searchQuery);
    if (selectedCategory) params.set('category', selectedCategory);
    if (selectedPriority) params.set('priority', selectedPriority);
    if (showFavorites) params.set('favorites', 'true');
    if (page > 1) params.set('page', page.toString());
    
    setSearchParams(params);
  }, [searchQuery, selectedCategory, selectedPriority, showFavorites, page, setSearchParams]);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, note: Note) => {
    setAnchorEl(event.currentTarget);
    setSelectedNote(note);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedNote(null);
  };

  const handleViewNote = (note: Note) => {
    navigate(`/notes/${note._id}`);
    handleMenuClose();
  };

  const handleEditNote = (note: Note) => {
    navigate(`/notes/${note._id}/edit`);
    handleMenuClose();
  };

  const handleDeleteNote = (note: Note) => {
    if (window.confirm(`Are you sure you want to delete "${note.title}"? This action cannot be undone.`)) {
      // Call the delete API
      apiService.deleteNote(note._id)
        .then(() => {
          toast.success('Note deleted successfully!');
          refetch();
        })
        .catch((error) => {
          console.error('Error deleting note:', error);
          toast.error('Failed to delete note. Please try again.');
        });
    }
    handleMenuClose();
  };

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

  const categories = ['work', 'personal', 'education', 'research', 'idea'];
  const priorities = ['urgent', 'high', 'medium', 'low'];

  if (error) {
    return (
      <Box textAlign="center" py={8}>
        <Typography variant="h6" color="error" gutterBottom>
          Failed to load notes
        </Typography>
        <Typography variant="body2" color="text.secondary" mb={2}>
          Please check your connection and try again
        </Typography>
        <Button variant="contained" onClick={() => refetch()}>
          Retry
        </Button>
      </Box>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
        <Box>
          <Typography variant="h4" fontWeight={700} gutterBottom>
            My Notes
          </Typography>
          <Typography variant="body1" color="text.secondary">
            {notesData?.pagination.total || 0} notes found
            {(searchQuery || selectedCategory || selectedPriority || showFavorites) && ' with current filters'}
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate('/notes/create')}
          size="large"
        >
          Create Note
        </Button>
      </Box>

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                placeholder="Search notes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            
            <Grid item xs={12} sm={6} md={2}>
              <FormControl fullWidth>
                <InputLabel>Category</InputLabel>
                <Select
                  value={selectedCategory}
                  label="Category"
                  onChange={(e) => setSelectedCategory(e.target.value)}
                >
                  <MenuItem value="">All Categories</MenuItem>
                  {categories.map((category) => (
                    <MenuItem key={category} value={category}>
                      <Box display="flex" alignItems="center" gap={1}>
                        <Box
                          width={12}
                          height={12}
                          borderRadius="50%"
                          bgcolor={getCategoryColor(category)}
                        />
                        {category.charAt(0).toUpperCase() + category.slice(1)}
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={6} md={2}>
              <FormControl fullWidth>
                <InputLabel>Priority</InputLabel>
                <Select
                  value={selectedPriority}
                  label="Priority"
                  onChange={(e) => setSelectedPriority(e.target.value)}
                >
                  <MenuItem value="">All Priorities</MenuItem>
                  {priorities.map((priority) => (
                    <MenuItem key={priority} value={priority}>
                      <Box display="flex" alignItems="center" gap={1}>
                        <Box
                          width={12}
                          height={12}
                          borderRadius="50%"
                          bgcolor={getPriorityColor(priority)}
                        />
                        {priority.charAt(0).toUpperCase() + priority.slice(1)}
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={4}>
              <Box display="flex" gap={1}>
                <Button
                  variant={showFavorites ? 'contained' : 'outlined'}
                  startIcon={showFavorites ? <FavoriteIcon /> : <FavoriteBorderIcon />}
                  onClick={() => setShowFavorites(!showFavorites)}
                  color="error"
                >
                  Favorites Only
                </Button>
                
                <Button
                  variant="outlined"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('');
                    setSelectedPriority('');
                    setShowFavorites(false);
                    setPage(1);
                  }}
                >
                  Clear Filters
                </Button>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Loading */}
      {isLoading && (
        <Box display="flex" justifyContent="center" py={8}>
          <CircularProgress size={48} />
        </Box>
      )}

      {/* Notes Grid */}
      {!isLoading && notesData && (
        <>
          {notesData.data.length === 0 ? (
            <Card>
              <CardContent>
                <Box textAlign="center" py={8}>
                  <NoteIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                  <Typography variant="h6" gutterBottom>
                    {(searchQuery || selectedCategory || selectedPriority || showFavorites)
                      ? 'No notes match your filters'
                      : 'No notes yet'
                    }
                  </Typography>
                  <Typography variant="body2" color="text.secondary" mb={3}>
                    {(searchQuery || selectedCategory || selectedPriority || showFavorites)
                      ? 'Try adjusting your search criteria'
                      : 'Create your first note to get started'
                    }
                  </Typography>
                  <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => navigate('/notes/create')}
                  >
                    Create Note
                  </Button>
                </Box>
              </CardContent>
            </Card>
          ) : (
            <Grid container spacing={3}>
              <AnimatePresence>
                {notesData.data.map((note, index) => (
                  <Grid item xs={12} sm={6} md={4} key={note._id}>
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                    >
                      <Card
                        sx={{
                          height: '100%',
                          display: 'flex',
                          flexDirection: 'column',
                          cursor: 'pointer',
                          '&:hover': {
                            transform: 'translateY(-4px)',
                            boxShadow: '0 8px 25px rgba(0,0,0,0.1)',
                          },
                          transition: 'all 0.3s ease',
                        }}
                        onClick={() => navigate(`/notes/${note._id}`)}
                      >
                        <CardContent sx={{ flexGrow: 1, pb: 1 }}>
                          {/* Header */}
                          <Box display="flex" alignItems="flex-start" justifyContent="space-between" mb={2}>
                            <Box display="flex" alignItems="center" gap={1} flexGrow={1}>
                              <Avatar
                                sx={{
                                  bgcolor: getCategoryColor(note.category),
                                  width: 32,
                                  height: 32,
                                }}
                              >
                                <NoteIcon sx={{ fontSize: 18 }} />
                              </Avatar>
                              <Box flexGrow={1} minWidth={0}>
                                <Typography
                                  variant="h6"
                                  fontWeight={600}
                                  sx={{
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap',
                                  }}
                                >
                                  {note.title}
                                </Typography>
                              </Box>
                            </Box>
                            <IconButton
                              size="small"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleMenuOpen(e, note);
                              }}
                            >
                              <MoreVertIcon />
                            </IconButton>
                          </Box>

                          {/* Content */}
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              display: '-webkit-box',
                              WebkitLineClamp: 3,
                              WebkitBoxOrient: 'vertical',
                              mb: 2,
                              minHeight: '3.6em',
                            }}
                          >
                            {note.extractedText}
                          </Typography>

                          {/* Tags */}
                          <Box display="flex" flexWrap="wrap" gap={0.5} mb={2}>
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
                            {note.tags.slice(0, 2).map((tag) => (
                              <Chip
                                key={tag}
                                label={tag}
                                size="small"
                                variant="outlined"
                                sx={{ fontSize: '0.7rem' }}
                              />
                            ))}
                            {note.tags.length > 2 && (
                              <Chip
                                label={`+${note.tags.length - 2}`}
                                size="small"
                                variant="outlined"
                                sx={{ fontSize: '0.7rem' }}
                              />
                            )}
                          </Box>

                          {/* Footer */}
                          <Box display="flex" alignItems="center" justifyContent="space-between">
                            <Box display="flex" alignItems="center" gap={0.5}>
                              <ScheduleIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                              <Typography variant="caption" color="text.secondary">
                                {format(new Date(note.createdAt), 'MMM dd')}
                              </Typography>
                            </Box>
                            {note.favorites.isFavorite && (
                              <FavoriteIcon sx={{ fontSize: 16, color: 'error.main' }} />
                            )}
                          </Box>
                        </CardContent>
                      </Card>
                    </motion.div>
                  </Grid>
                ))}
              </AnimatePresence>
            </Grid>
          )}

          {/* Pagination */}
          {notesData.pagination.pages > 1 && (
            <Box display="flex" justifyContent="center" mt={4}>
              <Pagination
                count={notesData.pagination.pages}
                page={page}
                onChange={(_, newPage) => setPage(newPage)}
                color="primary"
                size="large"
              />
            </Box>
          )}
        </>
      )}

      {/* Context Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        <MenuList dense>
          <MenuItemComponent onClick={() => selectedNote && handleViewNote(selectedNote)}>
            <ListItemIcon>
              <ViewIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>View Note</ListItemText>
          </MenuItemComponent>
          
          <MenuItemComponent onClick={() => selectedNote && handleEditNote(selectedNote)}>
            <ListItemIcon>
              <EditIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Edit Note</ListItemText>
          </MenuItemComponent>
          
          <MenuItemComponent 
            onClick={() => selectedNote && handleDeleteNote(selectedNote)}
            sx={{ color: 'error.main' }}
          >
            <ListItemIcon>
              <DeleteIcon fontSize="small" color="error" />
            </ListItemIcon>
            <ListItemText>Delete Note</ListItemText>
          </MenuItemComponent>
        </MenuList>
      </Menu>
    </Box>
  );
};

export default Notes;
