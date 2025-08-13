import React, { useState, useRef } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  Grid,
  Paper,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  ListItemIcon,
  Divider,
  Alert,
  CircularProgress,
  TextField,
  Chip,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  Upload as UploadIcon,
  Camera as CameraIcon,
  TextSnippet as TextIcon,
  History as HistoryIcon,
  Image as ImageIcon,
  ContentCopy as CopyIcon,
  Save as SaveIcon,
  Clear as ClearIcon,
  FileDownload as DownloadIcon
} from '@mui/icons-material';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

interface OCRJob {
  id: number;
  filename: string;
  status: 'completed' | 'processing' | 'failed';
  date: string;
  extractedText?: string;
  confidence?: number;
}

const OCR: React.FC = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [extractedText, setExtractedText] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);

  const handleFileUpload = (event?: React.ChangeEvent<HTMLInputElement>) => {
    const file = event?.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      
      // Create preview URL
      const reader = new FileReader();
      reader.onload = (e) => {
        setUploadedImage(e.target?.result as string);
      };
      reader.readAsDataURL(file);
      
      // Simulate OCR processing
      setIsProcessing(true);
      toast.loading('Processing image...', { id: 'ocr-processing' });
      
      // Mock OCR results after 3 seconds
      setTimeout(() => {
        const mockTexts = [
          "This is extracted text from your uploaded image. The OCR engine has successfully identified and converted the visual text content into editable digital text. You can now copy, edit, or save this text as needed.",
          "Meeting Notes:\n\n• Project deadline: March 15th\n• Budget approved: $50,000\n• Team members assigned\n• Next review: Weekly standup\n\nAction items:\n1. Prepare presentation\n2. Contact stakeholders\n3. Update documentation",
          "Invoice #INV-2024-001\n\nDate: January 15, 2024\nDue: February 15, 2024\n\nBill To:\nJohn Smith\n123 Main Street\nAnytown, ST 12345\n\nAmount Due: $1,250.00",
          "Recipe: Chocolate Chip Cookies\n\nIngredients:\n- 2¼ cups all-purpose flour\n- 1 tsp baking soda\n- 1 tsp salt\n- 1 cup butter, softened\n- ¾ cup sugar\n- 2 large eggs\n- 2 tsp vanilla extract\n- 2 cups chocolate chips"
        ];
        
        const randomText = mockTexts[Math.floor(Math.random() * mockTexts.length)];
        setExtractedText(randomText);
        setIsProcessing(false);
        
        // Add to recent jobs
        const newJob: OCRJob = {
          id: Date.now(),
          filename: file.name,
          status: 'completed',
          date: new Date().toISOString().split('T')[0],
          extractedText: randomText,
          confidence: Math.floor(Math.random() * 20) + 80 // 80-100%
        };
        
        setRecentOCRJobs(prev => [newJob, ...prev.slice(0, 4)]);
        
        toast.success('Text extracted successfully!', { id: 'ocr-processing' });
      }, 3000);
    }
  };

  const handleDragUpload = () => {
    fileInputRef.current?.click();
  };

  const [recentOCRJobs, setRecentOCRJobs] = useState<OCRJob[]>([
    { id: 1, filename: 'document1.pdf', status: 'completed', date: '2024-01-15', extractedText: 'Sample document text...', confidence: 95 },
    { id: 2, filename: 'receipt.jpg', status: 'completed', date: '2024-01-14', extractedText: 'Receipt details...', confidence: 88 },
    { id: 3, filename: 'notes.png', status: 'processing', date: '2024-01-14' },
  ]);

  const handleCopyText = () => {
    if (extractedText) {
      navigator.clipboard.writeText(extractedText);
      toast.success('Text copied to clipboard!');
    }
  };

  const handleSaveAsNote = () => {
    if (extractedText) {
      // Navigate to create note with pre-filled text
      navigate('/notes/create', { 
        state: { 
          initialContent: extractedText,
          title: selectedFile ? `OCR: ${selectedFile.name}` : 'OCR Extracted Text'
        }
      });
    }
  };

  const handleDownloadText = () => {
    if (extractedText) {
      const blob = new Blob([extractedText], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `extracted-text-${Date.now()}.txt`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Text file downloaded!');
    }
  };

  const handleClearResults = () => {
    setExtractedText('');
    setSelectedFile(null);
    setUploadedImage(null);
    toast.success('Results cleared!');
  };

  const handleCameraCapture = () => {
    toast('Camera capture feature will be available in the next update!', {
      icon: '📷',
      duration: 4000
    });
  };

  const handleJobClick = (job: OCRJob) => {
    if (job.extractedText) {
      setExtractedText(job.extractedText);
      toast.success('Previous result loaded!');
    }
  };

  return (
    <Box>
      <Typography variant="h4" fontWeight={700} mb={3}>
        OCR Text Extraction
      </Typography>

      <Grid container spacing={3}>
        {/* Upload Section */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Extract Text from Images or Documents
              </Typography>
              
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileUpload}
                accept="image/*,.pdf"
                style={{ display: 'none' }}
              />
              
              <Paper
                sx={{
                  border: '2px dashed',
                  borderColor: isProcessing ? 'primary.main' : 'grey.300',
                  p: 4,
                  textAlign: 'center',
                  mb: 3,
                  cursor: isProcessing ? 'default' : 'pointer',
                  bgcolor: uploadedImage ? 'primary.50' : 'transparent',
                  '&:hover': {
                    borderColor: 'primary.main',
                    bgcolor: 'action.hover'
                  }
                }}
                onClick={handleDragUpload}
              >
                {isProcessing ? (
                  <Box>
                    <CircularProgress size={40} sx={{ mb: 2 }} />
                    <Typography>Processing image...</Typography>
                    <Typography variant="caption" color="text.secondary">
                      This may take a few moments
                    </Typography>
                  </Box>
                ) : uploadedImage ? (
                  <Box>
                    <Box
                      component="img"
                      src={uploadedImage}
                      sx={{
                        maxWidth: '200px',
                        maxHeight: '150px',
                        objectFit: 'contain',
                        mb: 2,
                        borderRadius: 1,
                        border: '1px solid',
                        borderColor: 'grey.300'
                      }}
                    />
                    <Typography variant="body2" gutterBottom>
                      {selectedFile?.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Click to upload a different image
                    </Typography>
                  </Box>
                ) : (
                  <Box>
                    <UploadIcon sx={{ fontSize: 48, color: 'grey.400', mb: 2 }} />
                    <Typography variant="h6" gutterBottom>
                      Drop files here or click to upload
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Supported formats: JPG, PNG, PDF, GIF
                    </Typography>
                  </Box>
                )}
              </Paper>

              <Box display="flex" gap={2} flexWrap="wrap">
                <Button
                  variant="contained"
                  startIcon={<UploadIcon />}
                  onClick={handleDragUpload}
                  disabled={isProcessing}
                >
                  Upload File
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<CameraIcon />}
                  onClick={handleCameraCapture}
                  disabled={isProcessing}
                >
                  Take Photo
                </Button>
                {extractedText && (
                  <Button
                    variant="outlined"
                    startIcon={<ClearIcon />}
                    onClick={handleClearResults}
                    color="secondary"
                  >
                    Clear Results
                  </Button>
                )}
              </Box>

              {selectedFile && (
                <Box mt={2}>
                  <Alert severity="success">
                    File uploaded: {selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB)
                  </Alert>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Recent OCR Jobs */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" mb={2}>
                <HistoryIcon sx={{ mr: 1 }} />
                <Typography variant="h6">Recent OCR Jobs</Typography>
              </Box>
              
              <List dense>
                {recentOCRJobs.map((job, index) => (
                  <React.Fragment key={job.id}>
                    <ListItem sx={{ p: 0, mb: 0.5 }}>
                      <ListItemButton
                        onClick={() => handleJobClick(job)}
                        sx={{
                          borderRadius: 1,
                          '&:hover': {
                            bgcolor: 'action.hover'
                          }
                        }}
                      >
                        <ListItemIcon>
                          {job.status === 'completed' ? (
                            <TextIcon color="success" />
                          ) : job.status === 'processing' ? (
                            <CircularProgress size={20} />
                          ) : (
                            <ImageIcon color="error" />
                          )}
                        </ListItemIcon>
                        <ListItemText
                          primary={job.filename}
                          secondary={
                            <Box>
                              <Typography variant="caption" display="block">
                                {job.status} • {job.date}
                              </Typography>
                              {job.confidence && (
                                <Chip 
                                  label={`${job.confidence}% confidence`} 
                                  size="small" 
                                  variant="outlined"
                                  sx={{ mt: 0.5, fontSize: '0.6rem', height: 18 }}
                                />
                              )}
                            </Box>
                          }
                        />
                      </ListItemButton>
                    </ListItem>
                    {index < recentOCRJobs.length - 1 && <Divider />}
                  </React.Fragment>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* OCR Results */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
                <Typography variant="h6">
                  Extracted Text
                </Typography>
                {extractedText && (
                  <Box display="flex" gap={1}>
                    <Tooltip title="Copy to clipboard">
                      <IconButton onClick={handleCopyText} size="small">
                        <CopyIcon />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Save as note">
                      <IconButton onClick={handleSaveAsNote} size="small">
                        <SaveIcon />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Download as text file">
                      <IconButton onClick={handleDownloadText} size="small">
                        <DownloadIcon />
                      </IconButton>
                    </Tooltip>
                  </Box>
                )}
              </Box>
              
              {extractedText ? (
                <>
                  <TextField
                    multiline
                    rows={8}
                    fullWidth
                    value={extractedText}
                    onChange={(e) => setExtractedText(e.target.value)}
                    placeholder="Extracted text will appear here..."
                    sx={{
                      '& .MuiInputBase-root': {
                        bgcolor: 'background.paper'
                      }
                    }}
                  />
                  <Box display="flex" gap={2} mt={2} flexWrap="wrap">
                    <Button
                      variant="contained"
                      startIcon={<CopyIcon />}
                      onClick={handleCopyText}
                    >
                      Copy Text
                    </Button>
                    <Button
                      variant="outlined"
                      startIcon={<SaveIcon />}
                      onClick={handleSaveAsNote}
                    >
                      Save as Note
                    </Button>
                    <Button
                      variant="outlined"
                      startIcon={<DownloadIcon />}
                      onClick={handleDownloadText}
                    >
                      Download
                    </Button>
                    <Box ml="auto">
                      <Typography variant="caption" color="text.secondary">
                        {extractedText.length} characters • {extractedText.split('\n').length} lines
                      </Typography>
                    </Box>
                  </Box>
                </>
              ) : (
                <Paper
                  sx={{
                    p: 4,
                    textAlign: 'center',
                    bgcolor: 'grey.50',
                    border: '1px solid',
                    borderColor: 'grey.200',
                    minHeight: 200,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <Box>
                    <TextIcon sx={{ fontSize: 48, color: 'grey.400', mb: 2 }} />
                    <Typography variant="body1" color="text.secondary" gutterBottom>
                      No text extracted yet
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Upload an image or document to extract text using OCR
                    </Typography>
                  </Box>
                </Paper>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default OCR;
