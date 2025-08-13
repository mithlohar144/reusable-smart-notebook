import React, { useState, useEffect } from 'react';
import { 
  Box, 
  Typography, 
  Card, 
  CardContent, 
  TextField, 
  Button, 
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Stack,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Checkbox,
  FormControlLabel,
  Alert
} from '@mui/material';
import { 
  Add as AddIcon, 
  Save as SaveIcon,
  Favorite as FavoriteIcon,
  FavoriteBorder as FavoriteBorderIcon
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { mockApiService as apiService } from '../../services/mockApi';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

interface CreateNoteProps {}

const CreateNote: React.FC<CreateNoteProps> = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  
  // Form state
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('personal');
  const [priority, setPriority] = useState('medium');
  const [tags, setTags] = useState<string[]>([]);
  const [isFavorite, setIsFavorite] = useState(false);
  const [newTag, setNewTag] = useState('');
  const [tagDialogOpen, setTagDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Pre-fill from OCR if coming from OCR page
  useEffect(() => {
    if (location.state) {
      const { initialContent, title: initialTitle } = location.state;
      if (initialContent) {
        setContent(initialContent);
      }
      if (initialTitle) {
        setTitle(initialTitle);
      }
    }
  }, [location.state]);

  // Create note mutation
  const createNoteMutation = useMutation({
    mutationFn: (noteData: any) => apiService.createNote(noteData),
    onSuccess: (response) => {
      toast.success('Note created successfully!');
      // Invalidate and refetch notes
      queryClient.invalidateQueries({ queryKey: ['userNotes'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      // Navigate to the new note
      navigate(`/notes/${response.data._id}`);
    },
    onError: (error) => {
      console.error('Error creating note:', error);
      toast.error('Failed to create note. Please try again.');
    },
    onSettled: () => {
      setIsSubmitting(false);
    }
  });

  const handleSave = () => {
    if (!title.trim()) {
      toast.error('Please enter a note title');
      return;
    }

    if (!content.trim()) {
      toast.error('Please enter note content');
      return;
    }

    setIsSubmitting(true);

    const noteData = {
      title: title.trim(),
      extractedText: content.trim(),
      originalText: content.trim(),
      summary: content.trim().slice(0, 150) + (content.length > 150 ? '...' : ''),
      category,
      priority,
      tags,
      status: 'active',
      favorites: {
        isFavorite,
        favoritedAt: isFavorite ? new Date() : undefined
      },
      ocr: {
        engine: 'manual',
        confidence: 100,
        language: 'en',
        processedAt: new Date(),
        processingTime: 0
      },
      metadata: {
        wordCount: content.trim().split(/\s+/).length,
        characterCount: content.length,
        readingTime: Math.ceil(content.trim().split(/\s+/).length / 200), // 200 words per minute
        lastEditedAt: new Date(),
        version: 1
      }
    };

    createNoteMutation.mutate(noteData);
  };

  const handleAddTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim().toLowerCase())) {
      setTags([...tags, newTag.trim().toLowerCase()]);
      setNewTag('');
      setTagDialogOpen(false);
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  const categories = [
    { value: 'work', label: 'Work', color: '#1976d2' },
    { value: 'personal', label: 'Personal', color: '#2e7d32' },
    { value: 'education', label: 'Education', color: '#ed6c02' },
    { value: 'research', label: 'Research', color: '#9c27b0' },
    { value: 'idea', label: 'Idea', color: '#d32f2f' }
  ];

  const priorities = [
    { value: 'low', label: 'Low', color: '#2e7d32' },
    { value: 'medium', label: 'Medium', color: '#1976d2' },
    { value: 'high', label: 'High', color: '#ed6c02' },
    { value: 'urgent', label: 'Urgent', color: '#d32f2f' }
  ];

  return (
    <Box>
      <Box display="flex" alignItems="center" justifyContent="space-between" mb={3}>
        <Typography variant="h4" fontWeight={700}>
          Create New Note
        </Typography>
        <Box display="flex" gap={2}>
          <Button
            variant="outlined"
            onClick={() => navigate('/notes')}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            startIcon={<SaveIcon />}
            onClick={handleSave}
            disabled={isSubmitting || !title.trim() || !content.trim()}
          >
            {isSubmitting ? 'Saving...' : 'Save Note'}
          </Button>
        </Box>
      </Box>

      {location.state?.initialContent && (
        <Alert severity="info" sx={{ mb: 3 }}>
          Content has been pre-filled from OCR extraction. You can edit it below.
        </Alert>
      )}

      <Card>
        <CardContent sx={{ p: 3 }}>
          <Stack spacing={3}>
            <Box display="flex" alignItems="center" gap={2}>
              <TextField
                label="Note Title"
                fullWidth
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter note title..."
                variant="outlined"
                required
              />
              <IconButton
                onClick={() => setIsFavorite(!isFavorite)}
                color={isFavorite ? 'error' : 'default'}
                sx={{ flexShrink: 0 }}
              >
                {isFavorite ? <FavoriteIcon /> : <FavoriteBorderIcon />}
              </IconButton>
            </Box>

            <Box display="flex" gap={2}>
              <FormControl sx={{ minWidth: 200 }}>
                <InputLabel>Category</InputLabel>
                <Select 
                  label="Category" 
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {categories.map((cat) => (
                    <MenuItem key={cat.value} value={cat.value}>
                      <Box display="flex" alignItems="center" gap={1}>
                        <Box
                          width={12}
                          height={12}
                          borderRadius="50%"
                          bgcolor={cat.color}
                        />
                        {cat.label}
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl sx={{ minWidth: 200 }}>
                <InputLabel>Priority</InputLabel>
                <Select 
                  label="Priority" 
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                >
                  {priorities.map((prior) => (
                    <MenuItem key={prior.value} value={prior.value}>
                      <Box display="flex" alignItems="center" gap={1}>
                        <Box
                          width={12}
                          height={12}
                          borderRadius="50%"
                          bgcolor={prior.color}
                        />
                        {prior.label}
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            <Box>
              <Typography variant="subtitle2" gutterBottom>
                Tags
              </Typography>
              <Box display="flex" flexWrap="wrap" gap={1} alignItems="center">
                {tags.map((tag) => (
                  <Chip
                    key={tag}
                    label={tag}
                    size="small"
                    onDelete={() => handleRemoveTag(tag)}
                    variant="outlined"
                  />
                ))}
                <Button 
                  size="small" 
                  startIcon={<AddIcon />}
                  onClick={() => setTagDialogOpen(true)}
                  variant="outlined"
                >
                  Add Tag
                </Button>
              </Box>
            </Box>

            <TextField
              label="Note Content"
              multiline
              rows={12}
              fullWidth
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Start writing your note here..."
              variant="outlined"
              required
            />

            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Typography variant="caption" color="text.secondary">
                {content.length} characters • {content.trim().split(/\s+/).filter(word => word.length > 0).length} words
              </Typography>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={isFavorite}
                    onChange={(e) => setIsFavorite(e.target.checked)}
                    color="error"
                  />
                }
                label="Mark as favorite"
              />
            </Box>
          </Stack>
        </CardContent>
      </Card>

      {/* Add Tag Dialog */}
      <Dialog open={tagDialogOpen} onClose={() => setTagDialogOpen(false)}>
        <DialogTitle>Add New Tag</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Tag Name"
            fullWidth
            variant="outlined"
            value={newTag}
            onChange={(e) => setNewTag(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                handleAddTag();
              }
            }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setTagDialogOpen(false)}>Cancel</Button>
          <Button 
            onClick={handleAddTag} 
            variant="contained"
            disabled={!newTag.trim()}
          >
            Add
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default CreateNote;
