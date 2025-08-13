import React, { useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  Chip,
  Avatar,
  IconButton,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  CircularProgress,
  Alert,
  Divider,
  Stack
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Favorite as FavoriteIcon,
  FavoriteBorder as FavoriteBorderIcon,
  MoreVert as MoreVertIcon,
  Schedule as ScheduleIcon,
  TextSnippet as TextIcon,
  Share as ShareIcon
} from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { mockApiService as apiService } from '../../services/mockApi';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const NoteDetail: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  // Fetch note details
  const {
    data: noteResponse,
    isLoading,
    error
  } = useQuery({
    queryKey: ['note', id],
    queryFn: () => apiService.getNoteById(id!),
    enabled: !!id
  });

  const note = noteResponse?.data;

  // Delete note mutation
  const deleteNoteMutation = useMutation({
    mutationFn: (noteId: string) => apiService.deleteNote(noteId),
    onSuccess: () => {
      toast.success('Note deleted successfully!');
      queryClient.invalidateQueries({ queryKey: ['userNotes'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      navigate('/notes');
    },
    onError: (error) => {
      console.error('Error deleting note:', error);
      toast.error('Failed to delete note. Please try again.');
    }
  });

  // Favorite toggle mutation
  const toggleFavoriteMutation = useMutation({
    mutationFn: (noteData: any) => apiService.updateNote(id!, noteData),
    onSuccess: () => {
      toast.success(note?.favorites.isFavorite ? 'Removed from favorites' : 'Added to favorites');
      queryClient.invalidateQueries({ queryKey: ['note', id] });
      queryClient.invalidateQueries({ queryKey: ['userNotes'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
    onError: (error) => {
      console.error('Error updating favorite status:', error);
      toast.error('Failed to update favorite status.');
    }
  });

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleEdit = () => {
    navigate(`/notes/${id}/edit`);
    handleMenuClose();
  };

  const handleDelete = () => {
    setDeleteDialogOpen(true);
    handleMenuClose();
  };

  const confirmDelete = () => {
    if (id) {
      deleteNoteMutation.mutate(id);
    }
    setDeleteDialogOpen(false);
  };

  const handleToggleFavorite = () => {
    if (note) {
      const updatedNote = {
        ...note,
        favorites: {
          isFavorite: !note.favorites.isFavorite,
          favoritedAt: !note.favorites.isFavorite ? new Date() : undefined
        }
      };
      toggleFavoriteMutation.mutate(updatedNote);
    }
  };

  const handleShare = () => {
    if (note) {
      const shareText = `${note.title}\n\n${note.extractedText}`;
      if (navigator.share) {
        navigator.share({
          title: note.title,
          text: shareText
        });
      } else {
        navigator.clipboard.writeText(shareText);
        toast.success('Note content copied to clipboard!');
      }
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

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress size={48} />
      </Box>
    );
  }

  if (error || !note) {
    return (
      <Box>
        <Box display="flex" alignItems="center" mb={3}>
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate('/notes')}
            sx={{ mr: 2 }}
          >
            Back to Notes
          </Button>
        </Box>
        
        <Alert severity="error" sx={{ mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            Note not found
          </Typography>
          <Typography variant="body2">
            The note you're looking for doesn't exist or has been deleted.
          </Typography>
        </Alert>
        
        <Button
          variant="contained"
          onClick={() => navigate('/notes')}
        >
          Back to Notes
        </Button>
      </Box>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Box display="flex" alignItems="center" justifyContent="space-between" mb={3}>
        <Box display="flex" alignItems="center">
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate('/notes')}
            sx={{ mr: 2 }}
          >
            Back to Notes
          </Button>
          <Typography variant="h4" fontWeight={700}>
            {note.title}
          </Typography>
        </Box>
        
        <Box display="flex" alignItems="center" gap={1}>
          <IconButton
            onClick={handleToggleFavorite}
            color={note.favorites.isFavorite ? 'error' : 'default'}
            disabled={toggleFavoriteMutation.isPending}
          >
            {note.favorites.isFavorite ? <FavoriteIcon /> : <FavoriteBorderIcon />}
          </IconButton>
          
          <Button
            variant="outlined"
            startIcon={<EditIcon />}
            onClick={handleEdit}
          >
            Edit
          </Button>
          
          <IconButton onClick={handleMenuOpen}>
            <MoreVertIcon />
          </IconButton>
        </Box>
      </Box>

      {/* Note Content */}
      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ p: 3 }}>
          {/* Metadata */}
          <Box display="flex" alignItems="center" gap={2} mb={3}>
            <Avatar
              sx={{
                bgcolor: getCategoryColor(note.category),
                width: 40,
                height: 40,
              }}
            >
              <TextIcon />
            </Avatar>
            
            <Box flexGrow={1}>
              <Box display="flex" alignItems="center" gap={1} mb={1}>
                <Chip
                  label={note.category}
                  size="small"
                  sx={{
                    bgcolor: `${getCategoryColor(note.category)}15`,
                    color: getCategoryColor(note.category),
                  }}
                />
                <Chip
                  label={note.priority}
                  size="small"
                  sx={{
                    bgcolor: `${getPriorityColor(note.priority)}15`,
                    color: getPriorityColor(note.priority),
                  }}
                />
                {note.favorites.isFavorite && (
                  <Chip
                    icon={<FavoriteIcon />}
                    label="Favorite"
                    size="small"
                    color="error"
                    variant="outlined"
                  />
                )}
              </Box>
              
              <Box display="flex" alignItems="center" gap={2}>
                <Box display="flex" alignItems="center" gap={0.5}>
                  <ScheduleIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                  <Typography variant="caption" color="text.secondary">
                    Created {format(new Date(note.createdAt), 'MMM dd, yyyy \u2022 h:mm a')}
                  </Typography>
                </Box>
                
                {note.metadata.lastEditedAt && (
                  <Typography variant="caption" color="text.secondary">
                    • Last edited {format(new Date(note.metadata.lastEditedAt), 'MMM dd, yyyy')}
                  </Typography>
                )}
              </Box>
            </Box>
          </Box>

          <Divider sx={{ mb: 3 }} />

          {/* Content */}
          <Typography
            variant="body1"
            sx={{
              whiteSpace: 'pre-wrap',
              lineHeight: 1.7,
              mb: 3
            }}
          >
            {note.extractedText}
          </Typography>

          {/* Tags */}
          {note.tags.length > 0 && (
            <Box mb={3}>
              <Typography variant="subtitle2" gutterBottom>
                Tags
              </Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap">
                {note.tags.map((tag) => (
                  <Chip
                    key={tag}
                    label={tag}
                    size="small"
                    variant="outlined"
                    clickable
                    onClick={() => navigate(`/notes?search=${tag}`)}
                  />
                ))}
              </Stack>
            </Box>
          )}

          <Divider sx={{ mb: 2 }} />

          {/* Stats */}
          <Box display="flex" justifyContent="space-between" alignItems="center">
            <Box display="flex" gap={3}>
              <Typography variant="caption" color="text.secondary">
                {note.metadata.wordCount} words
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {note.metadata.characterCount} characters
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {note.metadata.readingTime} min read
              </Typography>
              {note.ocr.confidence && (
                <Typography variant="caption" color="text.secondary">
                  {note.ocr.confidence}% OCR confidence
                </Typography>
              )}
            </Box>
            
            <Typography variant="caption" color="text.secondary">
              Version {note.metadata.version}
            </Typography>
          </Box>
        </CardContent>
      </Card>

      {/* Action Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        <MenuItem onClick={handleShare}>
          <ListItemIcon>
            <ShareIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Share Note</ListItemText>
        </MenuItem>
        
        <MenuItem onClick={handleEdit}>
          <ListItemIcon>
            <EditIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Edit Note</ListItemText>
        </MenuItem>
        
        <MenuItem onClick={handleDelete} sx={{ color: 'error.main' }}>
          <ListItemIcon>
            <DeleteIcon fontSize="small" color="error" />
          </ListItemIcon>
          <ListItemText>Delete Note</ListItemText>
        </MenuItem>
      </Menu>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
      >
        <DialogTitle>Delete Note</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete "{note.title}"? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button 
            onClick={confirmDelete} 
            color="error" 
            variant="contained"
            disabled={deleteNoteMutation.isPending}
          >
            {deleteNoteMutation.isPending ? 'Deleting...' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default NoteDetail;
