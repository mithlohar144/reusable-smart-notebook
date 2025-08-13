# Sample Data Access Guide

Your MongoDB database has been successfully populated with sample data! Here's how to access and explore it.

## 🗄️ Database Content

### Users Created
- **John Doe** (`demo-user-1`) - Free plan, 4 notes, 25 OCR operations
- **Jane Smith** (`demo-user-2`) - Premium plan, 3 notes, 87 OCR operations  
- **Alex Johnson** (`demo-user-3`) - Free plan, 2 notes, 5 OCR operations

### Notes Created
- **9 total notes** across various categories (work, personal, education, research, idea)
- **Different priorities** (high, medium, urgent, low)
- **Rich content** including meeting notes, recipes, travel plans, and more
- **OCR metadata** with confidence scores and processing times
- **Tags and categories** for filtering
- **Favorites and reminders** for some notes

## 🌐 Available Endpoints

Start your server first:
```bash
npm start
```

### 1. Database Overview
```
GET http://localhost:3000/db-data
```
Shows database statistics and available endpoints.

### 2. All Users
```
GET http://localhost:3000/db-data/users
```
Returns all users with their profiles, preferences, and usage statistics.

### 3. All Notes
```
GET http://localhost:3000/db-data/notes
```
Returns all notes with filtering options:
- `?category=work` - Filter by category
- `?priority=high` - Filter by priority
- `?search=meeting` - Search in title/content
- `?limit=10` - Limit results

**Example with filters:**
```
GET http://localhost:3000/db-data/notes?category=work&priority=high
```

### 4. User-Specific Notes
```
GET http://localhost:3000/db-data/users/demo-user-1/notes
```
Returns notes for a specific user with pagination and filtering:
- `?page=1&limit=5` - Pagination
- `?search=project` - Search notes
- `?tags=meeting,work` - Filter by tags
- `?category=work` - Filter by category
- `?favorites=true` - Show only favorites

**Example:**
```
GET http://localhost:3000/db-data/users/demo-user-1/notes?category=work&favorites=true
```

### 5. User Statistics
```
GET http://localhost:3000/db-data/users/demo-user-1/stats
```
Returns detailed user and note statistics.

### 6. User Dashboard Data
```
GET http://localhost:3000/db-data/users/demo-user-1/dashboard
```
Returns comprehensive dashboard data including recent notes, favorites, and analytics.

## 📋 Sample User Firebase UIDs

Use these UIDs to test the endpoints:

1. **demo-user-1** - John Doe (4 notes, work-focused)
2. **demo-user-2** - Jane Smith (3 notes, research & personal)
3. **demo-user-3** - Alex Johnson (2 notes, travel & ideas)

## 🧪 Testing Examples

### Get John's Work Notes
```bash
curl "http://localhost:3000/db-data/users/demo-user-1/notes?category=work"
```

### Search Jane's Notes for "AI"
```bash
curl "http://localhost:3000/db-data/users/demo-user-2/notes?search=ai"
```

### Get Alex's Dashboard
```bash
curl "http://localhost:3000/db-data/users/demo-user-3/dashboard"
```

### Filter High Priority Notes
```bash
curl "http://localhost:3000/db-data/notes?priority=high&limit=5"
```

## 🎯 Sample Note Categories

- **work** - Meeting notes, project planning, business
- **personal** - Shopping lists, recipes, workouts
- **education** - Book summaries, learning notes
- **research** - AI research, healthcare studies
- **idea** - Brainstorming, creative concepts

## 🏷️ Sample Tags

- `meeting`, `project`, `mobile-app`, `development`
- `shopping`, `groceries`, `personal`
- `research`, `ai`, `healthcare`, `technology`
- `travel`, `tokyo`, `japan`, `vacation`
- `ideas`, `brainstorming`, `startup`

## 📊 Response Format

All endpoints return data in this format:

```json
{
  "success": true,
  "count": 4,
  "data": [...],
  "pagination": {
    "current": 1,
    "pages": 1,
    "total": 4,
    "hasNext": false,
    "hasPrev": false
  }
}
```

## 🔄 Re-seeding Database

To reset and re-populate the database:

```bash
npm run seed:db
```

This will:
1. Clear existing data
2. Create fresh users and notes
3. Update all metadata and relationships

## 🚀 Next Steps

1. **Explore the data** using the endpoints above
2. **Test filtering and search** with different parameters
3. **Check the health endpoint** at `/health` for database status
4. **Review the API documentation** at `/api-docs`
5. **Start building your frontend** using this data structure

## 💡 Pro Tips

- Use **browser JSON formatter** extensions for better readability
- Test with **Postman** or **curl** for API exploration
- Check **network tabs** in browser dev tools
- Use **query parameters** to filter and paginate results
- The **dashboard endpoint** gives you the richest data set

Happy coding! 🎉
