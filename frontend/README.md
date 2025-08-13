# Smart Notebook Frontend

A modern, responsive React frontend application for the Smart Notebook project built with TypeScript, Material-UI, and React Query.

## Features

- **Modern UI/UX**: Built with Material-UI (MUI) components and a professional design system
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices
- **Authentication**: Login and registration with demo mode support
- **Dashboard**: Overview of notes, OCR processing, and system stats
- **Notes Management**: Create, view, edit, and organize notes with search and filtering
- **OCR Integration**: Upload images and documents for text extraction
- **User Management**: Admin interface for managing users
- **Settings**: User preferences and account management
- **Real-time Updates**: React Query for efficient data fetching and caching
- **Smooth Animations**: Framer Motion for delightful user interactions

## Technology Stack

- **React 18** with TypeScript
- **Material-UI (MUI)** for component library
- **React Router** for navigation
- **React Query (TanStack Query)** for data fetching
- **Framer Motion** for animations
- **React Hook Form** for form management
- **React Hot Toast** for notifications
- **Axios** for HTTP requests

## Project Structure

```
src/
├── components/
│   └── Layout/           # Main layout component with sidebar navigation
├── pages/
│   ├── Auth/            # Login and registration pages
│   ├── Dashboard/       # Dashboard with stats and overview
│   ├── Notes/           # Notes listing, creation, and details
│   ├── OCR/             # OCR text extraction interface
│   ├── Users/           # User management (admin)
│   └── Settings/        # User settings and preferences
├── services/
│   └── api.ts           # API client and service functions
├── theme/
│   └── theme.ts         # MUI theme configuration
└── App.tsx              # Main app component with routing
```

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Backend server running (see main project README)

### Installation

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm start
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

### Environment Variables

Create a `.env` file in the frontend directory if needed:

```env
REACT_APP_API_URL=http://localhost:3000
```

## Available Scripts

- `npm start` - Start development server
- `npm build` - Build for production
- `npm test` - Run tests
- `npm run eject` - Eject from Create React App

## Demo Mode

The frontend includes a demo mode for testing without a backend:

1. **Login**: Use any email and password to sign in
2. **Features**: All pages are functional with mock data
3. **Navigation**: Full navigation between all sections
4. **UI Components**: Complete UI implementation ready for backend integration

## Pages Overview

### Authentication
- **Login Page**: Email/password login with Google OAuth placeholder
- **Registration Page**: Account creation with form validation

### Dashboard
- User statistics and recent activity
- Quick access to create notes and view OCR jobs
- System health and storage information

### Notes
- **Notes List**: Search, filter, and manage all notes
- **Create Note**: Rich interface for creating new notes
- **Note Details**: View and edit individual notes

### OCR
- File upload interface for images and documents
- Processing status and history
- Text extraction results display

### User Management
- Admin interface for managing users
- User roles and status management
- Account administration tools

### Settings
- User profile management
- App preferences and configuration
- Security settings and account options

## Integration with Backend

The frontend is designed to integrate seamlessly with the Node.js backend:

1. **API Service**: Pre-configured Axios client in `src/services/api.ts`
2. **Type Safety**: TypeScript interfaces for all API responses
3. **Error Handling**: Automatic error handling and user feedback
4. **Authentication**: Token-based auth with automatic redirects
5. **Real-time Updates**: React Query for efficient data synchronization

## Customization

### Theme
Modify `src/theme/theme.ts` to customize colors, typography, and component styles.

### Layout
Update `src/components/Layout/Layout.tsx` to change navigation structure or styling.

### API Integration
Configure `src/services/api.ts` to match your backend endpoints and data structures.

## Production Build

To create a production build:

```bash
npm run build
```

The build folder will contain the optimized production files ready for deployment.
